import type { RenderQuality } from '../aura/types'

type ResultControlsProps = {
  paused: boolean
  quality: RenderQuality
  canRecord: boolean
  recording: boolean
  onVariation: () => void
  onTogglePause: () => void
  onQualityChange: (quality: RenderQuality) => void
  onPng: () => void
  onWebM: () => void
  onReset: () => void
}

export function ResultControls({
  paused,
  quality,
  canRecord,
  recording,
  onVariation,
  onTogglePause,
  onQualityChange,
  onPng,
  onWebM,
  onReset,
}: ResultControlsProps) {
  return (
    <div className="result-controls" aria-label="오라 제어">
      <div className="control-group control-group--primary">
        <button type="button" className="button button--solid" onClick={onVariation}>
          다른 결로 피우기
        </button>
        <button type="button" className="button" onClick={onTogglePause}>
          {paused ? '움직임 재개' : '움직임 멈춤'}
        </button>
      </div>
      <div className="control-group">
        <label className="quality-control">
          <span>화질</span>
          <select
            value={quality}
            onChange={(event) => onQualityChange(event.target.value as RenderQuality)}
          >
            <option value="low">낮음</option>
            <option value="medium">보통</option>
            <option value="high">높음</option>
          </select>
        </label>
        <button type="button" className="button button--quiet" onClick={onPng}>
          PNG 저장
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={onWebM}
          disabled={!canRecord || recording}
          title={canRecord ? undefined : '이 환경에서는 WebM을 지원하지 않습니다.'}
        >
          {recording ? '3초 기록 중…' : canRecord ? 'WebM 저장' : 'WebM 미지원'}
        </button>
        <button type="button" className="button button--text" onClick={onReset}>
          처음부터
        </button>
      </div>
    </div>
  )
}
