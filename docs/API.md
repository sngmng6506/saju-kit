# saju-kit API 가이드

만세력 계산부터 원국 관찰, 조건부 해석, 주제별 설명 근거 조회까지 용도에 맞는 API를 고르세요.

- [설치](#설치)
- [만세력과 원국](#만세력과-원국)
- [모듈별 분석](#모듈별-분석)
- [용신 방법별 비교](#용신-방법별-비교)
- [행운 성격·변격의 문헌 사례 조회](#행운-성격변격의-문헌-사례-조회)
- [종합 해설과 주제별 근거](#종합-해설과-주제별-근거)
- [궁성 진입·전입·도입](#궁성-진입전입도입)
- [변궁 관찰](#변궁-관찰)
- [순전·선전 관찰](#순전선전-관찰)
- [주운 구간 조회](#주운-구간-조회)
- [근묘화실](#근묘화실)
- [세운과 원국의 궁](#세운과-원국의-궁)
- [대운과 세운의 궁성 관계 조회](#대운과-세운의-궁성-관계-조회)
- [여러 시점의 궁성 타임라인 조회](#여러-시점의-궁성-타임라인-조회)
- [궁 설명에 사용할 근거 조회](#궁-설명에-사용할-근거-조회)
- [학파별 관찰 API](#학파별-관찰-api)
- [전체 진입점](#전체-진입점)
- [세부 계약과 기존 버전](#세부-계약과-기존-버전)

## 설치

Node.js 18 이상에서 ESM으로 사용합니다. TypeScript 사용 시 패키지에 포함된 선언을 사용하며, 모듈 선택의 리터럴 추론에는 TypeScript 5 이상이 필요합니다. 배포 방식은 Git 설치입니다. 연동할 기능을 검증한 **전체 커밋 SHA**를 고정하세요. [TypeScript 계약](public-types.md) · [소스 및 데이터 출처](source-provenance.md)

```sh
npm install 'github:sngmng6506/saju-kit#<검증한-전체-SHA>'
```

## 만세력과 원국

```js
import { getDayPillar, getSaju } from 'saju-kit/calendar';
import { analyzeNatalStructure } from 'saju-kit/natal';

const date = { y: 2000, m: 2, d: 9 };
const day = getDayPillar(date);
const chart = getSaju({ ...date, hh: 12, mm: 0 });
const natal = analyzeNatalStructure({ saju: chart });

console.log(day.text, chart.pillars, natal);
```

- **일주만 필요할 때**는 `getDayPillar({ y, m, d })`를 사용합니다. 양력 날짜와 자정 경계를 사용합니다.
- **원국 전체**는 `getSaju(birth)`로 계산합니다. 결과에는 `pillars`, `solar`, `lunar`, `hourOmitted`가 있습니다. 양력이 기본값입니다. 한국 음력은 `calendar: 'lunar'`와 필요한 경우 `leapMonth: true`를 지정합니다.
- **출생 범위**는 양력 환산 기준 1900~2100년입니다. 기본 시간대는 `Asia/Seoul`입니다. `Asia/Tokyo`는 1970~2100년의 양력 입력을 받으며, 반환되는 음력은 한국 달력 데이터 기준입니다.
- **생시 미상**이면 `hh`와 `mm`를 함께 생략합니다. 계산 가능한 날짜에서는 `pillars.hour`가 `null`입니다. 시각이 필요한 절입일은 `time-required`, 한국 UTC+09:00 출생자의 23:30 이후 및 일본의 23시대 입력은 `day-boundary` 오류가 발생합니다. 한국 UTC+09:00 출생자의 시주에 고정 30분 차감 보정을 자동 적용합니다. 21:30~23:29는 해시, 00:00~01:29는 당일 일간 기준 자시입니다. 일주(양력 자정), 원래 출생시각, 연·월주 절입, 대운 경과시간은 변경하지 않습니다. 별도 설정은 없으며 경도·균시차 보정은 하지 않습니다. 과거 한국 법정시 경계에서는 `clock-policy-open` 오류 또는 시주 생략이 발생할 수 있습니다.
- **원국 관찰**은 `analyzeNatalStructure`로 오행·십신 등 구조를 조회하고, `analyzeNatalRelations`로 관계를 조회합니다. 일주 두 개의 관계는 `analyzeCompatibility({ left, right, scope: 'day' })`로 조회합니다. 결과는 전통 관계 신호로 제공됩니다.

- **절기 직접 조회**는 `solarTermInstant(year, index)`를 사용합니다. 절기 표 연도(1899~2101) 밖이거나 정수가 아닌 연도는 `range`, 정수 0~23이 아닌 순번은 `solar-term-index` 오류입니다.
- 생시 미상일 때는 역사적 법정시로 환산한 절입 시각이 전후 날짜로 이동하는 경우도 `time-required`로 유보합니다. 예를 들어 UTC+09 기준 1954-12-08 00:28 절입은 당시 법정시(UTC+08:30)로 12월 7일 23:58입니다.
- 기존 대운과 `movementV6.getDaeun` 모두 출생정보에서 다시 계산한 연월일주(시주가 제공된 경우 시주 포함)의 `text`, `stem`, `branch`가 일치하지 않으면 `saju-mismatch` 오류로 거부합니다.

달력 입력 오류는 `SajuError.code`로 구분할 수 있습니다. [달력 데이터와 정책](domains/calendar.md) · [원국 관계 계약](extended-natal.md)

## 모듈별 분석

`analyzeSaju`는 한 번의 요청에서 필요한 분석을 선택하는 동기식 API입니다.

```js
import { analyzeSaju } from 'saju-kit/analysis';

const result = analyzeSaju({
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  modules: ['natal', 'strength', 'pattern', 'usefulElement'],
});

console.log(result.chart.pillars);
console.log(result.modules.strength.status, result.modules.strength.result);
```

`birthBasis`는 호출자가 알고 있는 명식의 확인 상태입니다. 독립적으로 확인된 입력에는 `verified-chart`를 사용하고 잠정 입력에는 `provisional-chart`를 사용합니다. 잠정 입력에는 제한된 근거가 제공됩니다. `modules`를 생략하면 원국 관찰만 요청하며, 원국 관찰만 요청할 때 `birthBasis` 기본값은 `provisional-chart`입니다. 그 외 모듈은 명시적인 `birthBasis`가 필요합니다.

| 모듈 | 결과 | 추가 입력 |
| --- | --- | --- |
| `natal` | 원국 구조, 관계 및 맥락 | 없음 |
| `strength` | 일반 명식의 조건부 강약 근거 | 없음 |
| `pattern` | 격국 후보 및 조건별 근거 | 없음 |
| `usefulElement` | 방법별 용신 후보와 판단 조건 | 없음 |
| `transit` | 대운·세운 구간의 조건부 근거 | `gender`에 `'남'` 또는 `'여'`, `transit: { fromYear, toYear }` |
| `temporal` | 지정 시점의 시간축 관찰 | `temporal: { target }`, 대상 시각에는 `timeBasis: 'UTC+09:00'` |
| `shinsal` | 신살 대응 규칙 및 관찰 | 없음 |

결과의 `chart`에서 원국을, `modules[이름]`에서 요청한 모듈의 `{ policy, status, result }`를 읽습니다. 생시가 없거나 근거가 부족하면 개별 상태와 `limitations`를 확인하세요. 해석 모듈은 조건부 근거를 제공하며 최종 격국·용신 선택이나 사건 예측은 지원 범위 밖입니다. [입력·출력과 시간축 계약](analysis-facade.md)

원국에 이미 관찰된 합·충 등에 운이 어떻게 접촉하는지 보려면 `saju-kit/service`의 `analyzeDynamicContacts`를 사용합니다. 원국에서 관계에 참여한 각 글자의 위치와 요청 시점 사이의 접촉 변화를 조회할 수 있습니다. [동적 접촉 API 계약](dynamic-contact-v1.md)

`analyzePatternOutcomeV10` 결과의 `efficacyReview.mechanismReview.monthChange.resourcePeerChange`는 월지 본기가 인성인 원국에서 월지를 포함하고 일간 오행과 같은 완전 삼합·반합을 조회합니다. 본기 투간, 기존 문헌 조건 참조와 원국 재성·정관의 조합이 담깁니다. 반합의 후보 ID는 `null`이며 실제 월령 변화와 재관 채택은 유보합니다. [화인위겁 원전 대조](classical-judgment-quality-audit-v1.md#r1-09-화인위겁과-재관-문맥)

## 용신 방법별 비교

`analyzeStrengthUsefulEvidence` (`saju-kit/service`)는 원국 강약 가설별 억부 후보 및 실제 관측과 조후 원문 그룹, 격국 상신, 통관·병약 근거를 연결합니다. 정책과 제한은 [용신 방법별 비교 계약](useful-element-five-method-v4.md#v50-4-강약-가설과-용신-방법의-조건별-증거-연결)을 참고하세요.

`analyzeUsefulElementAuthorityV4`는 하나의 원국에서 **억부·조후·격국·통관·병약**이 각각 제시하는 후보와 근거를 비교합니다. `saju`에는 `getSaju` 결과 또는 `pillars`를 가진 원국을 전달하고, `birthBasis`와 `USEFUL_ELEMENT_AUTHORITY_V4_VERSION`을 명시합니다. 조후의 절기 조건도 확인하려면 원국과 일치하는 `birth`를 함께 전달합니다.

```js
import { analyzeUsefulElementAuthorityV4, getSaju, USEFUL_ELEMENT_AUTHORITY_V4_VERSION } from 'saju-kit';

const birth = { y: 2000, m: 6, d: 15, hh: 12, mm: 0 };
const result = analyzeUsefulElementAuthorityV4({
  saju: getSaju(birth),
  birth,
  birthBasis: 'verified-chart',
  policy: USEFUL_ELEMENT_AUTHORITY_V4_VERSION,
});

const { methods, elements, comparisons, decision } = result.fiveMethodReview;
const climate = elements.flatMap(row => row.climateRequirements.map(requirement => ({
  element: row.element,
  requirement,
  source: result.sourceReview.candidates.find(candidate => candidate.id === requirement.candidateId),
})));
console.log(methods, climate, comparisons, decision.status);
```

`fiveMethodReview.methods`에서 방법별 상태를 확인합니다. `fiveMethodReview.elements`에는 오행별로 아래 필드가 들어 있습니다.

| 방법 | 필드 | 읽는 법 |
| --- | --- | --- |
| 억부 | `balanceBranches` | 신강·신약 가정(`direction`)마다 해당 오행이 후보인지 확인합니다. |
| 조후 | `climateRequirements` | 기본 조후 구성과 조건부 대안을 구분합니다. `candidateId`를 `sourceReview.candidates`의 `id`와 연결하면 원문 출처, 절기 조건(`calendarPredicate`), 천간·지장간 관찰(`structuralPredicate`)을 확인할 수 있습니다. |
| 격국 | `patternAnchors`, `patternAssistants` | 격국 후보의 기준 글자와 구성에 관여하는 보조 성분을 각각 확인합니다. |
| 통관 | `mediationPaths` | 두 오행 사이에서 해당 오행이 매개하는 경로와 경로 검토 상태를 확인합니다. |
| 병약 | `remedyPaths` | 방해를 줄일 후보와 원국에서 관찰한 대응 성분을 확인합니다. |

`matched`는 해당 조건의 관찰값이며, `null`은 판정에 필요한 근거가 없거나 경계에 걸렸음을 뜻합니다. `conditionResolved`는 조건의 적용 확정 여부를 별도로 표시합니다. 생시 미상과 잠정 명식에서는 각 방법의 `status`를 확인하세요.

`comparisons`의 `overlap`과 `outsideBalanceCandidates`는 억부 후보와의 포함 관계입니다. `decision.status`는 판단 유보(`withheld`) 또는 근거 부족(`unavailable`)이며 최종 용신·희신·기신 값은 `null`입니다. [TypeScript 계약](../types/useful-element-authority-v4.d.ts) · [비교 정책과 근거](useful-element-five-method-v4.md)

## 행운 성격·변격의 문헌 사례 조회

`analyzePatternTransitConditions`는 기존 성패구응 규칙을 원국 격국 후보별로 운의 투간에 확장하고, `selectPatternTransitEvidence`는 시점·기존 격국·변격 후보별 해설 근거를 조회합니다. `analyzePatternFlowEvidence`는 행운 성패구응 증거와 전역 유통의 공통 방향 간선 및 구응 구조를 연결하며, `analyzePatternBodyUseEvidence`는 체용의 실제 성분 배정과 조건부 보호·통관 경로를 연결합니다. `analyzePatternMangpaiEvidence`는 격국 성패구응과 맹파의 실제 성분 역할 및 방향성 주공 후보를 연결합니다. `analyzeInterpretationConflicts`는 강약 가설과 격국 손상 주체, 조후 천간 접촉 및 동일 성분의 복수 역할을 연결합니다. `analyzeIntegratedJudgment`는 V50 교차 분석을 통합하고 `selectIntegratedJudgmentEvidence`는 시점·격국 후보별 해설 근거를 추출합니다. `analyzeTransitActionConditions`는 행운 참여 성분의 통근 관측 및 방향성 작용 조건을 운 부분집합별로 검토합니다. `analyzePatternActionReview`는 운 조합별 통근·접촉 조건과 성패구응 증거를 연결합니다. `analyzeTransitStructuralDirection`은 운 조합별 성패구응 증거의 구조적 방향 변화를 비교합니다. `analyzeUsefulObjectivePriority`는 동일 목적의 용신 후보 검토 순서 및 다섯 용신론 문맥을 제공합니다. `analyzeConditionalJudgment` 및 `selectConditionalJudgmentEvidence`는 V51 조건부 판단과 시나리오별 해설 근거를 통합합니다. `analyzePatternActionConditionsV2`는 작용별 필수 관측과 문맥을 분리합니다. `analyzePatternActionCapacity`는 통근·월령·생조·극제 보호 경로의 작용 근거를 비교합니다. `analyzeUsefulActionJudgment`는 직접·간접 작용 근거를 목적별 용신 검토에 연결합니다. `analyzeConditionalJudgmentV2` 및 `selectConditionalJudgmentEvidenceV2`는 V52 개선 작용 근거와 V51 구조 비교를 통합합니다. `analyzeHiddenActionAccess`는 지장간 위치·투간 연결 및 기존 역할 접근 문맥을 검토합니다. `analyzeMonthHiddenAction`은 월령 지장간 역할과 원문 사령 가설을 연결합니다. `analyzeHiddenTransitChanges`는 운 조합별 지장간 투간·제한 변화를 비교합니다. `analyzeHiddenPatternRoutes`는 지장간 역할의 정확 투간 대안 및 구응 연결을 검토합니다. `analyzeConditionalJudgmentV3` 및 `selectConditionalJudgmentEvidenceV3`는 V52·V53의 조건부 판단 근거를 통합합니다. `analyzePatternRouteSynthesis`는 동일 성패구응 역할 배정을 종합하고 구응 범위를 검토합니다. `analyzePatternRouteInteractions`는 정규 경로의 물리 통근·생조 및 제한 접촉을 비교합니다. `analyzePatternCandidateComparison`은 원국 격국 후보를 보존하고 공통 검토 축을 비교합니다. `analyzeUsefulMethodSynthesis`는 다섯 용신론의 목적별 성분과 충돌 문맥을 종합합니다. `analyzeConditionalJudgmentV4` 및 `selectConditionalJudgmentEvidenceV4`는 정규 경로·격국·다섯 용신론을 통합합니다. `analyzeResourceConditionalJudgment`는 인수격의 동일 작용에 상반 조건부 목적을 연결합니다. `analyzeClassicalStrategyJudgment` 및 `selectClassicalStrategyEvidence`는 문헌 조건부 전략과 인수격 해석을 통합합니다. `analyzeSelectiveRoleConditions`는 합·극·충의 제한 대상과 보존 대상의 근거를 비교합니다. `analyzeSelectiveRoleResidualSupply`는 제한·보존 대상의 물리 통근 및 생조 공급 문맥을 비교합니다. `analyzeSelectiveRoleTransitChanges`는 동일 역할 문맥의 운 조합별 공급 변화와 최소 관측 조건을 비교합니다. `analyzeSelectiveRoleJudgment` 및 `selectSelectiveRoleEvidence`는 선택적 역할의 성패구응·용신 목적을 연결합니다. `projectHiddenEndpointEvidence`는 선택된 V4 패킷의 신규 지장간 대상 조건부 근거를 조회하며, `{includeSourceCommand:true}` 옵션은 사령 원천 및 출처별 이견 근거도 반환합니다. `projectFormationDecisionEvidence`는 명시적 효력 가정에 따른 최소 판단 조건과 핵심/대안 근거를 조회합니다. `compactFormationDecisionEvidence(view)`는 동일 판단 결과를 유지하고 경로 내 문헌 관측 중복과 상세 간선 기저를 분리한 LLM 전달용 조회 결과를 생성합니다. `selectFormationExplanationEvidence(packet,{policy:FORMATION_EXPLANATION_VERSION,candidateId,topics})`는 확인된 주제별로 동일 후보의 판단 근거와 용신·행운 문맥을 구성합니다. `createFormationExplanationContract` 및 `validateFormationExplanationResponse`는 원본 판단 요약의 정확 일치와 문장별 필수 근거 참조를 검사합니다. `projectFormationSupplyReview(packet,{policy:FORMATION_SUPPLY_REVIEW_VERSION,candidateId})`는 V58 공급·극제 가설별 성패구응 판단과 공급 의존성을 별도로 조회합니다. `projectFormationBalanceReview(packet,{policy:FORMATION_BALANCE_REVIEW_VERSION,candidateId,assumptions?})`는 강약별 억부 후보의 지지·손상 역할과 성패구응 논리적 양립 조건을 분리합니다. `projectFormationClimateReview(packet,{policy:FORMATION_CLIMATE_REVIEW_VERSION,candidateId,assumptions?})`는 기존 조후 출처별 정확 천간 관측과 격국·억부 역할의 논리적 양립 범위를 분리합니다. `projectFormationBodyUseReview(packet,bodyReview,{policy:FORMATION_BODY_USE_REVIEW_VERSION,candidateId,assumptions?})`는 원국 체용 시나리오별 정확 성분 역할과 체 대상 손상·구응의 성패 논리 조건을 연결합니다. `projectFormationMangpaiReview(packet,work,{policy:FORMATION_MANGPAI_REVIEW_VERSION,candidateId,assumptions?})`는 원국 주공 템플릿의 정확 방향 간선과 격국 성패의 논리적 양립 및 주공 역할 충돌을 검토합니다. `projectFormationJointReview(packet,{bodyReview?,work?},{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId,selection,assumptions?})`는 명시 선택한 억부·조후·체용·주공 관측 조건을 동일 논리 완성에서 비교하고 최소 충돌 집합을 반환합니다. `projectFormationInvariantReview(packet,{bodyReview?,work?},{policy:FORMATION_INVARIANT_REVIEW_VERSION,candidateId,selections?,assumptions?})`는 모델 성립 조합에서 반드시 유지되는 경로 극성을 명시 가설별 및 가설 합집합에서 검토합니다. `projectFormationFrontierReview(packet,{bodyReview?,work?},{policy:FORMATION_FRONTIER_REVIEW_VERSION,candidateId,selection?,assumptions?})`는 기본/공동 조건을 확정할 수 있는 단일 또는 두 단계의 적응적 논리 질의를 찾습니다. `projectFormationCrossMethodEvidence(packet,{bodyReview?,work?},{policy:FORMATION_CROSS_METHOD_EVIDENCE_VERSION,candidateId,assumptions?})` 및 `restoreFormationCrossMethodEvidence(view)`는 동일 후보의 교차 명리론 근거를 정확 ID 사전으로 통합하고 원래 조회 결과를 복원합니다. `projectFormationPriorityReview(packet,{bodyReview?,work?},{policy:FORMATION_PRIORITY_REVIEW_VERSION,candidateId,selection?,assumptions?})`는 기본/선택 성립 필요성, 결정 질의, 분기 차이 및 관측 검토를 해설 순서로 분리합니다. `projectFormationExplanationBrief(packet,{bodyReview?,work?},{policy:FORMATION_EXPLANATION_BRIEF_VERSION,candidateId,selection?,assumptions?,maxDetailRoutes?,language?})`는 선택 후보의 핵심 조건과 전체 경로 요약을 LLM 해설용으로 반환하며 `validateFormationExplanationBriefResponse(brief,response)`는 요약·근거 참조 계약을 검사합니다. `prepareFormationExplanationPrompt(brief,{policy:FORMATION_EXPLANATION_PROMPT_VERSION})`는 기존 해설 패킷을 JSON 경계에서 무손실로 간결하게 인코딩하며 `restoreFormationExplanationPrompt(view)`는 원래 해설 계약을 복원합니다. `createFormationStatementContract(brief,{policy:FORMATION_STATEMENT_CONTRACT_VERSION})`, `validateFormationStatementResponse(contract,response)`, `renderFormationStatementResponseKo(contract,response)`는 엔진 소유 명제의 범위·극성·반대 관측을 검증하고 정확한 명제에서 한국어 문장을 생성합니다. `projectFormationExplanationBundle(packet,contexts,{policy:FORMATION_EXPLANATION_BUNDLE_VERSION,candidateId,selection?,assumptions?,maxDetailRoutes?,language?})`는 동일 후보의 판단·공급·공동·우선순위·해설·프롬프트·명제 계약을 요청 내 공통 계산으로 반환합니다. `createFormationExplanationSession({policy:FORMATION_EXPLANATION_SESSION_VERSION,analysis,includeBodyUse?,mangpaiPartition?})`는 출생 입력에서 후보·목적 조회, 명시 후보 해설 준비 및 서버 소유 계약 검증을 연결하는 소비자용 세션입니다. 완전 범위 brief는 V62-2부터 정확 원국 발생/격국 앵커, 후보 비교, 양 극성 관측과 구조적 판단 한계를 함께 보존합니다. [판단 품질 감사 및 경량화 계약](classical-judgment-quality-audit-v1.md#v57-5a-llm-해설-데이터-경량화) [행운 성패 조건 계약](pattern-transit-conditions-v1.md)

`analyzeZipingTransitPattern`은 『자평진전』 「논행운성격변격」의 정관격과 건록용관 사례를 조회하는 preview API입니다. 기준 시점의 대운은 기존 양력 연도 구간으로 찾습니다. `sourceCase`는 원국의 전제가 관찰된 사례를 가리킵니다. [『자평진전』 원문](https://www.donglishuzhai.net/chapter/3739.html)

**정관격 사례**는 정화 일간·진월·임수 투출을 전제로 합니다. `sourceCase`는 `ding-chen-ren`이며 기존 `natal`과 `reviews`에서 상세 근거를 읽습니다.

```js
import { analyzeZipingTransitPattern, ZIPING_TRANSIT_PATTERN_VERSION } from 'saju-kit/service';

const result = analyzeZipingTransitPattern({
  policy: ZIPING_TRANSIT_PATTERN_VERSION,
  birth: { y: 1962, m: 4, d: 9, hh: 0, mm: 0 },
  birthBasis: 'verified-chart',
  gender: '남',
  target: { y: 2000, m: 6, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
});
console.log(result.natal?.renPositions, result.reviews?.change.status);
```

- `formation`은 대운 지지가 원국에 빠져 있던 신·자·진 중 하나를 채워 세 글자가 모두 관찰되는지를 보여줍니다. 원국에 세 글자가 이미 있으면 대운에 의한 완성은 `not-observed`입니다.
- `change`는 대운 천간에 무토 상관이 보이는지 표시합니다. `counterevidence`는 같은 무토 대운에 원국 천간의 갑목이 있는지 보여줍니다. 지장간에만 갑목이 있으면 `unresolved`로 표시합니다.
- 세 항목은 동시에 관찰될 수 있습니다. 생시 미상이나 대운 미조회 때 확인하지 못한 조건은 `unresolved`입니다. `actualPatternChange`와 `actualOutcome`은 `null`이며, `reviews`에서 문헌별 관찰 근거를 읽습니다.

**건록용관 사례**는 임수 일간·해월·기토 투출을 전제로 합니다. `sourceCase`는 `ren-hai-ji`이며 `jianlu.natal`과 `jianlu.reviews`에서 상세 근거를 읽습니다.

- `jianlu.reviews.change`는 대운 지지가 원국에 빠져 있던 해·묘·미 중 하나를 채우는지 보여줍니다. 원국에 세 글자가 이미 있거나 대운을 더해도 세 글자가 모이지 않으면 `not-observed`입니다.
- `jianlu.reviews.counterevidence`는 목국 조합이 완성되는 경우의 경금·신금 단서입니다. 두 글자 각각의 천간·지장간 위치를 제공하며, 천간에 둘 다 있으면 `observed`입니다. 한 글자만 투출했거나 지장간에만 근거가 있으면 `unresolved`로 둡니다. `exceptionConfirmed`는 유보 상태인 `null`입니다.

**정관격 후보의 공통 조건 비교**는 두 사례와 별도로 임의의 명식에 적용됩니다. `conditionReview`는 기존 격국 후보 중 정관(`officer`) 후보마다 『자평진전』 「논정관」의 재성·인성 보좌, 상관의 손상, 상관을 제어하는 인성의 구응 조건을 원국과 대운 천간을 더한 상태로 나눠 비교합니다. [『자평진전』 「논정관」](https://www.donglishuzhai.net/chapter/3722.html)

- 각 조건의 `before`와 `after`는 일간을 제외한 천간 관찰이며, `change`는 `appeared`·`disappeared`·`unchanged`·`unresolved` 중 하나입니다. `addedOccurrences`는 대운 천간이 더한 근거입니다.
- 생시 미상으로 시간 천간을 볼 수 없거나 대운을 조회하지 않으면 해당 비교는 `unresolved`입니다. 정관 후보가 없으면 `out-of-scope`이며, 위 두 원문 사례도 기존 후보 기준으로는 정관 후보가 아니므로 `sourceCase` 리뷰에서 읽습니다.
- 지장간·합충·세력은 반영하지 않으며 `conditionConfirmed`는 `null`입니다. 조건 관찰은 실제 성격·파격이나 구응의 확정이 아닙니다.

## 종합 해설과 주제별 근거

`createIntegratedExplanation(input)` (`saju-kit/service`, `INTEGRATED_EXPLANATION_VERSION`)는 원래 설명 세션, 원국·행운 교육 지식, 근거 분류와 1회 보완 검증을 결합한 preview입니다. 행운 시점 및 주제는 호출자가 확인하며, 기본 객체 전송과 선택적 배열 전송을 지원합니다. [통합 해설 계약](knowledge-explanation-v28.md#public-integrated-explanation-preview)


`analyzeComprehensiveChart`는 원국 해설, 보조 주기, 고전 격국 관찰을 함께 조회하는 **preview** API입니다. 화면이나 모델에 한 주제만 전달할 때는 같은 결과에서 근거 패킷을 만들 수 있습니다.

```js
import {
  analyzeComprehensiveChart,
  COMPREHENSIVE_CHART_VERSION,
  selectComprehensiveTopicEvidence,
  COMPREHENSIVE_TOPIC_VERSION,
  resolveComprehensiveTopicEvidence,
} from 'saju-kit/service';

const result = analyzeComprehensiveChart({
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  policy: COMPREHENSIVE_CHART_VERSION,
});

const packet = selectComprehensiveTopicEvidence(result, {
  topic: 'classical',
  policy: COMPREHENSIVE_TOPIC_VERSION,
});

const [first] = packet.references;
if (first) console.log(resolveComprehensiveTopicEvidence(packet, first.id));
```

- `result.modules`에서 `unified`, `cycles`, `classicalPatterns`를 읽습니다. `moduleStatuses`로 각 결과의 상태를 확인합니다.
- 시기별 해설이 필요하면 `targets`에 시간순으로 정렬된 서로 다른 표본 시각을 1~120개 넣습니다. 각 시각에는 `timeBasis: 'UTC+09:00'`를 지정합니다. `cycleTarget`과 소운의 나이 순번 `age`는 개별 옵션입니다.
- 원국 판단이 보류돼도 해설에 쓸 강약 띠(원판정 방향 우선, 보류 시 비겁·인성 비중으로 추정), 방법별 용신 잠정 선택(억부·조후·통관·병약·격국), 행운별 격의 변화 상태(성격 강화·파격 압력·성패 혼재·격 소멸 검토·변격 검토)를 받으려면 `includeReadingEstimates: true`를 지정합니다. 모두 추정치이며 원본 판단을 덮어쓰지 않습니다. [해설용 추정치 계약](reading-estimates-v1.md)
- 행운 투청과 투청 연계 성패구응 검토는 `targets`와 함께 `includeTouqingReview: true`를 지정합니다. [투청 검토](touqing-review-v1.md) · [투청 연계 성패구응](touqing-formation-review-v1.md)
- 조건부 통변은 `includeInterpretationScenarios: true`, 원본 조건과 가설 차이의 상세 검토는 `includeInterpretationConditionReview: true`로 요청합니다. [통변 시나리오](interpretation-scenarios-v1.md) · [조건 검토](interpretation-condition-review-v1.md) · [행운 방법론 종합](temporal-method-synthesis-v1.md)
- 기존 원국 진단을 미확정 조건에 연결하려면 `includeInterpretationConditionEvidence: true`를 지정합니다. [통변 조건의 원본 진단 연계](interpretation-condition-evidence-v1.md)
- 명시적 필요조건 가정에 따른 통변 민감도는 `includeInterpretationConditionSensitivity: true`로 요청합니다. [조건부 통변 민감도](interpretation-condition-sensitivity-v1.md)
- 경량 통변 패킷은 `analyzeInterpretationBrief(input)` 또는 `includeInterpretationBrief: true`로 요청합니다. 전체 원본과 별개로 요약·생략 범위를 표시합니다. [경량 통변](interpretation-brief-v1.md)
- 통변 우선순위 및 근거 선언 검토는 `analyzeInterpretationPlan(input)` 또는 `includeInterpretationPlan: true`로 요청합니다. `validateInterpretationDraft`는 구조화된 주장 선언을 검증하며 자유문장 해석까지 검증하지 않습니다. [통변 계획](interpretation-plan-v1.md)
- 핵심 통변·구조적 특수성·확장 통변과 해설 프로필은 `analyzeInterpretationLayers(input)` 또는 `includeInterpretationLayers: true`로 요청합니다. [통변 계층 및 특수성](interpretation-layers-v1.md)
- 표면 구조의 정확한 생극 연결·순환 및 후보별 행운 상충은 `analyzeInterpretationInteractions(input)` 또는 `includeInterpretationInteractions: true`로 요청합니다. [통변 상호작용](interpretation-interactions-v1.md)
- 명리 통변 우선 구성과 한국어 명칭 표시는 `analyzeInterpretationNarration(input)` 또는 `includeInterpretationNarration: true`로 요청합니다. 카탈로그 전체 표시 정책은 `listInterpretationTerminology()`로 확인합니다. [통변 문체와 명칭](interpretation-narration-v1.md)
- 상세·경량·통변 계획 입력의 동일 명식 비교는 별도 평가 스크립트에서 수행합니다. [V18 통변 품질 벤치마크](interpretation-benchmark-v1.md) · [V19 모델 연결 및 예비 실험](interpretation-benchmark-execution-v1.md)
- 행운 지지와 원국 지지의 충·합 접촉을 지장간 대응, 창고 충, 배우자성 도달, 학설 변수로 열어 보려면 `targets`와 함께 `includeBranchContactReview: true`를 지정합니다. 효력은 판정하지 않습니다. [지지 접촉 검토 계약](branch-contact-review-v1.md)
- `classical`, `cycles`, `shinsal`, `wealth` 등 지원 주제는 `comprehensiveTopics`로 확인할 수 있습니다. 근거 ID는 해당 패킷에서만 해석합니다. 주제별 결과에는 선택 범위와 제한이 있으므로 누락을 부재 판정으로 사용하지 마세요.
- 다른 시점이나 사람의 명식을 추측해 채우기보다 해당 시각이나 두 번째 명식을 명시해 요청하세요. 두 명식 비교는 `analyzeChartPairService`, 생시 후보 탐색은 `analyzeHourExploration`을 사용합니다.

정밀 교운 기준 통변은 `preciseTemporalTargets`를 지정하고 `modules.preciseTemporalJudgment` 및 `modules.preciseTemporalNarration`에서 확인합니다. 기존 연 단위 통변과 별도입니다.

[종합 결과 계약](comprehensive-chart-v1.md) · [주제별 근거 계약](comprehensive-topic-v1.md) · [V41 검증 기록](v41-release-contract.md)

### 궁성 진입·전입·도입

`saju-kit/service`의 `analyzePalaceEntry`는 낭월 『사주심리학』 2권이 풀이한 궁성진입 범위를 다루는 preview입니다. `listPalaceEntrySituations()`로 출처에서 확인한 상황과 대응 궁을 조회할 수 있습니다. 예제의 `palaceId`는 사용자가 비교할 궁을 직접 지정하는 입력입니다. `situationId`를 사용할 때는 `palaceId`를 생략합니다.

```js
import {
  analyzePalaceEntry, PALACE_ENTRY_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const path = analyzePalaceEntry({
  policy: PALACE_ENTRY_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2072, m: 1, d: 2, hh: 13, mm: 30 },
  birthBasis: 'verified-chart',
  palaceId: 'month-stem',
});

console.log(path.entry.palaceId, path.transfer?.palaceId, path.jump?.palaceId);
// month-stem month-branch day-branch
```

이 날짜는 출처의 간지 배열을 재현하는 테스트 입력입니다. 기존 종합 결과가 있으면 `projectPalaceEntry(result, options)`로 재사용할 수 있습니다.

- **진입**은 출처에 나온 상황에 대응하는 궁, 또는 호출자가 직접 지정한 궁입니다. 결과의 `entry.basis`에서 두 입력을 구분합니다. [진입](https://nangwol.com/post/3092) · [출처 상황](https://nangwol.com/post/3089)
- **전입**은 들어간 궁과 같은 기둥의 반대 자리입니다. 월간에서 시작하면 월지가 전입 후보입니다. [전입](https://nangwol.com/post/3093)
- **도입**은 진입한 궁에 실제로 있는 성분의 학파 기준 십성에 대응하는 궁입니다. 예시에서 월간에 정재가 있으므로 일지가 도입 후보입니다. 전입과 도입은 각각 진입 궁에서 출발하는 선택지입니다. [도입과 예시](https://nangwol.com/post/3094)
- 지지궁에서는 `entry.occupants`의 성분 중 하나를 `actorId`로 지정할 때까지 도입이 미해결입니다. 지장간은 패키지의 기존 한국식 관례를 사용합니다. 생시 미상으로 빠진 궁과 잠정 명식에는 제한 상태가 표시됩니다. [지장간 대입 예시](https://nangwol.com/post/3095) · [기존 팔궁 계약](palace-stars-v1.md)

### 변궁 관찰

`analyzePalaceChanges`는 낭월 『사주심리학』 2권에서 위치·관계·추가 십성이 명시된 변궁 후보를 조회하는 preview API입니다. 기존 종합 결과에는 `projectPalaceChanges(result, options)`를 사용합니다.

```js
import {
  analyzePalaceChanges, PALACE_CHANGES_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const result = analyzePalaceChanges({
  policy: PALACE_CHANGES_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2000, m: 1, d: 4, hh: 0, mm: 0 },
  birthBasis: 'verified-chart',
});
const month = result.changes.find(row => row.palaceId === 'month-stem');
console.log(month.baseStar, month.additionalStar); // 식신 상관
```

| 검토 조건 | 원문에서 추가로 읽는 십성 |
| --- | --- |
| 연간·월간·시간이 각각 일간과 합 | 연간 편재궁 → 정재, 월간 식신궁 → 상관, 시간 편인궁 → 정인. [천간합 본문](https://nangwol.com/post/3097) |
| 연지·월지가 각각 일지와 충 | 연지 정인궁 → 편인, 월지 정관궁 → 편관. [지지충 본문](https://nangwol.com/post/3098) |

`changes`에는 일치한 후보의 기본 궁, 추가 십성, 관찰한 글자와 관계, 인접 여부, 출처가 담깁니다. 기본 궁은 그대로 읽으며 관계 성립의 효과는 `effectConfirmed: null`입니다. `reviews`는 각 조건의 불일치·자료 부족도 표시합니다.

시지에 식신을 더해 읽는 사례는 지지충 본문에 등장하지만, 대입 예시에서는 충의 상대를 일간이라고 표기합니다. 시지–일지 충 관찰과 두 출처를 `unresolved-source`로 표시하고 적용 후보 집계에서는 제외합니다. 생시 미상이라면 시간·시지 항목은 `unavailable`이며, 잠정 명식에는 개인 관찰을 제공하지 않습니다. [지지충 본문](https://nangwol.com/post/3098) · [대입 예시](https://nangwol.com/post/3099)

### 순전·선전 관찰

`analyzePalaceRotations`는 낭월 『사주심리학』 2권의 순전·선전 표와 예시에서 뒷받침되는 기둥 쌍을 찾는 preview API입니다. 기존 종합 명식에는 `projectPalaceRotations(result, options)`를 사용합니다. [순전 표](https://nangwol.com/post/3101) · [선전 표와 예시 명식](https://nangwol.com/post/3102)

```js
import {
  analyzePalaceRotations, PALACE_ROTATIONS_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const result = analyzePalaceRotations({
  policy: PALACE_ROTATIONS_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2001, m: 6, d: 7, hh: 14, mm: 0 },
  birthBasis: 'verified-chart',
});
const pair = result.matches.find(row => row.leftPosition === 'month' && row.rightPosition === 'hour');
console.log(pair.kind, pair.grade, pair.stemSteps, pair.branchSteps); // same 1 1 1
```

- `matches`에는 두 기둥의 위치와 간지, 급수, 방향, 근거가 담깁니다. `same`은 순전, `spiral`은 선전입니다. 부호는 연주→월주→일주→시주 순서로 두 위치를 놓고 읽습니다. 양수는 간지 배열의 정방향, 음수는 역방향입니다. 서로 이웃하지 않은 기둥도 비교합니다.
- 표에 직접 나온 24쌍과 예시 명식에서 표기 급수에 맞는 간지 쌍을 유일하게 좁힐 수 있는 경우를 각각 근거로 표시합니다. 같은 간지 쌍이 여러 위치에서 반복되면 위치별로 반환합니다. 숫자상 조건이 맞아도 확인한 표나 예시에서 뒷받침되지 않는 조합은 `unresolvedPairs`에 담습니다.
- `listPalaceRotationSources()`는 원문 표와 예시 16건의 대조 결과를 제공합니다. 14건은 간지 쌍을 하나로 좁힐 수 있고, 순전 1급 예시 1건은 가능한 쌍이 둘, 순전 2급 예시 1건은 해당 급수의 쌍을 확인할 수 없습니다. 원문 표기를 그대로 보존합니다. 급수는 이동 단계이며, 작용 강도나 개인의 결과를 뜻하지 않습니다. [예시 명식과 급수 표기](https://nangwol.com/post/3102)

### 주운 구간 조회

`analyzePalacePillarPeriods`는 낭월의 주운 구분에 따라 연주·월주·일주·시주와 각 기둥의 궁·십성을 보여주는 preview API입니다. 기존 종합 명식은 `projectPalacePillarPeriods(result, options)`로 재사용합니다. 출생 정보 없이 구간 정의만 필요하면 `listPalacePillarPeriods()`를 사용합니다. [주운의 원리](https://nangwol.com/post/3126)

```js
import {
  analyzePalacePillarPeriods, PALACE_PILLAR_PERIODS_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const result = analyzePalacePillarPeriods({
  policy: PALACE_PILLAR_PERIODS_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  age: 32,
});
console.log(result.focus.status, result.focus.candidates.map(row => row.position).join(' '));
// approximate-boundary month day
```

| 주운 | 원문이 제시한 시기 |
| --- | --- |
| 연주운 | 출생~16세 전후. [연주운](https://nangwol.com/post/3128) |
| 월주운 | 16세 전후~32세 전후. [월주운](https://nangwol.com/post/3129) |
| 일주운 | 32세 전후~48세 전후. [일주운](https://nangwol.com/post/3130) |
| 시주운 | 48세 전후~노년. [시주운](https://nangwol.com/post/3131) |

`phases`는 네 구간 전체입니다. 원문은 구간 길이를 유연하게 다룹니다. `focus`는 기본 표의 숫자를 기준으로 찾아주는 안내이며, 개인별 전환 시점을 계산하지 않습니다. 호출자가 넣은 `age`는 0 이상의 수이고 소수도 허용합니다. 16·32·48에서는 양쪽 기둥을 반환합니다. 나이를 생략하면 `focus`가 `null`입니다. [구간 변동에 관한 원문](https://nangwol.com/post/3127)

생시 미상인 시주운은 구간과 궁 이름을 표시하고, 간지·십신은 자료 부족으로 남습니다. 잠정 명식에서는 구간 자체만 조회할 수 있습니다. 주운의 나이 기준과 대운·세운의 계산은 각각 독립적으로 유지합니다.

### 근묘화실

`analyzeGeunmyohwasil`은 『삼명통회』 「논둔월시」의 대응에 따라 연주를 뿌리(根), 월주를 싹(苗), 일주를 꽃(花), 시주를 열매(實)로 표시합니다. `stages`에서 각 기둥의 간지와 일간 기준 십신을, `links`에서 원문의 비유로 연결된 연주–월주 및 일주–시주의 구조 관계를 조회합니다. 기존 종합 명식을 재사용하려면 `projectGeunmyohwasil(result, options)`를 사용합니다. [『삼명통회』 권2](https://cialloshushu.com/hant/library/SK1610/3.html)

```js
import {
  analyzeGeunmyohwasil, GEUNMYOHWASIL_VERSION, GEUNMYOHWASIL_TEACHING_AGE_SCHEME,
} from 'saju-kit/service';

const result = analyzeGeunmyohwasil({
  policy: GEUNMYOHWASIL_VERSION,
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  ageScheme: GEUNMYOHWASIL_TEACHING_AGE_SCHEME,
  age: 31,
});
console.log(result.stages.map(row => row.label).join(' ')); // 뿌리 싹 꽃 열매
console.log(result.ageView.focus.candidates[0].position); // day
```

- 기본값은 원국 관찰이며 `ageView`는 `null`입니다. 현대 교안의 **1~15 · 15~30 · 30~45 · 45~60세**를 함께 보려면 `ageScheme`에 예제의 상수를 지정합니다. 나이를 생략하면 구간만 표시합니다. [근묘화실 교안 17쪽](https://www.ili.or.kr/upfiledata/Board/%EB%AA%85%EB%A6%AC%EC%8B%AC%EB%A6%AC%EC%83%81%EB%8B%B4%EC%82%AC_%EC%9D%B4%EC%98%81%EC%84%A0_%EA%B5%90%EC%95%88%EB%AA%A8%EC%9D%8C%5B1%5D.pdf#page=17)
- 교안에서 15·30·45세는 두 구간에 모두 들어갑니다. 두 후보를 그대로 반환하며, 1세 미만이나 60세 초과는 `outside-source-range`입니다. `age`는 호출자가 전달한 나이입니다.
- 31세는 이 교안에서는 일주를 참조하고, 낭월의 주운에서는 월주를 참조합니다. 생시가 없으면 열매의 위치는 표시하고, 시주 간지와 일주–시주 관계는 자료 부족으로 둡니다. [낭월의 월주운](https://nangwol.com/post/3129)

### 세운과 원국의 궁

`analyzePalaceAnnualTransit`은 지정한 해의 세운 천간·지지를 원국의 여덟 궁에 연결하는 preview API입니다. 낭월은 용신·길흉의 세운에 입춘, 심리의 세운에 동지를 적용합니다. 세운·통합·타임라인 API에서는 `annualBasis`로 경계를 선택합니다. 결과의 `annualBasis`와 세운 `calendar`에서 적용 기준과 UTC+09:00 구간을 확인할 수 있습니다. [세운의 범위](https://nangwol.com/post/3142) · [세운 간지 대입법](https://nangwol.com/post/3143)

| `annualBasis` | 세운 `year`의 적용 구간 | 단건 `year` 범위 |
| --- | --- | --- |
| `ipchun` (기본값) | 해당 해 입춘부터 다음 해 입춘 직전까지 | 1900~2100 |
| `winter-solstice` | 전년도 동지부터 해당 해 동지 직전까지 | 1900~2101 |

통합 조회와 타임라인의 기준 시각은 양력 1900~2100년입니다. 1900년 입춘 전을 기본 기준으로 조회하면 `years.annual: 1899`가 나올 수 있습니다. 이 경우 세운 상세는 통합 결과의 `annual`이나 타임라인의 `frames[].annual`에서 읽습니다.

```js
import {
  analyzePalaceAnnualTransit, PALACE_ANNUAL_TRANSIT_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const result = analyzePalaceAnnualTransit({
  policy: PALACE_ANNUAL_TRANSIT_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  year: 2026,
});
console.log(result.calendar.year, result.palaceLinks.length); // 2026 8
```

- `arrival`은 세운 간지와 실제 일간 기준의 십성입니다. `palaceLinks`는 세운 천간과 원국 천간궁, 세운 지지와 원국 지지궁을 각각 연결합니다. `evidence`에서 대응하는 글자, 오행 관계의 방향, 합·충 등의 신호를 확인합니다. 지지의 접촉은 지장간 각각의 효과로 해석하지 않습니다.
- `groupLinks`는 세운 지지가 들어와 새로 관찰되는 지지 그룹과 참여한 원국 궁을 표시합니다. 그룹에 속한다는 관찰과 실제 합화의 판정은 구분됩니다.
- 생시 미상은 시주 두 궁을 `missing-pillar`로 표시합니다. 잠정 명식과 출생 전 구간에서는 달력 정보만 반환합니다. 출생이 세운 구간 안에 있으면 `observationsFrom`은 UTC+09:00으로 환산한 출생 시각입니다. 생시 미상은 출생 날짜의 00:00을 조회 하한으로 사용합니다.

### 대운과 세운의 궁성 관계 조회

`analyzePalaceDecadeTransit`에는 출생 정보(`birth`, `birthBasis`, `gender`), 양력 `year`, `policy: PALACE_DECADE_TRANSIT_VERSION`, `convention: PALACE_STARS_CONVENTION`을 전달합니다. `band`는 기존 대운 엔진에서 선택한 10년 구간이며, `phases`에 전반 천간과 후반 지지의 궁별 관계가 들어갑니다. `phaseFocus`는 선택한 연도의 구간을 알려주며, 5년 경계에 해당하는 해에는 두 층을 모두 표시합니다. 경계 연도는 근사값입니다. [대운의 5년 구분](https://nangwol.com/post/3137) · [간지별 대입](https://nangwol.com/post/3138)

`analyzePalaceCombinedTransit`은 같은 기준 시각의 `annual`, `decade`, `interactions`를 반환합니다. `years.annual`은 선택한 `annualBasis`의 세운 연도이며 `years.decade`는 대운 구간에 사용한 양력 연도입니다. `interactions`의 오행 방향 표기는 대운을 왼쪽, 세운을 오른쪽에 둔 순서입니다. 대운과 세운의 실제 작용이나 비중은 계산하지 않습니다. [대운과 세운의 관계](https://nangwol.com/post/3139)

```js
import {
  analyzePalaceCombinedTransit, PALACE_COMBINED_TRANSIT_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const result = analyzePalaceCombinedTransit({
  policy: PALACE_COMBINED_TRANSIT_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  gender: '남',
  target: { y: 2026, m: 1, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
});
console.log(result.years); // { annual: 2025, decade: 2026 }
```

`gender`를 생략하면 `decadeStatus`는 `not-requested`입니다. 대운을 계산할 자료가 없으면 `decadeStatus`와 `decade.reason`에 사유를 반환하며, 이용 가능한 세운은 그대로 제공됩니다. 출생 날짜 이전의 기준 시각에는 개인 관찰을 반환하지 않습니다.
`annualBasis: 'winter-solstice'`를 추가하면 같은 예제의 2026년 1월 15일에 `years.annual: 2026`을 반환합니다. 생시가 있으면 같은 날이라도 출생 시각 전에는 `before-birth`를 반환합니다. 생시 미상은 출생 날짜를 비교합니다.

### 여러 시점의 궁성 타임라인 조회

`analyzePalaceTransitTimeline`은 출생 정보 하나로 1~120개 기준 시점을 조회합니다. `targets`에 UTC+09:00 기준 시점을 중복 없이 시간순으로 전달합니다. `frames`는 입력과 같은 순서로 각 시점의 `analyzePalaceCombinedTransit` 결과를 담습니다.

```js
import {
  analyzePalaceTransitTimeline, PALACE_TRANSIT_TIMELINE_VERSION, PALACE_STARS_CONVENTION,
} from 'saju-kit/service';

const timeline = analyzePalaceTransitTimeline({
  policy: PALACE_TRANSIT_TIMELINE_VERSION,
  convention: PALACE_STARS_CONVENTION,
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  gender: '남',
  includePalaceChanges: true,
  targets: [
    { y: 2026, m: 1, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
    { y: 2026, m: 2, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
  ],
});
console.log(timeline.transitions[0].annualYearChanged); // true
console.log(timeline.transitions[0].palaceChanges.annual.changes);
```

`transitions`는 인접한 두 시점의 차이를 표시합니다. 시점 하나를 조회하면 빈 배열을 반환합니다.

| 필드 | 의미 |
| --- | --- |
| `annualYearChanged` | 선택한 `annualBasis`의 세운 연도가 달라졌는지 여부 |
| `decadeStatusChanged` | 대운 관찰 상태가 달라졌는지 여부 |
| `decadeBandChanged` | 선택된 대운 구간이 달라졌는지 여부 |
| `decadePhaseChanged` | 전반 천간·후반 지지의 표시 층이 달라졌는지 여부 |

두 시점 중 하나라도 대운을 관찰할 수 없으면 구간·표시 층 비교는 `null`입니다. 변화는 요청한 두 시점의 비교이며, 그 사이의 정확한 전환 시점은 제공하지 않습니다. 개수나 정책이 잘못되면 `palace-transit-timeline-input`, 시점이 역순이거나 중복되면 `palace-transit-timeline-order` 오류가 발생합니다.

`includePalaceChanges: true`를 전달하면 각 전환에 `palaceChanges.annual`과 `palaceChanges.decade`가 추가됩니다. 각각의 `changes`에는 궁 ID(`palaceId`), 천간·지지 구분(`layer`), 이전·이후 간지와 오행 관계, 추가된 신호(`addedSignals`)와 사라진 신호(`removedSignals`)가 들어갑니다. 합 후보처럼 참여 글자가 달라지는 신호는 이전 신호의 제거와 새 신호의 추가로 표시합니다. 대운 전반·후반 표시만 달라지는 경우에는 `decadePhaseChanged`에서 확인할 수 있습니다.

비교 상태는 자료가 모두 있으면 `compared`, 생시 미상 등으로 일부 궁을 비교할 수 없으면 `partial`, 한쪽 시점에 해당 운의 관찰이 없으면 `unavailable`입니다. 비교할 수 없는 궁의 신호 차이는 `null`입니다. `beforeStatus`와 `afterStatus`는 각 시점의 관찰 상태를 보여줍니다. 옵션을 생략하거나 `false`로 지정하면 기본 응답 형식을 사용합니다.

`palaceChanges`의 비교 범위는 운의 글자 하나와 원국 궁의 글자 하나 사이의 관계입니다. 방합·삼합 등 지지 그룹은 각 시점의 `annual.groupLinks`와 `decade.phases[].groupLinks`에서 읽고, 추가·제거가 필요하면 제품에서 두 시점의 그룹을 비교합니다.

### 궁 설명에 사용할 근거 조회

제품이나 LLM에 궁 하나의 설명 근거를 전달할 때 `analyzeNatalPalaceEvidence`와 `selectPalaceTransitEvidence`를 사용합니다. `palaceId`에는 `day-branch`처럼 기둥과 천간·지지 위치를 지정합니다.

```js
import {
  analyzeNatalPalaceEvidence, analyzePalaceTransitTimeline, selectPalaceTransitEvidence,
  PALACE_EVIDENCE_VERSION, PALACE_STARS_CONVENTION, PALACE_TRANSIT_TIMELINE_VERSION,
} from 'saju-kit/service';

const chart = {
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  convention: PALACE_STARS_CONVENTION,
};
const options = { palaceId: 'day-branch', policy: PALACE_EVIDENCE_VERSION };
const natal = analyzeNatalPalaceEvidence({ ...chart, ...options, kinshipConvention: 'classical-male-chart' });
const timeline = analyzePalaceTransitTimeline({
  ...chart,
  policy: PALACE_TRANSIT_TIMELINE_VERSION,
  annualBasis: 'winter-solstice',
  targets: [
    { y: 2025, m: 12, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
    { y: 2026, m: 1, d: 15, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
  ],
});
const change = selectPalaceTransitEvidence(timeline, { ...options, transitionIndex: 0 });
console.log(natal.schoolPalace.starName, change.annual.contactStatus);
```

- 원국의 `schoolPalace`는 낭월 관례의 고정 궁 이름과 실제 글자의 십성을 담습니다. `kinship`의 `positionRoles`는 기둥 단위로 배속된 역할이며, `matchingOccupantIds`는 선택한 천간궁 또는 지지궁에 실제로 있는 후보 ID입니다. 육친 관례를 생략하면 `kinship.status`가 `convention-required`입니다.
- 변화 조회의 `transitionIndex`는 0부터 시작하는 인접 시점의 순번입니다. `annual`과 `decade`에 해당 궁의 관계 차이와 참여 지지 그룹의 추가·제거가 담깁니다. 대운을 조회하려면 타임라인 생성 시 `gender`를 전달합니다.
- 설명에는 조회 기준, 상태, `limitations`를 함께 사용합니다. `unchanged`는 비교한 관계가 유지됐다는 뜻이고, `unavailable`은 비교 자료가 부족하다는 뜻입니다. 그룹 변화는 관찰된 참여 조합의 차이입니다.

## 학파별 관찰 API

`analyzeResourceConditionalJudgment`와 `selectClassicalStrategyEvidence`의 `resourceWealthSourceAudit`에서 인수격 재극인 주장의 문헌 등급과 판본 상태를 조회합니다. 재극인 작용의 `sourceObservations`에는 해당 재성의 투간 관찰, 비충 실질근 관찰 및 참조 ID, 통근 깊이의 유보 상태가 담깁니다. 평주에서 인성의 뿌리로 풀이한 근거와 해당 인성의 통근 관찰은 `sourceObservations.resourceRootContext`로 조회합니다. 비충 실질근 관찰의 `null`은 관찰 범위가 불완전하거나 해당 성분에 천간 통근 검토가 적용되지 않는 경우입니다. 식상 경로의 `outputCombinationSourceObservation`은 배정된 인성과 식상의 직접 천간합 참조를 반환합니다. 직접 접촉이 관찰되지 않으면 `null`입니다. `resourceOutputCombinationSourceAudit`에서 고전 명조의 판본별 작용 대상과 출처를 조회할 수 있습니다. 두 판본의 천간은 해당 고전 명조의 기록이며, 조회한 명조의 차단 대상을 확정하지 않습니다. [인수격 원전 대조](classical-judgment-quality-audit-v1.md#r1-01-인수격의-재성-조절과-파격)

`resourceOutputSourceAudit`는 식상 설기와 부담의 두 원전 조건을 기존 분기의 `objective`와 연결합니다. 인수격 후보의 `outputPathActorIds`는 해당 시나리오의 설기 경로에 들어간 천간 식상 ID를 원국과 활성 운으로 반환합니다. 각 목록은 실제 식상 작용을 확정하지 않으며, 빈 목록은 그 범위의 경로에 해당 성분이 없음을 뜻합니다. [식상 설기 원전 대조](classical-judgment-quality-audit-v1.md#r1-03-인수격의-식상-설기와-부담)

후보의 `wealthOutputReviews`는 천간 재극인 작용과 같은 인성을 공유하는 식상 경로를 연결합니다. 식상이 같은 재성을 생하고 인성이 그 식상을 극하는 방향과 유보 조건을 조회합니다. `foodPreservation`에는 식신 경로에서 같은 재성과 직접 합하는 인성의 접촉 및 그 인성이 재극인 대상과 동일한지 여부가 담깁니다. 실제 식상생재와 식신 보존은 유보합니다. [식상생재·합재존식 원전 대조](classical-judgment-quality-audit-v1.md#r1-08-인수격의-식상생재와-합재존식)

`resourceKillingSourceAudit`는 인수격의 칠살생인과 식상 조절에 관한 원전·주석 근거를 제공합니다. 후보의 `killingSupplyReviews`는 기존 칠살생인 경로 ID, 같은 칠살·인성·일간의 생극 방향, 같은 인성 성분을 공유하는 식상 경로 ID, 조건을 반환합니다. `dayPremise`가 `not-specified`이면 해당 문헌 조건을 특정 강약 가설로 제한하지 않습니다. 실제 생조, 압박, 제어, 설기 및 성패는 유보합니다. [칠살생인 원전 대조](classical-judgment-quality-audit-v1.md#r1-04-인수격의-칠살생인과-식상-조절)

`killingSupplyReviews[].wealthInterference`에서 천간 칠살생인과 같은 인성을 공유하는 재극인 작용, 재성이 같은 칠살을 생하는 방향, 동일 위협에 배정된 겁재제재 구응을 조회합니다. `peerRescues`에는 기존 근거 상태와 해당 겁재·칠살의 직접 천간합 참조가 포함됩니다. 빈 목록은 해당 경로의 관찰 범위에서 연결된 겁재제재 구응이 없음을 뜻합니다. 실제 구응 및 살인 보존은 유보합니다. [겁재제재 원전 대조](classical-judgment-quality-audit-v1.md#r1-07-겁재제재와-살인-보존)

후보의 `wealthTransitReviews`에서는 활성 운의 재성 천간과 같은 인성을 대상으로 하는 원국 정관생인·칠살생인 경로를 조회합니다. 재성의 생·극 방향, 운 계층, 원국 경로의 근거 상태, 문헌별 조건이 담깁니다. 정관과 칠살 문맥이 모두 관찰되면 함께 반환하며 `actualFavorability`는 유보 상태입니다. [재성 운 원전 대조](classical-judgment-quality-audit-v1.md#r1-10-인수격-취운에서-재성-운의-두-문맥)

후보의 `outputTransitReviews`는 활성 운의 천간 식상과 원국 정관생인 경로를 같은 인성 성분 기준으로 연결합니다. 원국 식상 경로가 있으면 해당 경로와 문헌 이문을 함께 조회할 수 있습니다. 출생 시간 미상에서 원국 천간 식상 경로가 관찰되지 않으면 `natalOutputObserved`는 `null`이며, 실제 운의 길흉도 유보합니다. [식상 운 원전 대조](classical-judgment-quality-audit-v1.md#r1-11-인수격-정관-문맥의-식상-운)

`transitClauseReviews`는 인수격 후보에서 같은 인성에 묶인 원국 식상·칠살·재성·관살 조건, 해당 운 천간, 원전 참조와 유보 조건을 반환합니다. `arrivalGroups`의 각 묶음에는 같은 시나리오에서 해당 조건을 충족한 천간이 들어갑니다. 원전의 보완·경계 방향은 `reading`, 출처 등급과 판본 상태는 `resourceTransitSourceAudit`에서 조회합니다. `actualFavorability`는 유보 상태입니다. [인수격 취운 원전 대조](classical-judgment-quality-audit-v1.md#r1-12-인수격-취운의-식상칠살재성관살-병행)

`resourceOfficerSourceAudit`는 정관의 독립적 역할과 청순 이문, 식상 제어의 출처를 반환합니다. `officerUseReviews`는 인수격 후보의 기존 정관생인 경로와 같은 시나리오의 칠살 천간 ID를 제공합니다. `outputProtection`에는 같은 정관과 식상, 경로에 배정된 인성 사이의 극 방향이 담깁니다. 빈 목록은 관찰 범위의 천간에 해당 성분이 없음을 뜻합니다. 정관의 청순과 식상 제어 효력은 유보합니다. [정관 원전 대조](classical-judgment-quality-audit-v1.md#r1-05-인수격에서-정관의-역할과-식상-제어)

`officerUseReviews[].killingRegulation`은 같은 시나리오에 투간한 칠살별로 천간합의 상대 ID와 접촉 ID, 식상에서 칠살과 정관으로 향하는 극 방향을 반환합니다. 칠살이 관찰 범위에 없으면 빈 목록입니다. `actualKillingRestriction`과 `actualOfficerPreserved`는 유보 상태인 `null`입니다. [관살 합·제어 원전 대조](classical-judgment-quality-audit-v1.md#r1-06-인수격의-관살-동시-투간과-합제어)

`analyzeClassicalStrategyJudgment`와 `selectClassicalStrategyEvidence`는 `foodFormationSourceAudit`로 식신격 문헌 근거를 제공합니다. 식신격 후보의 `foodFormation`에서 식신생재와 재성 통근, 편인에 대한 정확한 재성 구응, 같은 재성과 투간 칠살의 생 관계, 기존 살인·제살 경로를 조회합니다. 재성 통근의 관찰과 실제 구응·성패·취용은 구분합니다. [식신격 원전 대조](classical-judgment-quality-audit-v1.md#r2-01-식신생재탈식구응과-칠살-대안)

식신생재 경로의 `exposedKilling`에서 원국 재성·식신·칠살의 위치와 같은 칠살을 상대하는 상관의 직접 천간합을 확인할 수 있습니다. `foodFormation.seasonalResource`에는 여름 목일간 인성의 조후 검토와 같은 인성·식신에 해당하는 탈식 참조가 들어갑니다. 배치·합·조후의 실제 효과는 유보합니다. [식신격 배치와 예외 원전 대조](classical-judgment-quality-audit-v1.md#r2-02-식신격의-배치합살존재조후-예외)

`foodFormation.transitClauseReviews`는 같은 식신에 묶인 원국 식신생재·살인·제살·탈식·재성 구응·여름 목일간 문맥과, 같은 시나리오에서 해당 조건을 충족한 운 천간을 반환합니다. `reading`은 원전의 보완·경계 방향이며, 판본에 따라 방향이 갈리는 살인 문맥의 관살 운은 `variant-unresolved`입니다. 같은 운 천간에 여러 문맥의 상반된 방향이 함께 반환될 수 있습니다. 출처 등급과 이문은 `foodFormationSourceAudit`에서 조회하며 `actualFavorability`는 유보 상태입니다. [식신격 취운 원전 대조](classical-judgment-quality-audit-v1.md#r2-03-식신격-취운의-문맥별-운-천간)

편관격 후보의 `killingFormation`에서는 식신제살 경로의 투간 재성·인성과 원국 선후, 살인 경로의 같은 월지 통근, 재성이 칠살을 돕는 경계와 약한 칠살을 돕는 보완, 인성이 식상을 제약하는 위협과 재성의 구응, 관살 동시 투간을 조회합니다. 출처 등급과 판본 차이는 `killingFormationSourceAudit`에 있습니다. 실제 성격·구응·취청은 유보합니다. [편관격 원전 대조](classical-judgment-quality-audit-v1.md#r3-01-식신제살살인재성-취용과-관살-혼잡)

`killingFormation.transitClauseReviews`는 같은 칠살에 묶인 원국 식신제살·살인·재성의 거인존식·재자약살·관살 동시 투간 문맥과, 같은 시나리오에서 조건을 충족한 운 천간을 반환합니다. 영인본에 財가 빠진 재성 운 조건과 서락오가 의심한 `傷官為美`는 `killingFormationSourceAudit`의 판본·주석 근거와 유보 조건으로 표시합니다. `actualFavorability`는 유보 상태입니다. [편관격 취운 원전 대조](classical-judgment-quality-audit-v1.md#r3-02-편관격-취운의-문맥별-운-천간)

상관격 후보의 `hurtingFormation`에서는 상관생재와 재성·상관의 같은 월지 통근, 상관패인과 정인·편인 동시 투간, 원국 재성·인성 쌍의 사이 천간, 칠살이 생하는 인성과 재성 유무, 상관견관 경로의 금수 계절과 보좌 성분, 관살 동시 투간을 조회합니다. 출처 등급과 판본 차이는 `hurtingFormationSourceAudit`에 있습니다. 실제 성격과 취청은 유보합니다. [상관격 원전 대조](classical-judgment-quality-audit-v1.md#r4-01-상관생재상관패인재인-병용관살)

`hurtingFormation.transitClauseReviews`는 같은 상관에 묶인 원국 상관생재·패인·재인 병용·용살인·대살·용관 문맥과 같은 시나리오의 운 천간을 반환합니다. `reading`은 `support`, `caution`, 원문이 무해하다고 한 `not-adverse` 중 하나입니다. 판본 구두와 글자 차이는 `hurtingFormationSourceAudit`의 B 근거와 유보 조건으로 표시하며 `actualFavorability`는 유보 상태입니다. [상관격 취운 원전 대조](classical-judgment-quality-audit-v1.md#r4-02-상관격-취운의-문맥별-운-천간)

양인격 후보의 `bladeFormation`에서는 관살 제인 경로와 관살의 투간·통근, 투간 겁재와 칠살의 합, 식상이 관살을 상하게 하는 위협과 인성 보호, 관살 병투와 정관의 합, 무일간 오월의 화인 문맥, 재성과 식상의 관찰을 조회합니다. 출처와 판본 차이는 `bladeFormationSourceAudit`에 있습니다. [양인격 원전 대조](classical-judgment-quality-audit-v1.md#r5-01-관살-제인양인합살인호재성-취용)

`bladeFormation.transitClauseReviews`는 양인용관·용살·관살 병출·용재 문맥과 같은 시나리오의 운 천간을 반환합니다. 별본의 `身旺亦刑`과 살중 문맥의 인성 구두 차이는 `bladeFormationSourceAudit`의 B 근거와 유보 조건으로 표시하며 `actualFavorability`는 유보 상태입니다. [양인격 취운 원전 대조](classical-judgment-quality-audit-v1.md#r5-02-양인격-취운의-문맥별-운-천간)

아래 preview API는 `saju-kit/service`에서 가져옵니다. 함수마다 명시한 정책과 관례를 전달하며, 출처와 관찰 범위는 각 계약에서 확인할 수 있습니다.

| 기능 | 조회할 수 있는 근거 | 계약 |
| --- | --- | --- |
| 궁성 지식 | `projectPalaceStarKnowledge`로 기존 종합 명식의 궁과 십성을 실제 천간·지장간의 위치에 연결 | [궁성·십성 지식](palace-star-knowledge-v1.md) |
| 체용 전환 (다중 천간) | `analyzeBodyUseTransition`으로 천간별 체의 월령·통근, 상대 역할, 조건부 용 후보 및 보호·통관의 공통 관계 조회 | [체용 전환 계약](stem-reading-evidence-v1.md#체용-전환-body-use-transition-v1) |
| 체용론 | `projectBodyUse`로 『적천수』의 체용 맥락, `projectBodyUseReview`로 후보별 보호·제어 경로, `analyzeBodyUseTimeline`으로 지정 시점의 운 관계 조회 | [체용 맥락](body-use-v1.md) · [조건부 검토](body-use-review-v1.md) · [타임라인](body-use-timeline-v1.md) |
| 관점 통합 | `projectIntegratedPerspectives`로 궁성·체용의 근거를 같은 천간·지장간 위치에 연결하고, `selectIntegratedActorEvidence`로 해당 글자의 근거 조회 | [통합 관점](integrated-perspectives-v1.md) |
| 맹파 | `analyzeMangpaiFoundation`의 주객·체용 구분, `analyzeMangpaiWork`의 작용 후보, `analyzeMangpaiGrounding`의 허실·녹·입묘 근거, `analyzeMangpaiControl`의 제어 후보, `analyzeMangpaiTimeline`의 시점별 비교 | [기초](mangpai-foundation-v1.md) · [작용](mangpai-work-v1.md) · [허실](mangpai-grounding-v1.md) · [제어](mangpai-control-v1.md) · [타임라인](mangpai-timeline-v1.md) |
| 상법 | `analyzeImageryKnowledge`와 `analyzePillarImagery`로 간지·납음 상징을 원국에 연결합니다. `analyzeImageryRelations`와 `analyzeImageryRelationsV2`는 같은 기둥과 일주 중심의 관계를, `analyzeImageryComposition`과 `analyzeImagerySynthesis`는 여러 관계의 관찰 근거를 제공합니다. `selectImageryEvidence`로 관심 관계를 좁힐 수 있습니다. | [간지 상징](imagery-knowledge-v1.md) · [납음](imagery-pillar-v1.md) · [공개 타입](../types/service.d.ts) |
| 허자 | `analyzeVirtualBranches`의 공록·공귀, `analyzeVirtualGroups`의 공협·반합, `analyzeVirtualConcealed`의 암합·요합, `analyzeVirtualClash`의 비천록마·도충록 후보, `analyzeVirtualTimeline`의 시점별 운 유입과 관계 변화 조회 | [허자 관찰](virtual-branches-v1.md) |
| 허자 종합 근거 | `analyzeVirtualSynthesis`와 `projectVirtualSynthesis`는 지지별 후보, 문헌 출처, 생시 확인 대기와 반복 조건 미충족, 실제 지장간 성분을 묶습니다. 요청한 시점의 운 접촉도 포함할 수 있으며, `selectVirtualTarget`으로 해당 지지의 근거를 조회합니다. | [허자 종합 근거](virtual-branches-v1.md#v45-6-synthesis) |

| 동정·복합 운 | `analyzeDynamicContacts`로 원국 관계에 대한 운의 접촉을, `analyzeDynamicJoint`로 최소 운 조합을, `analyzeDynamicPillarPairs`로 간지 반복·천극지충 등 복합 관계를 조회합니다. `analyzeDynamicPalace`는 궁성 및 출처별 육친의 관측 근거를 연결하고, `analyzeDynamicTiming`은 연속 관측 표본과 최소 운 조합의 변화를 추출합니다. `analyzeDynamicSynthesis`와 `selectDynamicEvidence`는 시점·궁·십성·육친별 근거를 조회합니다. | [동정 관찰](dynamic-contact-v1.md) |

| 전역 유통 | `analyzeFlowOrientation`으로 기존 생화 경로의 위치 방향, 일간 역할, 오행 포괄 여부 및 실제 성분 연결 근거를, `analyzeFlowBottleneck`으로 동일 성분 사이의 대체 경로·병목·단절 근거를, `analyzeFlowConflict`로 생화 경로에 대한 실제 성분별 극 접촉과 공통 노출을, `analyzeFlowRecovery`로 통관·보호 후보의 대응 범위를, `analyzeFlowTransit`으로 운 유입에 따른 신규 경로와 최소 운 조합을 조회합니다. `analyzeFlowSynthesis` 및 `selectFlowEvidence`는 원국·운 근거를 구분하여 선택 조회합니다. | [전역 유통 관찰](flow-orientation-v1.md) |

체용론의 `day-month`에서 `details.monthUseSources`는 월령 후보별 원주 범주, 주석에서 넓힌 범위, 편관을 관 범주에 포함한 구현 관례를 표시합니다. `analyzeBodyUseTimeline`은 출생 시각 전의 조회에 `temporal-before-birth`를 반환합니다. 생시 미상은 출생일 00:00을 하한으로 사용합니다. [월령 후보의 출처](body-use-v1.md) · [체용 시간축 계약](body-use-timeline-v1.md)

| 학파 간 성분 식별 | `analyzeCrossSchoolIdentity`와 `bindCrossSchoolActor`로 실제 천간·지장간, 물리 지지, 위치 및 그래프 노드를 구분하고 원본 성분을 연결하며, `analyzeCrossSchoolAction`으로 맹파·체용·유통의 공통 작용 근거를, `analyzeCrossSchoolSymbolic`으로 상법·허자·궁성의 상징 근거를 조회합니다. `analyzeCrossSchoolReview` 및 `reviewCrossSchoolSelection`은 공유 근거와 역할 차이, 명시 선택의 조건부 충돌을 구분하며, `analyzeCrossSchoolTimeline`은 운 시점별 공통 근거를 조회합니다. `analyzeCrossSchoolSynthesis` 및 `selectCrossSchoolEvidence`는 원국·운 원본 근거의 선택 조회를 제공합니다. | [학파 간 근거 계약](cross-school-evidence-v1.md) |

## 전체 진입점

표에 대표 함수와 해당 경로의 TypeScript 선언을 함께 연결했습니다. 선언에서 전체 함수 목록, 입력 형식, 반환 타입을 확인할 수 있습니다.

| 가져오는 경로 | 용도 및 대표 API | 선언 |
| --- | --- | --- |
| `saju-kit` | 기존 루트 API와 버전별 연구 분석 | [index.d.ts](../types/index.d.ts) |
| `saju-kit/calendar` | `getSaju`, `getDayPillar`, `lunarToSolar`, `solarToLunar`, `solarTermInstant` | [calendar.d.ts](../types/calendar.d.ts) |
| `saju-kit/natal` | `analyzeNatalStructure`, `analyzeNatalRelations`, `analyzeCrossChartRelations`, `analyzeCompatibility` | [natal.d.ts](../types/natal.d.ts) |
| `saju-kit/temporal` | `getWolun`, `getIlun`, `getTemporalPillars`, `analyzeTemporalContext` | [temporal.d.ts](../types/temporal.d.ts) |
| `saju-kit/shinsal` | 독립적인 신살 관찰 · `analyzeShinsal` | [shinsal.d.ts](../types/shinsal.d.ts) |
| `saju-kit/analysis` | 모듈 선택 분석과 시주 불확실성 · `analyzeSaju`, `analyzeHourUncertainty` | [analysis.d.ts](../types/analysis.d.ts) |
| `saju-kit/movement-v6` | V6 대운·세운 이동 신호 · `getDaeun`, `analyzeMovementTimeline` | [movement-v6.d.ts](../types/movement-v6.d.ts) |
| `saju-kit/interpretation` | 조건부 해석 preview · `analyzeInterpretation` | [interpretation.d.ts](../types/interpretation.d.ts) |
| `saju-kit/knowledge` | 구조화된 해석과 지식 탐색 preview · `analyzeKnowledge`, `getTenGodMechanismNavigation` | [knowledge.d.ts](../types/knowledge.d.ts) |
| `saju-kit/education` | 개념 검색·학습 경로와 명식 예시 preview · `getConcept`, `getLearningPath`, `analyzeEducation` | [education.d.ts](../types/education.d.ts) |
| `saju-kit/hour-exploration` | 생시 후보와 설문용 구조 비교 preview · `analyzeHourExploration`, `analyzeHourThemeExploration` | [hour-exploration.d.ts](../types/hour-exploration.d.ts) |
| `saju-kit/service` | 종합 명식, 근거 조회, 두 명식 비교, 설명 세션 preview | [service.d.ts](../types/service.d.ts) |

기능에 필요한 서브패스를 사용하면 가져오는 범위를 줄일 수 있습니다. 기존 호출은 기존 패키지 경로와 정책 버전을 유지하고, 새 프로젝트에서 preview를 사용하면 해당 기능이 포함된 검증 SHA를 고정하세요. [패키지와 성능 기록](library-performance.md)

## 세부 계약과 기존 버전

- **천간별 시기 분석 preview** · `analyzeStemPerspectiveTimeline`은 시각 표본 1~120개에서 기준 천간별 도착 관계와 변화를 조회합니다. `STEM_PERSPECTIVE_TIMELINE_VERSION`을 지정하세요. [천간별 시기 분석 계약](stem-perspective-timeline-v1.md)
- **팔궁 관찰 preview** · `analyzePalaceStars`로 명식에서 계산하거나 `projectPalaceStars`로 기존 종합 결과에서 조회합니다. `PALACE_STARS_VERSION`과 `PALACE_STARS_CONVENTION`을 명시하세요. [팔궁 관찰 계약](palace-stars-v1.md)

- **시간축과 관계** · [시간축 관찰 및 정밀 교운 v2](temporal-context-v1.md) · [신살 관찰](shinsal-v1.md) · [이동수 V6](movement-v6.md)
- **명식 서비스** · [두 명식 비교와 기존 서비스](chart-service-v1.md) · [생시 탐색과 가정 명식](hour-exploration-v1.md) · [지식 탐색](knowledge-navigation-v27.md)
- **해설 근거 확장** · [설명 세션](service-orchestration-v23.md) · [근거 커버리지와 보완](explanation-coverage-v25.md) · [천간별 근거](stem-perspective-evidence-v1.md)
- **버전 고정과 검증** · [기존 소비 앱 계약](consumer-contract.md) · [현재 검증 계획](../PLAN.md) · [연구·설계 문서 목록](README.md)

### 동일 시점 행운 범위 비교 (preview)

`session.compareLayers({frameIndex,candidateId,fromLayers:[],toLayers:['daeun']})` 또는 `fromLayers:['daeun'],toLayers:['daeun','seun']`은 같은 frame의 활성 범위를 비교합니다. 양쪽 공통 경로의 가상 효력은 동일하게 놓고, 범위 전용 경로는 자유 변수로 계산한 3×3 모델 상태 쌍 카운트와 신규/제외 경로, grounding/basis 변화, 구응 열거 및 grounded 연결 변화, 제거 손상 경로를 반환합니다. 실제 성패 전환, 변격 선택, 길흉 및 확률이 아닙니다. 제한 범위는 paired:null 또는 review:null, 계산 예산 초과는 cells:null입니다. 서로 다른 날짜의 transit slot을 동일 발생으로 비교하지 않습니다.
