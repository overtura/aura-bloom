# Aura Bloom Design System

## Product Intent

문장 입력과 유기적 빛 조각 사이의 간격을 넉넉히 두어, 도구가 아니라 조용한 디지털 설치 작품처럼 느껴지게 한다.

## Design Authority

이 문서는 시각 토큰과 공통 원칙의 기준이다. 화면별 세부 규칙은 `docs/DESIGN.md`, 실제 값은 `src/design-system/base.css`가 담당한다.

## Visual Character

사용자가 명시한 dark mineral background, quiet luxury, contemporary editorial installation을 따른다. 밝은 기본 shell보다 이 제품의 명시적 몰입 방향을 우선한다.

## Color System

거의 검은 광물 배경, 따뜻한 백색 본문, 낮은 채도의 세이지 accent, 제한적인 황동 attention 색을 쓴다. 흔한 보라·파랑 AI gradient와 전면 glow는 쓰지 않는다.

## Typography

UI는 system sans stack, 작품 이름과 큰 제목은 system serif stack을 쓴다. 한국어는 `word-break: keep-all`과 유연한 clamp 크기를 적용한다.

## Layout

넓은 여백, 얇은 경계, canvas 중심의 비대칭 editorial grid를 사용한다. panel과 card를 반복하지 않는다.

## Component Rules

네이티브 button, textarea, select, details, meter를 직접 스타일링한다. radius는 7px 이하이고 shadow는 계층에 필요한 경우에만 쓴다.

## Interaction Model

상태 변화는 짧고 기능적으로 표시한다. focus-visible을 보장하고, 의미 없는 장식 animation은 만들지 않는다.

## Responsive Rules

900px 아래에서 입력과 canvas를 세로로 쌓고, 320px에서도 가로 스크롤 없이 모든 작업을 수행할 수 있어야 한다.

## Anti-patterns

sparkle, robot, brain, circuit, sci-fi terminal, 과도한 glassmorphism·blur·floating panel, dashboard card 남발을 금지한다.
