# Design tooling

- CSS variables: `src/design-system/base.css`
- Product layout: `src/styles/app.css`
- Renderer palette: `src/aura/renderer/AuraRenderer.ts`
- 외부 font, icon pack, UI component library, Tailwind, shadcn은 사용하지 않는다.

브라우저 QA는 desktop과 320px mobile에서 수행하고, useful capture는 Codex capture-artifacts 저장소에 등록한다.
