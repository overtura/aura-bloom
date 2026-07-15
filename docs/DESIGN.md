# Design

Aura Bloom은 immersive digital art, quiet luxury, organic light sculpture의 언어를 쓴다. 화면은 dark mineral background 위의 contemporary editorial installation이며 canvas가 시각적 중심이다.

## Tokens and surfaces

`src/design-system/base.css`에 color, spacing, radius, transition token을 둔다. nearly-black mineral 배경, 따뜻한 본문색, 세이지 accent, 황동 attention만 제한적으로 쓴다. 중첩 card, 전면 glow, glass panel은 만들지 않는다.

## Type and layout

system sans와 system serif만 사용한다. 큰 제목은 serif, 작업 UI는 sans다. 넓은 negative space와 얇은 선으로 입력 영역과 canvas를 연결한다. 900px 아래는 세로 flow, 320px에서도 가로 스크롤 없이 동작한다.

## Interaction and accessibility

- 모든 작업은 네이티브 keyboard control로 수행한다.
- focus-visible은 황동색 2px outline이다.
- 본문·control contrast는 WCAG AA를 목표로 한다.
- reduced motion이면 Three.js animation을 만들지 않는다.
- 상태는 `role=status`, 오류는 `role=alert`, canvas는 설명 가능한 `role=img`로 노출한다.

## Avoid

보라·파랑 AI gradient, sparkle/robot/brain/circuit, sci-fi terminal, 과도한 blur·glassmorphism·floating panel, 의미 없는 animation을 쓰지 않는다.
