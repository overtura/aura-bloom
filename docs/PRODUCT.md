# Product

Aura Bloom은 짧은 문장을 브라우저 로컬 임베딩으로 해석하고 결정적인 움직이는 3D 오라로 바꾸는 공개 개인 프로젝트다.

## User flow

1. 사용자가 한국어 또는 영어 문장을 입력한다.
2. 첫 요청에서 `Xenova/multilingual-e5-small` q8 모델을 브라우저가 직접 내려받는다.
3. worker embedding을 `MoodVector`의 `valence`, `arousal`, `openness`, `direction`, `softness`로 변환한다.
4. 순수 함수가 검증된 `AuraScenePlan`을 만들고 Three.js가 렌더링한다.
5. 사용자는 variation, pause/resume, 화질, PNG, 지원 환경의 WebM을 사용한다.

## Privacy and safety

- 서버, DB, API가 없다.
- 원격 AI API를 사용하지 않는다.
- 사용자 입력은 외부로 전송되지 않는다. 공개 모델 저장소에서 브라우저가 모델 파일만 직접 다운로드한다.
- 계정, 로그인, 동기화, 추적을 만들지 않는다.
- 감정 또는 의료 진단이 아니다. 결과는 “문장에서 감지한 시각적 신호”다.

## Non-goals

범용 3D editor, shader editor, node graph, plugin framework, backend, cloud gallery, AI 자유 설명 문구는 범위 밖이다.
