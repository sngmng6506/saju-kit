# 프로젝트 작업 안내

루트 `README.md`에는 프로젝트 소개, 실행 환경, 시작 링크, 문서 작성 안내를 둔다. 기능을 추가하거나 API를 변경할 때는 [API 가이드](docs/API.md)와 가이드에 연결된 기능 계약을 갱신한다. 버전별 변경과 구현 근거는 해당 기능 계약에 기록한다. 문서 변경 후에는 `node --test test/layout.test.mjs`로 배치와 링크를 확인한다.

새 테스트·계약 문서·공개 export를 추가하는 변경은 같은 커밋에서 등록도 마친다. 등록이 빠지면 layout 테스트를 포함하는 CI audit 다수가 함께 실패해 다른 실패를 가린다.

- 새 `test/*.test.mjs`·`test/*.test.js`는 `scripts/lib/domain-manifest.mjs`에서 주로 검증하는 모듈의 도메인 한 곳에 등록한다.
- 새 `docs/*.md` 계약은 같은 도메인의 `docs/domains/<domain>.md` 계약 목록에 링크한다.
- 진입점에 export를 추가하면 `types/*.d.ts`에 저장소 형식(`export const`, `export function`)으로 선언하고 `research/semantic-interpretation/v41-capability-inventory.json`의 심볼과 함수 그룹에 기록한다.
- 시주·명조 계산 규칙을 바꾸면 고정 기준선(정각 입력의 출처 사례 테스트, 생성 표본 audit 집계값)을 함께 검색해 갱신한다. 출처 사례는 입력을 옮겨 원래 명조를 지키고, 생성 표본은 입력을 두고 기대값을 갱신하되 차이가 규칙 변경에서만 나왔는지 표본별로 확인한다.

커밋 전에 `npm run check:registration`으로 위 등록을 확인한다.

명리 판단 규칙을 추가하거나 수정할 때는 [문헌 근거 감사](docs/classical-judgment-quality-audit-v1.md#r1-문헌-근거-감사--인수격-재극인)에 따른 근거 등급과 판본 상태를 기능 계약에 기록한다. 판본 차이가 판단을 바꾸는 조건은 관찰과 가설을 드러내고 효력 결정을 유보한다.

[Oh-My-System](https://github.com/sngmng6506/Oh-My-System)의 관련 원칙을 작업 시작 전에 직접 확인한다. [개발](https://github.com/sngmng6506/Oh-My-System/blob/main/DEVELOPMENT_PRINCIPLES.md) · [아키텍처](https://github.com/sngmng6506/Oh-My-System/blob/main/ARCHITECTURE_PRINCIPLES.md) · [API](https://github.com/sngmng6506/Oh-My-System/blob/main/API_PRINCIPLES.md) · [보안](https://github.com/sngmng6506/Oh-My-System/blob/main/SECURITY_PRINCIPLES.md) · [Git](https://github.com/sngmng6506/Oh-My-System/blob/main/GIT_PRINCIPLES.md).

프로젝트 계약: [ARCHITECTURE.md](ARCHITECTURE.md), [NATAL_METHOD.md](NATAL_METHOD.md), [consumer contract](docs/consumer-contract.md). 기존 API 및 고정 소비자 결과를 보존하고 새 해석 정책은 별도 버전으로 둔다. 입력과 근거는 순수 함수로 처리하고 개인정보를 출력에 포함하지 않는다. 테스트와 검증되지 않은 범위를 명시한다. 사용자의 기존 지침에 따라 main에 작은 커밋으로 반영한다.
