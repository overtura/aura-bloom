import { useCallback, useEffect, useRef, useState } from 'react'
import { createEmbeddingAdapter, type EmbeddingAdapter, type ModelDevice } from '../ai/model'
import { hasUsableCentroids, moodFromEmbedding } from '../ai/semantic'
import { isWebGlSupported, recommendedQuality } from '../aura/capabilities'
import {
  createAuraName,
  createAuraScenePlan,
  normalizeInput,
  validateAuraScenePlan,
} from '../aura/scenePlan'
import type { AuraFamily, RenderQuality } from '../aura/types'
import { canRecordWebM, downloadPng, recordWebM } from '../export/media'
import { AuraStage } from '../ui/AuraStage'
import { Composer } from '../ui/Composer'
import { ResultControls } from '../ui/ResultControls'
import { SignalDetails } from '../ui/SignalDetails'
import { isBusy, type AppState } from './state'

const SUPPORTS_RENDERING = Boolean(window.Worker) && isWebGlSupported()
const UNSUPPORTED_MESSAGE = '이 경험에는 Web Worker와 WebGL을 지원하는 최신 브라우저가 필요합니다.'
const AURA_FAMILY_LABELS: Record<AuraFamily, string> = {
  lotus: '연꽃형',
  crystal: '결정형',
  nebula: '성운형',
  ribbon: '유영형',
}
const DEVICE_LABELS: Record<ModelDevice, string> = {
  webgpu: 'WebGPU',
  wasm: 'WASM',
  mock: '테스트 장치',
}

export function App() {
  const [input, setInput] = useState('')
  const [state, setState] = useState<AppState>(() =>
    SUPPORTS_RENDERING
      ? { status: 'idle' }
      : { status: 'unsupported', message: UNSUPPORTED_MESSAGE },
  )
  const [quality, setQuality] = useState<RenderQuality>(() => recommendedQuality())
  const [paused, setPaused] = useState(false)
  const [recording, setRecording] = useState(false)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const adapterRef = useRef<EmbeddingAdapter | null>(null)
  const deviceRef = useRef<ModelDevice>('wasm')

  useEffect(() => {
    if (!SUPPORTS_RENDERING) return
    adapterRef.current = createEmbeddingAdapter({
      onProgress: (progress) => setState({ status: 'model-downloading', progress }),
      onReady: (device) => {
        deviceRef.current = device
        setState({ status: 'model-ready', device })
        window.setTimeout(() => {
          setState((current) =>
            current.status === 'model-ready' ? { status: 'analyzing' } : current,
          )
        }, 100)
      },
    })
    return () => adapterRef.current?.dispose()
  }, [])

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const activeResult =
    state.status === 'rendering' || state.status === 'complete' ? state.result : null
  const busy = isBusy(state)

  const generate = async (): Promise<void> => {
    const text = normalizeInput(input)
    const adapter = adapterRef.current
    if (!text || !adapter) return
    setPaused(false)
    setState({ status: 'model-downloading', progress: 0 })
    try {
      const embedding = await adapter.embed(text)
      setState({ status: 'analyzing' })
      if (import.meta.env.MODE !== 'test' && !hasUsableCentroids()) {
        throw new Error(
          '의미 기준점이 준비되지 않았습니다. pnpm generate:centroids를 실행해 주세요.',
        )
      }
      const mood = moodFromEmbedding(embedding)
      const plan = createAuraScenePlan(text, mood, 0)
      if (!validateAuraScenePlan(plan)) throw new Error('안전한 장면 계획을 만들지 못했습니다.')
      setState({
        status: 'rendering',
        result: {
          input: text,
          mood,
          plan,
          name: createAuraName(plan),
          device: deviceRef.current,
        },
      })
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : '오라를 만드는 중 오류가 발생했습니다.',
      })
    }
  }

  const makeVariation = (): void => {
    if (state.status !== 'complete') return
    const plan = createAuraScenePlan(
      state.result.input,
      state.result.mood,
      state.result.plan.variation + 1,
    )
    setPaused(false)
    setState({
      status: 'rendering',
      result: { ...state.result, plan, name: createAuraName(plan) },
    })
  }

  const finishRendering = useCallback(() => {
    setState((current) =>
      current.status === 'rendering' ? { status: 'complete', result: current.result } : current,
    )
  }, [])

  const handleContextLost = useCallback(() => {
    setState({
      status: 'error',
      message: '그래픽 컨텍스트가 중단되었습니다. 페이지를 새로고침해 다시 시작해 주세요.',
    })
  }, [])

  const savePng = async (): Promise<void> => {
    if (!canvas || !activeResult) return
    try {
      await downloadPng(canvas, activeResult.name)
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'PNG 저장 실패',
      })
    }
  }

  const saveWebM = async (): Promise<void> => {
    if (!canvas || !activeResult) return
    setRecording(true)
    try {
      await recordWebM(canvas, activeResult.name)
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'WebM 저장 실패',
      })
    } finally {
      setRecording(false)
    }
  }

  const reset = (): void => {
    setInput('')
    setPaused(false)
    setState({ status: 'idle' })
  }

  return (
    <main className="shell">
      <a className="skip-link" href="#aura-maker">
        오라 만들기로 바로가기
      </a>
      <header className="masthead">
        <a className="wordmark" href="#top" aria-label="Aura Bloom 처음으로">
          Aura Bloom
        </a>
        <p>처음부터 비공개로 설계 · 브라우저 안에서만 피어납니다</p>
      </header>

      <section className="intro" id="top" aria-labelledby="page-title">
        <p className="eyebrow">로컬 의미 기반 빛 조각</p>
        <h1 id="page-title">
          한 문장이
          <br />
          하나의 빛으로 피어납니다.
        </h1>
        <p className="intro-copy">
          짧은 문장의 시각적 신호를 로컬 모델로 읽고, 같은 문장에는 언제나 같은 씨앗을 가진 유기적
          3D 오라를 만듭니다.
        </p>
      </section>

      <section
        className="experience"
        id="aura-maker"
        aria-label="오라 만들기"
        aria-busy={busy}
        tabIndex={-1}
      >
        <Composer
          input={input}
          busy={busy}
          unsupported={state.status === 'unsupported'}
          onInput={setInput}
          onGenerate={() => void generate()}
        />
        <AuraStage
          state={state}
          result={activeResult}
          busy={busy}
          quality={quality}
          paused={paused}
          reducedMotion={reducedMotion}
          onCanvas={setCanvas}
          onReady={finishRendering}
          onContextLost={handleContextLost}
          onRetry={() => setState({ status: 'idle' })}
        />
      </section>

      {state.status === 'complete' && (
        <section className="result" aria-labelledby="result-title">
          <div>
            <p className="eyebrow">문장에서 피어난 결정적 오라</p>
            <h2 id="result-title">{state.result.name}</h2>
            <p>
              형태 {AURA_FAMILY_LABELS[state.result.plan.flower.family]} · 변형{' '}
              {state.result.plan.variation + 1} · {DEVICE_LABELS[state.result.device]}
            </p>
          </div>
          <ResultControls
            paused={paused}
            quality={quality}
            canRecord={canRecordWebM(canvas)}
            recording={recording}
            onVariation={makeVariation}
            onTogglePause={() => setPaused((value) => !value)}
            onQualityChange={setQuality}
            onPng={() => void savePng()}
            onWebM={() => void saveWebM()}
            onReset={reset}
          />
          <SignalDetails mood={state.result.mood} />
        </section>
      )}

      <footer>
        <p>로컬 임베딩 · 결정적 장면 · 서버 없음</p>
        <p>이 시각화는 감정 또는 의료 진단이 아닙니다.</p>
      </footer>
    </main>
  )
}
