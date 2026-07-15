# Architecture

```text
textarea
  → embedding.worker.ts (query: prefix, q8, WebGPU → WASM)
  → semantic.ts (cosine difference → MoodVector)
  → scenePlan.ts (seeded pure function → validated AuraScenePlan)
  → AuraRenderer.ts (one scene, one loop, one ResizeObserver)
  → media.ts (PNG / WebM)
```

## Local model

모델은 `Xenova/multilingual-e5-small` revision `761b726dd34fb83930e26aab4e9ac3899aa1fa78`로 고정한다. WebGPU 우선, WASM fallback이며 모델 가중치는 repository, Vite bundle, Vercel `dist`에 포함하지 않는다. CI와 E2E는 mock adapter를 사용한다.

anchor centroid는 개발 script에서 `passage:` prefix로 한 번 생성해 commit한다. 런타임 사용자 입력은 `query:` prefix로 한 번만 임베딩한다. cosine 차이는 유한 범위로 clamp하고 4자리 반올림해 NaN/Infinity를 차단한다.

## Determinism

`seed = hash(normalizedInput)`이고 variation seed는 `hash(normalizedInput + ":" + variationIndex)`다. `Math.random`은 사용하지 않는다. MoodVector → AuraScenePlan은 순수 함수이며 runtime validation과 조합 정규화를 거친다.

## Rendering lifecycle

React는 plan 또는 quality가 바뀔 때만 `AuraRenderer`를 만든다. renderer는 animation frame, ResizeObserver, visibility listener, WebGL context listener를 하나씩 소유한다. unmount 시 geometry, material, points, renderer를 dispose한다. reduced motion에서는 정지 장면 한 프레임만 렌더링한다.

## State

`AppState` discriminated union이 `idle`, `model-downloading`, `model-ready`, `analyzing`, `rendering`, `complete`, `unsupported`, `error`를 단일 source of truth로 관리한다.
