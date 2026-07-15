import { AuraCanvas } from '../aura/AuraCanvas'
import type { RenderQuality } from '../aura/types'
import type { AppState, AuraResult } from '../app/state'

type AuraStageProps = {
  state: AppState
  result: AuraResult | null
  busy: boolean
  quality: RenderQuality
  paused: boolean
  reducedMotion: boolean
  onCanvas: (canvas: HTMLCanvasElement | null) => void
  onReady: () => void
  onContextLost: () => void
  onRetry: () => void
}

function statusMessage(state: AppState): string {
  if (state.status === 'model-downloading') return `로컬 모델을 준비하는 중 · ${state.progress}%`
  if (state.status === 'model-ready') return `${state.device.toUpperCase()} 모델 준비 완료`
  if (state.status === 'analyzing') return '문장의 시각적 신호를 읽는 중'
  if (state.status === 'rendering') return '오라를 피우는 중'
  return ''
}

export function AuraStage({
  state,
  result,
  busy,
  quality,
  paused,
  reducedMotion,
  onCanvas,
  onReady,
  onContextLost,
  onRetry,
}: AuraStageProps) {
  return (
    <div className="stage" data-state={state.status}>
      {result ? (
        <AuraCanvas
          plan={result.plan}
          name={result.name}
          quality={quality}
          paused={paused}
          reducedMotion={reducedMotion}
          onCanvas={onCanvas}
          onReady={onReady}
          onContextLost={onContextLost}
        />
      ) : (
        <div className="stage-placeholder" aria-hidden="true">
          <span />
          <p>문장의 씨앗을 기다리는 중</p>
        </div>
      )}
      {busy && (
        <div className="status-overlay" role="status" aria-live="polite">
          <span className="status-line" />
          <p>{statusMessage(state)}</p>
          {state.status === 'model-downloading' && (
            <progress value={state.progress} max="100">
              {state.progress}%
            </progress>
          )}
        </div>
      )}
      {(state.status === 'error' || state.status === 'unsupported') && (
        <div className="error-state" role="alert">
          <p>{state.message}</p>
          {state.status === 'error' && (
            <button type="button" onClick={onRetry}>
              다시 시도
            </button>
          )}
        </div>
      )}
    </div>
  )
}
