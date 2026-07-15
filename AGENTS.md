# AGENTS.md

## Product boundary

Aura Bloom은 사용자 문장을 브라우저 안에서만 임베딩하고 결정적 3D 오라를 만드는 공개 개인 프로젝트다.

- 서버, DB, API route, serverless function, 로그인, 계정, 동기화, 원격 AI API를 추가하지 않는다.
- 사용자 입력을 외부로 전송하지 않는다.
- 심리·감정·의료 진단 문구를 만들지 않고 “문장에서 감지한 시각적 신호”라고만 표현한다.

## Simplicity rules

- 직접적인 구현, 단순 조건문, 순수 함수를 우선한다.
- 미래 요구를 위한 provider/factory/registry를 만들지 않는다.
- event bus, DI, plugin system을 만들지 않는다.
- barrel export를 만들지 않는다.
- any를 사용하지 않는다.
- 핵심 lifecycle 상태는 `AppState` discriminated union 하나로 관리한다.
- dependency는 직접 필요한 경우에만 추가하고, 기존 흐름을 복잡하게 만드는 fallback을 누적하지 않는다.
- 함수는 가능하면 40줄, React component는 150줄, 파일은 250줄, 중첩은 3단계 이하로 유지한다. 숫자를 맞추기 위한 파일 분할은 하지 않는다.

## Runtime invariants

- 모델 ID는 `Xenova/multilingual-e5-small`, dtype은 q8이다.
- Web Worker에서 lazy-load하고 WebGPU 우선, WASM fallback을 유지한다.
- CI/E2E에서는 실제 모델을 다운로드하지 않는다.
- `Math.random()`을 사용하지 않는다. `seed = hash(normalizedInput)`과 variation seed를 사용한다.
- render loop와 ResizeObserver는 장면당 하나만 만들고 모든 Three.js 자원을 dispose한다.
- reduced motion, page visibility, mobile quality, WebGL context loss를 보존한다.

## Commands

- install: `pnpm install`
- dev: `pnpm dev`
- lint: `pnpm lint`
- typecheck: `pnpm typecheck`
- unit: `pnpm test`
- E2E: `pnpm test:e2e`
- full check: `pnpm check`

## Self-improvement trigger

사용자가 “자가개선 루프 실행해”, “자가 개선 루프 돌려줘”, “self-improvement loop를 실행해”라고 요청하면 질문 없이 다음을 읽는다.

1. `AGENTS.md`
2. `docs/SELF_IMPROVEMENT.md`
3. `docs/PRODUCT.md`
4. `docs/ARCHITECTURE.md`
5. `docs/DESIGN.md`
6. `docs/QUALITY.md`

그 다음 `pnpm improve`를 실행한다. cadence가 major면 작은 변경으로 회피하지 않는다. 실행 후에는 선택 slot, 개선 목표, 생성 PR, risk 등급, 검증 결과, auto merge/draft/proposal 상태, 남은 위험만 보고한다.
