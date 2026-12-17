# 조건부 통변 민감도 V1 (preview)

`analyzeComprehensiveChart`의 `includeInterpretationConditionSensitivity: true` 옵션은 V11~V14 의존 모듈을 활성화한다. 기존 기본 응답과 V14 단독 응답은 변경하지 않는다. 필요한 모듈을 명시적으로 false로 설정하면 입력 오류이다.

## 원국: 명시적 필요조건의 가정 모형

원본 V13 `route-required` 조건만 가정 변수로 사용한다. 실제 조건 상태, 원본 진단값, 미확정 고전 질문, 플래그, 조후·통근·효력 진단을 Boolean 값으로 강제하지 않는다.

- `premises`: 후보 및 경로별 가정 변수. 같은 후보의 명시적 `family-applicable`만 공통 변수로 연결한다. 다른 조건은 이름이 같아도 각 witness/경로별 별도 변수이다. 원본 V13 조건과 V14 진단 포인터를 보존한다.
- `gates`: 명시적 필요조건의 단순 논리 AND. 모든 조건이 참으로 **가정**되면 open-in-model, 하나라도 거짓으로 가정되면 blocked-in-model, 나머지는 undetermined. 필요조건이 미열거된 경로는 unmodeled이다. 미관측 경로나 미평가를 false로 만들지 않는다.
- `premiseSensitivity`: 모두 미정인 초기 모형에서 조건 하나를 참/거짓으로 가정했을 때 바뀌는 게이트. 다른 조건은 미정으로 남긴다.
- `activationScenarios`: 특정 경로의 필요조건 전체를 참으로 가정한 최소 구문적 가정 집합 및 각각의 조건을 거짓으로 뒤집을 때 상태 변화. 다른 경로가 자동 성립하거나 불성립하는 것으로 간주하지 않는다.
- `pairReviews`: 같은 후보의 지지/손상 게이트, 그리고 정확한 손상 witness에 연결된 구응 게이트를 함께 검토. 구응 연결을 우선 반환하고 후보당 최대 128쌍을 기록한다. 지지의 '관련 손상 부재/해결'과 손상의 '손상 미해결'을 함께 가정하면 잠재적인 전제 긴장으로 명시한다. 국소 게이트가 동시에 열려도 공동 가정의 의미적 만족 가능성이나 실제 양립을 증명하지 않는다. 손상·구응 쌍도 자동 취소되지 않는다.
- `pairSearch`: 검토 가능한 쌍과 실제 반환 수 및 완전성. 미탐색은 불성립이 아니다.
- `methodScenarioIndices`, `balanceDifferencesPointer`, `directionalReviewPointer`, `jointSearchPointer`: 원본 강약 가정, 해석 차이, 가설 간 방향 및 기존 양립 모형을 참조한다. 민감도 모형에서는 강약이나 기존 양립 모형을 재계산하지 않는다.

## 행운 및 특수격

신규 행운 witness의 conditions는 원본에서 미확정 질문만 제공하므로 Boolean 게이트가 아니라 `questionChecklist`로 남긴다. 예: 계수의 식신제살 신규 구조는 일간 감당력과 식신·칠살 균형 질문을 확인하되, 두 질문을 참이라고 가정했다고 성격이 확정되는 것은 아니다. 정확한 필수 행운 층위를 유지한다. 기존 경로 접촉만 정확한 원국 gate를 참조할 수 있으며 실제 gate 상태를 변경하지 않는다. 특수격 조건도 별도의 scope 질문으로 유지하고 원본에서 명시적 필요조건 게이트가 없는 경우 게이트를 생성하지 않는다.

**한계:** 실제로 미확정 조건을 해결하는 판정기, 인과적 민감도 분석, 전통 명리의 충분조건 검증, 행운의 재계산, 확률 추정이 아니다. `actualOutcome`, `actualEffect`, `actualCompatibility`, `actualRescue`, `actualSatisfied`는 null이다.
