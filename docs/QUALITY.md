# Quality

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm check
```

`pnpm check`는 위 검증을 모두 포함한다. GitHub Actions에서는 Chromium만 설치하고 `--mode test`의 deterministic mock embedding을 사용하므로 실제 모델을 다운로드하지 않는다.

## Unit coverage

입력 normalize, hash, seeded variation, cosine, MoodVector 범위·NaN 방지, ScenePlan 범위·호환 정규화·deterministic snapshot을 검증한다.

## Browser coverage

예제 선택, mock embedding, WebGL canvas, variation, pause/resume, PNG download, error state, 320px mobile, reduced motion을 Chromium에서 검증한다. 수동 QA에서는 실제 q8 모델의 WebGPU와 WASM 양쪽, WebM fallback, context loss 문구를 추가 확인한다.

## Done

lint, strict typecheck, unit, build, E2E가 모두 통과하고 browser console error와 horizontal overflow가 없어야 한다.
