/// <reference lib="webworker" />

import { pipeline } from '@huggingface/transformers'
import { MODEL_ID, MODEL_REVISION } from './semantic'

declare const self: DedicatedWorkerGlobalScope

type Device = 'webgpu' | 'wasm'
type FeatureExtractor = ((
  input: string,
  options: { pooling: 'mean'; normalize: true },
) => Promise<{ tolist: () => number[][] }>) & { dispose: () => void | Promise<void> }

let extractor: FeatureExtractor | null = null
let activeDevice: Device = 'wasm'
let loading: Promise<FeatureExtractor> | null = null

function readProgress(value: unknown): number | null {
  if (!value || typeof value !== 'object') return null
  const progress = (value as Record<string, unknown>).progress
  if (typeof progress !== 'number' || !Number.isFinite(progress)) return null
  return Math.max(0, Math.min(100, Math.round(progress)))
}

async function loadExtractor(id: number): Promise<FeatureExtractor> {
  const devices: Device[] = 'gpu' in navigator ? ['webgpu', 'wasm'] : ['wasm']
  let lastError = new Error('지원되는 로컬 추론 장치를 찾지 못했습니다.')
  for (const device of devices) {
    try {
      const instance = (await pipeline('feature-extraction', MODEL_ID, {
        device,
        dtype: 'q8',
        revision: MODEL_REVISION,
        progress_callback: (event: unknown) => {
          const progress = readProgress(event)
          if (progress !== null) self.postMessage({ type: 'progress', id, progress })
        },
      })) as unknown as FeatureExtractor
      activeDevice = device
      return instance
    } catch (error) {
      lastError = error instanceof Error ? error : lastError
    }
  }
  throw lastError
}

async function getExtractor(id: number): Promise<FeatureExtractor> {
  if (extractor) return extractor
  loading ??= loadExtractor(id)
  try {
    extractor = await loading
    return extractor
  } finally {
    loading = null
  }
}

self.onmessage = async (event: MessageEvent<{ type: 'embed'; id: number; text: string }>) => {
  const { id, text } = event.data
  try {
    const model = await getExtractor(id)
    self.postMessage({ type: 'ready', id, device: activeDevice })
    const output = await model(`query: ${text}`, { pooling: 'mean', normalize: true })
    const embedding = output.tolist()[0]
    if (!embedding?.length || embedding.some((value) => !Number.isFinite(value))) {
      throw new Error('모델이 유효한 의미 벡터를 반환하지 않았습니다.')
    }
    self.postMessage({ type: 'result', id, embedding })
  } catch (error) {
    const message = error instanceof Error ? error.message : '로컬 모델 실행에 실패했습니다.'
    self.postMessage({ type: 'error', id, message })
  }
}
