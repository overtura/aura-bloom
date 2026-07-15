import type { MoodVector } from '../aura/types'

const SIGNALS: Array<{
  key: keyof MoodVector
  label: string
  negative: string
  positive: string
}> = [
  { key: 'valence', label: '명도 감각', negative: '어둡고 무거움', positive: '밝고 가벼움' },
  { key: 'arousal', label: '움직임 에너지', negative: '고요함', positive: '강한 흐름' },
  { key: 'openness', label: '공간의 열림', negative: '수축', positive: '확장' },
  { key: 'direction', label: '흐름의 방향', negative: '안으로', positive: '밖으로' },
  { key: 'softness', label: '형태의 질감', negative: '날카로움', positive: '부드러움' },
]

export function SignalDetails({ mood }: { mood: MoodVector }) {
  return (
    <details className="signal-details">
      <summary>문장에서 감지한 시각적 신호</summary>
      <p>감정이나 심리 상태를 진단하지 않고, 장면을 만드는 다섯 가지 시각 축만 표시합니다.</p>
      <dl>
        {SIGNALS.map((signal) => (
          <div className="signal-row" key={signal.key}>
            <dt>{signal.label}</dt>
            <dd>
              <span>{signal.negative}</span>
              <meter min={-1} max={1} low={-0.4} high={0.4} value={mood[signal.key]}>
                {mood[signal.key]}
              </meter>
              <span>{signal.positive}</span>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
