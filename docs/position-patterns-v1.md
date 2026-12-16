# 궁위 기반 표면 구조 및 십성 조합 V1

일반인이 만세력에서 바로 확인 가능한 표면 글자를 우선 설명하면서,
지장간 포함 결과도 독립된 관측 범위로 유지하기 위한 보조 API이다.
월령격국·종격·화기격의 판정, 성패구응, 용신 및 운의 유효성은 변경하지 않는다.

## 종합 API

`analyzeComprehensiveChart({...input})`의
`modules.classicalPatterns.positionPatterns`에서 반환된다.
고전 조합 전용 `analyzeClassicalPatterns`에서도 compact/full에 동일한 내용이
추가되며 기존 catalogSize, summary, 원본 조합 ID는 변경하지 않는다.

## 시상일위 일반화 화면

`hourSingleElement`는 시간의 오행을 기준으로 비교한다.

- visibleStems: 네 천간(일간 포함)
- surfaceEight: 네 천간과 네 지지의 표면 오행, 정확히 여덟 칸
- expandedOccurrences: 네 천간과 모든 지장간; 지지 자체를 중복 집계하지 않음

각 범위에서 오행과 십성의 일치 개수, 위치 ID 및 유일성 여부를 독립적으로
반환한다. `status: structural-match`는 **시간의 오행이 여덟 표면 글자에서
정확히 한 번** 관측되는 경우에 한한다. 다른 지지에 숨어 있는 같은 오행은
이 표면 판정을 취소하지 않고 expandedOccurrences에 기록한다.

이는 사용자 요청에 따른 일반화한 위치 구조이다. 시상일위귀 및 시상편재와
역사적 의미가 동일하다는 뜻이 아니며, 편관·편재 외의 일반화된 이름을
고전 원문의 표제라고 주장하지 않는다. 편관·편재의 경우
classicalNameContext는 참고 맥락일 뿐 기존 성격 판정이 아니다.
일간과 같은 오행을 기준으로 한 시간은 일간 자체가 있으므로 표면 오행 유일성을
만족하지 않는다. 시주가 없으면 미확정이다.

### 층위 판독 (layerReading)

같은 오행이 어느 층에 있느냐에 따라 의미가 다르므로, 시간 기준 동일 오행 출현을
투출·표면 지지·지장간 세 층으로 나눠 돌려준다. `status`와 세 측정치는 바뀌지 않는다.

| 층 | layer | reading | 의미 |
|---|---|---|---|
| 다른 천간 | visible | transparent-repetition | 투출 중복. 표면 판정을 깨는 가장 직접적인 중복 |
| 지지 본기 | branch | surface-root | 표면에서 보이는 통근이자 중복 후보 |
| 지지 중기·여기 | hidden | hidden-root | 잠장된 통근이자 중복 후보 |

- 본기는 표면 지지 하나로만 기록하고(nativeActorId로 원본 지장간 연결), 지장간
  층에는 중기·여기만 둔다. 같은 글자를 두 번 세지 않는다.
- 지지·지장간 출현은 `readings: ['anchor-root','repetition-candidate']`로
  통근 해석과 중복 해석을 함께 남긴다. 어느 쪽이 우세한지는 판정하지 않으며
  `effectiveForce`는 항상 null이다.
- `depth`: surface(본기) > hidden-middle > hidden-residual. 서열일 뿐 가중치가 아니다.
- `ownPillar`(시지 자체), `monthBranch`(월지)를 표시해 통근 위치를 구분한다.
- `relationToAnchor`: same-ten-god(같은 십성 반복)와
  same-element-other-polarity(같은 오행 다른 음양, 예: 상관 기준 식신)를 구분한다.
- `tier` 요약: stem-repeated → stem-unique-branch-present →
  surface-unique-hidden-present → unique-all-layers.
  시지가 같은 오행이면 surfaceEight 유일성은 깨지지만 tier는
  stem-unique-branch-present로, 투출 중복과 구분해서 읽을 수 있다.

예: 정축·병오·신축·임진에서 시간 임수(상관)는 표면 여덟 글자에서 유일하다.
지장간의 계수 셋은 모두 식신(다른 음양)이며, 시지 진의 중기 하나(ownPillar)와
년지·일지 축의 여기 둘로 나뉜다. 따라서 '수 4개'와 같은 동등 집계가 아니라
`surface-unique-hidden-present`, 가장 깊은 통근 `hidden-middle`로 표시된다.

## 같은 주의 십성 조합

`pillarPatterns`는 기존 기능 조합 카탈로그의 두 참여자 규칙을 재사용한다.
동일한 기둥에 있는 두 개의 서로 다른 참여자가 기존 십성 및 생극 방향 조건과
일치할 때 검출한다. 일간은 기준이므로 기존 기능 조합과 마찬가지로
별도의 비견 참여자로 계산하지 않는다.

표면 화면에는 천간과 지지 자체만 사용하며, 지지의 대표 십성은 현재 엔진의
본기 십성 관례와 동일하다. 본기·중기·여기를 모두 개별 참여자로 세지 않는다.
지장간 확장 화면은 천간과 지장간의 정확한 위치를 사용한다.
표면의 지지 대표와 지장간 본기를 동일한 원본 참여자로 매핑하여
중복 증거로 세지 않는다.

- visibility: surface이면 표면에서 확인 가능한 조합; hidden-only이면
  표면에서 확인되지 않고 지장간 확장 시 관측되는 조합.
- witnesses: 정확한 참여자, 십성, 오행, 표면/지장간 구별 및 원본 ID.
- nativeWitnessIndices: 원래 고전 기능 조합 patternId의
  analysis.witnesses에서 참여자 ID 및 순서가 정확히 동일한 경로 인덱스.
  동일 명칭의 원국 조합이 존재해도 참여자들이 다르면 경로를 공유하지 않는다.
- surface 조합부터 먼저 반환하며 지장간 의존 조합은 후순위에 둔다.
  지장간 조합 안에서는 중기 의존(hidden-middle)을 여기 의존(hidden-residual)보다
  앞에 둔다. 증인 `depth`는 참여자 중 가장 깊은 지장간 역할을 따르며,
  조합의 `strongestDepth`는 증인 중 가장 얕은 층이다.
- hiddenSupplement: 표면 조합이면서 지장간에서 다른 참여자 쌍이 추가로 관측되는 경우.
- layerSummary: 조합 ID를 surface / hiddenMiddle / hiddenResidual로 나눈 목록.
  `independentEvidence: false` — 층별 개수를 투표나 강도로 쓰지 않는다.
- structural-match는 위치 구조이며 실제 생극 작용·성격이 아니다.
  native-route-linked 역시 조건부 원본 경로의 연계이지 실제 유효성 확정이 아니다.

예를 들어 시간 상관, 시지 본기 정인이라면 시주 상관패인 구조를 표시할 수 있다.
이는 상관격의 성격 또는 인성의 실제 조절을 확정하는 판단과 다르다.
출생 근거가 잠정적이면 관련 구조를 반환하지 않고, 시주 누락이면 확인 가능한
나머지 주만 다룬다.

## 해설 사용

interpretationContext의 궁위 조합 포인터에서 표면과 지장간을 분리해서 읽는다.
`modules.classicalPatterns.positionPatterns/hourSingleElement/layerReading`과
`.../positionPatterns/layerSummary`는 별도 참조로 노출된다(method `position-patterns`,
independentEvidence false). layerReading은 격국(pattern) 주제, layerSummary는
상징(symbolic) 주제와 classical 방법 목록에 연결된다. 해설은 지장간 같은 오행
개수를 동등한 세력으로 합산하지 않는다.
기존 고전 기능 조합과 위치 기반 조합은 동일한 원국 관측을 공유하며 별도 투표나
길흉 확률을 생성하지 않는다. actualFormation/actualOutcome은 항상 null이다.

후속 비교 계층: [표면·지장간 구조 대비](surface-hidden-structure-contrast-v1.md).
