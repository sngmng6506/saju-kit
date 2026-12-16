# 다중 격국 가설 종합 해석 V1 (preview)

## 목적

월령에 따른 일반격 우선 분류, 성패구응, 특수격의 개별 조건, 용신 방법별
역할, 행운의 구조적 경로를 함께 읽기 위한 요청 단위 투영이다.
확인되지 않은 후보를 제거하거나 확률을 부여하지 않는다. 기존 엔진이 반환한
후보만 대상으로 하며 새로운 격국 판정이나 유효작용 판정을 생성하지 않는다.

## 종합 API

`analyzeComprehensiveChart({...input, includeHypothesisSynthesis: true})`를
호출하면 `modules.hypothesisSynthesis`와 해당 `moduleStatuses`가 추가된다.
정확한 입력 타입은 `ComprehensiveChartInput`을 참조한다.
`includeParallelFormationReview`는 자동 활성화되며 명시적으로 false와
동시에 요청하면 입력 오류가 발생한다. 기존 기본 반환은 변하지 않는다.
체용 자료를 함께 사용하려면 `includeBodyUseTransition: true`, LLM 근거
인덱스까지 필요하면 `includeInterpretationContext: true`를 함께 설정한다.
잠정 출생 근거 또는 시주 누락인 경우 가설은 제한된다.

## 가설과 조건부 가능성

- 일반격은 계열로 묶되 월령, 투간 등 원본 후보마다 변형(variant)을 보존한다.
  동일 앵커는 `sharedAnchorReferences`로 표시하여 중복 투표를 방지한다.
  특수격은 원본 후보 ID로 분리하므로 서로 다른 합화 쌍은 합쳐지지 않는다.
- `priority`는 일반격 분류 우선순위다. 성격, 파격, 구응 또는 확률이 아니다.
- `formationAssessment`는 기존 조건과 지지·손상·구응의 관측 개수를 안내한다.
  개수는 근거의 강도·독립성·가능성 점수로 해석하지 않는다.
- `conditionalPossibility.state`는 원본 배정 모형의 범위에 한한다.
  `not-modeled`는 경로 또는 자료 부족, `conditional-model-witness`는 조건부
  배정 근거 발견, `conditional-model-obstruction`은 해당 모형 내 배정 충돌,
  `unresolved`는 결정 불가이다. 화기격의 배정 근거는 합화가 가정되었을 때의
  정확한 합 쌍이며 H7 실제 합화 성립을 뜻하지 않는다.
- 일반 유지·손상 주제는 `generalContextScope`가 명시된 기존 교리 설명을
  투영한다. 명식에 해당 경로가 존재한다는 사실이 아니다.
- `actualFormation`, 실제 선택 격국, 실제 용신 및 사건값은 항상 null이다.

## 공통, 조건부, 상충

`natalDirections`와 각 행운 도착 성분의 `arrivals`는 모든 원본 변형의
support/opposition/mixed/unassigned를 보존한다. 서로 다른 두 개 이상의
가설 및 모든 변형이 같은 명시적 방향을 가진 경우에만 commonDirection을
반환한다. 미배정은 반대도 찬성도 아니다. 가설 간 상반된 방향은
crossTensions, 같은 계열 내 변형 차이는 withinHypothesisTensions에서
확인한다. 이는 실제 길흉이나 교리적 배타성이 아니다.

`jointHypotheses`는 각 계열에서 원본 변형 하나를 선택한 조합에 대해
기존 오행 방향 모형과 원본 배정 모형을 **동일 조합**에서 함께 검사한다.
이는 비교 목적의 선택이며 실제 원국에서 계열/변형이 배타적이라는 뜻이 아니다.

- joint-model-witness: 같은 변형 조합에서 두 모형의 양립 근거가 있다.
- joint-model-conflict: 해당 부분집합의 모든 조합을 검사했고 각 조합에서
  한 모형 이상의 명시적 충돌이 관측되었다.
- unresolved: 모형 미적용, 불충분한 자료, 탐색 제한 등으로 양립 근거 또는
  완전한 충돌을 증명하지 못했다.
- 최대 10가설 및 4,096 변형 조합을 검토한다. 불완전한 탐색은 충돌 증명이
  아니다. 최대 양립 크기 및 극대 양립 부분집합은 모든 상태가 결정된 경우에만
  반환한다. 최소 충돌 집합은 바로 아래 부분집합의 양립 근거가 있는 경우에만
  보고한다. 탐색 개수는 확률로 변환하지 않는다.

## 용신과 행운의 연결

`patternUse`에는 후보별 조건부 방향 및 원본 선호 역할/오행만 담는다.
`methodScenarios`는 정확히 같은 일반격 원본 후보 ID 및 강약 가정의
억부·격국·조후·통관·병약 문맥으로 연결된다.
`sharedOrdinaryMethodMemberships`는 모든 일반격 변형에서 같은 가정의
(element, method, role) 교집합이다. 실제 용신의 일치가 아니며 특수격에
일반격 문맥을 재사용하지 않는다. 체용 문맥은 공통 상대 관점으로만 연결한다.

행운의 `candidateRoutes`는 요청 시점 원본 temporalContext의 정확한
candidateId로만 그룹화한다. ruleId, kind, 층위, 필수 행운 층위 및 원본
JSON Pointer를 보존한다. 날짜 표본의 구조적 경로는 성격·변격·사건 확정이
아니다. 특수격은 후보별 조건부 행운 검토를 별도로 제공한다. 후속
[외격 행운 조건 검토 V1](special-formation-temporal-v1.md)을 참조한다.
원본 포인터를 해석하여 참여자·전제·반대 경로를 함께 검토해야 한다.

## LLM 사용 규칙

`hypotheses`, `jointHypotheses`, `natalDirections`,
`sharedOrdinaryMethodMemberships`, `frames`를 읽되 원본 JSON Pointer를
확인한다. 우선 일반격과 조건부 대안을 병렬로 설명하고, 동일한 전제에서
공통인 방향·가설별 조건부 해석·상충·누락을 구분한다. 근거 수 또는
모형의 관측 예정 개수에 비례한 확률을 제시하지 않는다.
