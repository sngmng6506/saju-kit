# 통변 조건의 원본 진단 연계 V1 (preview)

종합 명식 API의 `includeInterpretationConditionEvidence: true` 옵션을 사용한다. V13과 그 의존 모듈을 자동 활성화한다. 명시적으로 필요한 모듈을 false로 설정하면 입력 오류이다. 기본 응답 및 V13 단독 응답은 바꾸지 않는다.

## 조건 검토의 원본 근거 연결

`modules.interpretationConditionEvidence.nativeEvidence`는 요청에서 이미 계산한 V10 원본 심사와 formation scope 진단을 보존한다. 새로운 강약·통근·합화·작용력 모델을 실행하지 않는다.

- `actors`: 실제 등장 ID별 통근, 같은 오행 근, 충 노출, 국소 생조·극제 관측. 지장간과 천간을 독립 세력으로 합산하지 않는다.
- `routes`: 후보·규칙·witness·종류가 정확히 일치하는 원국 성패구응 경로에 해당 참여자, 필수 방향 간선, 원본 진단 조건, 경로 차단 플래그, 접근성, 배역 조건과 합 관련 진단을 연결한다.
- `strength`, `day`, `formationScreen`, `roleInventory`: 적용 범위 및 원국의 강약 가설·일간 근거. 강약 가설 자체를 일간 감당력 충족으로 승격하지 않는다.
- 특수격은 각 후보의 실제 원본 screen 및 정확한 일간 합 쌍만 연결한다. H7 미평가는 그대로 보존한다.

`variants[].conditions`는 V13 조건 각각의 근거 커버리지를 반환한다.

| coverage | 의미 |
|---|---|
| native-diagnostic-linked | 동일한 경로 또는 필수 간선의 동일 조건 ID에 대한 원본 진단 상태 |
| native-blocker-linked | 동일 native witness 또는 필수 간선의 원본 방해 플래그가 실제 반환됨 |
| related-context-linked | 명시적 대응표에 의한 관련 진단 또는 적용 범위 문맥만 존재 |
| unassessed | 조건 효력에 대한 원본 진단 미확보 (원본 미확정 질문은 보존) |

같은 간선에서 방해 플래그와 관련 원본 상태를 함께 찾으면 `relatedDiagnosticStates`에 반환한다. 예를 들어 hidden 접근 미해결 플래그와 visible-participant-access, 소스 국소 통제 플래그와 source-pressure, 상대 제어력 불확실성과 directional-control-evidence를 연결한다. 연관 진단은 같은 조건의 실제 판정이 아니다. 명시적인 동일 ID 진단만 `diagnosticState`에 기록하며, 진단 간 차이는 `mixed-diagnostics`로 남긴다. 해당 ID가 원본 고전 조건 목록에만 존재하면 `unassessed-question`이며 충족/불충족을 판정하지 않는다.

## 행운

- 기존 원국 경로 접촉: 정확한 witness의 원국 조건 진단에 대한 포인터를 보존하며, 접촉으로 해당 조건이 바뀌었다고 추론하지 않는다.
- 신규 행운 경로: 같은 규칙이더라도 원국 경로 진단을 이전하지 않는다. 원국 역할 참여자의 ID와 일간 강약 문맥만 제공할 수 있다. 행운 천간의 통근·작용력을 원국 값으로 대체하지 않는다.
- 특수격 행운 조건: V13의 정확한 후보별 원본 조건 및 관측 포인터를 연결한다. 합화·종격 실제 변화는 확정하지 않는다.

모든 `actualSatisfied`, `actualEffect`, `actualFormation`, `transitEffectiveForce`는 null이다. 이 모듈은 기존 진단 근거의 연결률을 높이되, 확정 가능한 명제를 임의로 확대하거나 미평가를 불충족으로 바꾸지 않는다.
