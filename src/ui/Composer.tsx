import { normalizeInput } from '../aura/scenePlan'

const EXAMPLES = [
  '비가 그친 새벽, 젖은 나뭇잎 사이로 빛이 번진다.',
  '고요한 물결이 열린 수평선으로 은빛을 실어 나른다.',
  '뜨거운 바람이 도시의 끝을 향해 빠르게 달린다.',
  '작은 방 안에서 포근한 담요처럼 시간이 천천히 흐른다.',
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
        {EXAMPLES.map((example, index) => (
          <button
            type="button"
            key={example}
            aria-label={`예제 ${index + 1}: ${example} 입력하기`}
            onClick={() => onInput(example)}
          >
            예제 {index + 1}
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
