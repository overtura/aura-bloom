import { EMBEDDING_DIMENSIONS } from './semantic'
import { createSeededRandom, hashText, normalizeInput } from '../aura/scenePlan'

export type ModelDevice = 'webgpu' | 'wasm' | 'mock'
type ModelCallbacks = {
  onProgress: (progress: number) => void
  onReady: (device: ModelDevice) => void
}

export type EmbeddingAdapter = {
  embed: (text: string) => Promise<number[]>
  dispose: () => void
}

type PendingRequest = {
  resolve: (embedding: number[]) => void
  reject: (error: Error) => void
}

type WorkerResponse =
  | { type: 'progress'; progress: number }
  | { type: 'ready'; device: Exclude<ModelDevice, 'mock'> }
  | { type: 'result'; id: number; embedding: number[] }
  | { type: 'error'; id: number; message: string }

class WorkerEmbeddingAdapter implements EmbeddingAdapter {
  private readonly worker = new Worker(new URL('./embedding.worker.ts', import.meta.url), {
    type: 'module',
  })
  private readonly pending = new Map<number, PendingRequest>()
  private requestId = 0

  constructor(private readonly callbacks: ModelCallbacks) {
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data
      if (message.type === 'progress') this.callbacks.onProgress(message.progress)
      if (message.type === 'ready') this.callbacks.onReady(message.device)
      if (message.type === 'result') {
        this.pending.get(message.id)?.resolve(message.embedding)
        this.pending.delete(message.id)
      }
      if (message.type === 'error') {
        this.pending.get(message.id)?.reject(new Error(message.message))
        this.pending.delete(message.id)
      }
    }
    this.worker.onerror = () => {
      for (const request of this.pending.values())
        request.reject(new Error('모델 worker를 시작하지 못했습니다.'))
      this.pending.clear()
    }
  }

  embed(text: string): Promise<number[]> {
    const id = ++this.requestId
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.worker.postMessage({ type: 'embed', id, text: normalizeInput(text) })
    })
  }

  dispose(): void {
    this.worker.terminate()
    for (const request of this.pending.values())
      request.reject(new Error('모델 요청이 취소되었습니다.'))
    this.pending.clear()
  }
}

class MockEmbeddingAdapter implements EmbeddingAdapter {
  constructor(private readonly callbacks: ModelCallbacks) {}

  async embed(text: string): Promise<number[]> {
    this.callbacks.onProgress(100)
    this.callbacks.onReady('mock')
    await Promise.resolve()
    if (text === '__error__') throw new Error('테스트 모델 오류')
    const dimensions = EMBEDDING_DIMENSIONS || 384
    const random = createSeededRandom(hashText(normalizeInput(text)))
    const embedding = Array.from({ length: dimensions }, () => random() * 2 - 1)
    const magnitude = Math.hypot(...embedding) || 1
    return embedding.map((value) => value / magnitude)
  }

  dispose(): void {}
}

export function createEmbeddingAdapter(callbacks: ModelCallbacks): EmbeddingAdapter {
  return import.meta.env.MODE === 'test'
    ? new MockEmbeddingAdapter(callbacks)
    : new WorkerEmbeddingAdapter(callbacks)
}
