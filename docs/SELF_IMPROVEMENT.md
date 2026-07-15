# Self-improvement operations

중앙 control plane은 `okorion/self-improving-maintainer-bot`이고, 대상 저장소에는 profile, eval, 문서, 실행 wrapper만 둔다.

## Commands

```bash
pnpm improve
pnpm improve:normal
pnpm improve:major
pnpm improve:dry
```

wrapper는 `SELF_IMPROVING_BOT_HOME`, `../self-improving-maintainer-bot`, `../../self-improving-maintainer-bot` 순서로 찾고 없으면 저장소 밖 sibling 경로에 clone한다. profile을 중앙 봇에 동기화한 뒤 한 번의 loop를 실행한다.

## Cadence

normal 4회 후 major 1회를 반복한다. GitHub의 전용 `codex/aura-bloom-improve` branch prefix로 성공적으로 merge된 PR이 source of truth다.

- 5번째 merged PR은 major다. 5번째 실행이 아니다.
- major가 실패, close, draft, proposal-only면 다음 실행도 major다.
- major가 실제 merge된 뒤에만 normal slot으로 돌아간다.
- 수동 PR과 일반 유지보수 PR은 세지 않는다.
- local state는 캐시일 뿐 cadence 판단 기준이 아니다.

## Scale

normal은 가장 가치 있는 작은/중간 제품 개선이다. major는 하나의 신규 기능, 큰 핵심 확장, 완결된 사용자 흐름, 시각·출력 품질의 의미 있는 상승, 또는 복잡도를 실질적으로 낮추는 한 vertical slice다. major도 여러 무관한 기능을 묶지 않는다.

## Risk and publishing

- R1만 auto merge한다. allow path, 변경 예산, unit/E2E/build/브라우저 검증, Codex red-team, conflict/review 한도를 모두 통과해야 한다.
- R2는 draft PR까지만 허용한다.
- R3는 proposal-only이며 자동 publish하지 않는다.
- dependency, lockfile, build config, workflow, auth, security, infra 변경은 profile deny path로 R3 처리한다.
- normal budget은 12 files / 450 lines, major budget은 28 files / 2200 lines 상한이다.

자동 운영은 `PUBLISH_GITHUB_TOKEN` 또는 `BOT_GITHUB_TOKEN`을 사용한다. 로컬 `gh auth` fallback smoke test가 꼭 필요할 때만 `pnpm improve -- -AllowLocalPublisherAuth`를 명시한다. risk model, red-team, CI, merge wait를 우회하지 않는다.
