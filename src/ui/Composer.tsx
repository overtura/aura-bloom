import { normalizeInput } from '../aura/scenePlan'

const EXAMPLES = [
  { label: '연꽃', text: '고요한 호수에서 모든 빛이 중심으로 천천히 모인다.' },
  { label: '결정', text: '차갑고 날카로운 금속 조각이 단단한 긴장 속에서 맞선다.' },
  { label: '성운', text: '끝없는 하늘로 별빛의 파동이 사방으로 힘차게 펼쳐진다.' },
  { label: '유영', text: '부드러운 비단이 따뜻한 바람을 따라 유연하게 흐른다.' },
]

type ComposerProps = {
  input: string
  busy: boolean
  unsupported: boolean
  onInput: (value: string) => void
  onGenerate: () => void
}

export function Composer({ input, busy, unsupported, onInput, onGenerate }: ComposerProps) {
  return (
    <form
      className="composer"
      onSubmit={(event) => {
        event.preventDefault()
        onGenerate()
      }}
    >
      <label htmlFor="aura-input">지금 떠오르는 장면이나 문장</label>
      <textarea
        id="aura-input"
        value={input}
        onChange={(event) => onInput(event.target.value)}
        maxLength={280}
        rows={4}
        placeholder="예: 비가 그친 새벽, 젖은 나뭇잎 사이로 빛이 번진다."
        aria-describedby="aura-privacy aura-model-note aura-character-count"
        disabled={unsupported}
      />
      <div className="composer-meta">
        <span id="aura-privacy">입력은 기기 밖으로 전송되지 않습니다.</span>
        <span id="aura-character-count">{input.length}/280자</span>
      </div>
      <div className="examples" aria-label="예제 문장">
        {EXAMPLES.map((example) => (
          <button
            type="button"
            key={example.label}
            aria-label={`${example.label}형 예제: ${example.text} 입력하기`}
            onClick={() => onInput(example.text)}
          >
            {example.label}
          </button>
        ))}
      </div>
      <button
        className="generate-button"
        type="submit"
        disabled={!normalizeInput(input) || busy || unsupported}
      >
        {busy ? '피어나는 중…' : '오라 피우기'}
      </button>
      <p className="model-note" id="aura-model-note">
        첫 실행에만 공개 모델(Xenova/multilingual-e5-small)을 내려받습니다. 이후 브라우저 캐시를
        사용합니다.
      </p>
    </form>
  )
}
