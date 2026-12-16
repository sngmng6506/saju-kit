# 표면 우선 십성 구조 해설 V1

종합 API 및 고전 조합 API에서 `classicalPatterns.tenGodNarrative`를 기본 반환한다.
이 계층은 **십성 기능 조합의 대중 해설 정책**이다. 학파 공통 법칙이나
격국 성패의 신규 규칙을 주장하지 않으며 기존 판단 엔진은 변경하지 않는다.

## 두 가지 해설 층

- `surfacePatterns`: 천간·지지 본기로 구성된 원국 표면 조합만
  기본 해설 대상으로 포함한다. 조합별 한 행을 제공하고 같은 주에서
  확인되는 예시를 우선 제시한다. 강도 순위나 실제 성립 판정이 아니다.
- `latentSupplements`: 최소 하나의 중기·여기를 필요로 하는 추가
  조합을 보조 해설로 제공한다. 기존 표면 조합의 보완 조건
  (surface-pattern-supplement), 지장간에서만 확인된 구조
  (hidden-only-observed), 시각 미상으로 표면 여부 미확정
  (surface-unresolved)를 구별한다.

각 행은 기존 14개 조합의 ID, 이름, 평이한 기능적 설명(theme),
기존 전통 맥락(traditionalContext), 원래 검토 조건, 주별 구조 ID,
정확한 원본 증거 참조를 제공한다. 지장간 행에는 관측 깊이 및
추가 검토 조건을 포함하되 행운 발현이나 확률을 계산하지 않는다.
같은 조합이 두 층에 있으면 기본 해설을 한 번만 하고 지장간은
보완 조건으로 다룬다. 배열 순서는 전통적 우선순위나 중요도 순위가 아니다.

## 근거 추적

`example.comparisonIndex`, `field`, `witnessIndex`는
`structureContrast.functionalComparisons`의 정확한 증거를 참조한다.
`actorIds`, `edgeReviewIds`로 원본 실근, 투간, 접근 조건과
생극 문맥을 확인할 수 있다. 예시는 대표 관찰이지 모든 증거가 아니며
전체 자료는 기존 API에서 유지한다.

`includeInterpretationContext:true` 시 symbolic 영역의 기본 증거에는
표면 기능 조합과 표면 해설, 다른 기존 상징을 둔다. 지장간에만 의존하는
기능 조합과 잠재 해설·혼합 범위 비교 정보는 contextIds로 분리한다.
격국·성패구응·용신의 원본 근거와 독립 판단은 그대로 유지한다.
이 정책을 이용하는 해설 소비자는 `tenGodNarrative`를 기본 표시 기준으로 삼고
기존 `patterns` 전체를 곧바로 확정 십성 조합 목록으로 표시하지 않는다.

`actualFormation`, `actualEffect`, `actualActivation`은 null이다.
출생 근거가 잠정적이면 두 목록을 비워 반환한다. 시각 미상에는
미관측 구조를 불성립으로 분류하지 않는다. full/compact는 동일하다.

## V9 정정

지장간 조합의 존재만으로 잠재 성격을 부여할 문헌적 근거는 부족하다.
따라서 `latentSupplements`는 실제 천간과 추가 지장간이 함께 참여하는
조건부 작용 검토에 한정한다. 지장간끼리의 모든 추가 조합은
`internalComposition`으로 옮기며 성격 해설을 부여하지 않는다.
기존 구조·native 증거는 보존한다.
[투청 및 행운 검토](touqing-review-v1.md)를 참조한다.
