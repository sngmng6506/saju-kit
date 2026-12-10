# 프로젝트 작업 안내

루트 `README.md`에는 프로젝트 소개, 실행 환경, 시작 링크, 문서 작성 안내를 둔다. 기능을 추가하거나 API를 변경할 때는 [API 가이드](docs/API.md)와 가이드에 연결된 기능 계약을 갱신한다. 버전별 변경과 구현 근거는 해당 기능 계약에 기록한다. 문서 변경 후에는 `node --test test/layout.test.mjs`로 배치와 링크를 확인한다.

명리 판단 규칙을 추가하거나 수정할 때는 [문헌 근거 감사](docs/classical-judgment-quality-audit-v1.md#r1-문헌-근거-감사--인수격-재극인)에 따른 근거 등급과 판본 상태를 기능 계약에 기록한다. 판본 차이가 판단을 바꾸는 조건은 관찰과 가설을 드러내고 효력 결정을 유보한다.

[Oh-My-System](https://github.com/sngmng6506/Oh-My-System)의 관련 원칙을 작업 시작 전에 직접 확인한다. [개발](https://github.com/sngmng6506/Oh-My-System/blob/main/DEVELOPMENT_PRINCIPLES.md) · [아키텍처](https://github.com/sngmng6506/Oh-My-System/blob/main/ARCHITECTURE_PRINCIPLES.md) · [API](https://github.com/sngmng6506/Oh-My-System/blob/main/API_PRINCIPLES.md) · [보안](https://github.com/sngmng6506/Oh-My-System/blob/main/SECURITY_PRINCIPLES.md) · [Git](https://github.com/sngmng6506/Oh-My-System/blob/main/GIT_PRINCIPLES.md).

프로젝트 계약: [ARCHITECTURE.md](ARCHITECTURE.md), [NATAL_METHOD.md](NATAL_METHOD.md), [consumer contract](docs/consumer-contract.md). 기존 API 및 고정 소비자 결과를 보존하고 새 해석 정책은 별도 버전으로 둔다. 입력과 근거는 순수 함수로 처리하고 개인정보를 출력에 포함하지 않는다. 테스트와 검증되지 않은 범위를 명시한다. 사용자의 기존 지침에 따라 main에 작은 커밋으로 반영한다.
