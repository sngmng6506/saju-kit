# 천간 해설 근거의 계층화 v1

`analyzeStemReadingEvidence` (service entrypoint, preview)는 다중 천간 및 궁성의 해설용 투영이다. 핵심 격국·성패구응·세력 계산과 기존 연구 API를 변경하지 않는다.

| 계층 | 기본 | 내용 |
| --- | --- | --- |
| primaryEvidence | 제공 | 표면 천간의 상대 십성 및 생극, 천간합, 지지 자체의 접촉, 팔궁의 위치·명칭 |
| structuralEvidence | 제공 | 원국 통근·월령·지지 그룹, 선택 운의 지지 그룹 |
| conditionalEvidence | 명시 옵션 | 표면 천간으로만 구성한 정확한 복합 구조 참여 튜플. 작용 및 성격은 미확정 |
| latentEvidence | 명시 옵션 | 지장간별 상대 십성 및 궁성 점유 정보. 독립 작용이나 성격을 뜻하지 않음 |

기본 운 범위는 대운·세운이다. 월운·일운은 transitLayers로 명시한다. 운 결측은 missingLayers, 생시 미상은 partial, 잠정 명식은 restricted로 구분한다. 지장간은 통근 근거로 계속 보존한다. 운 지장간의 독립 작용은 기본 패킷에서 제외하며, 실제 작용이 없다는 뜻이 아니다. 같은 물리적 근거의 중복을 별도 확인이나 세력으로 계산하지 않는다.

```js
import {analyzeStemReadingEvidence, STEM_READING_EVIDENCE_VERSION} from 'saju-kit/service';
const evidence = analyzeStemReadingEvidence({
  policy: STEM_READING_EVIDENCE_VERSION,
  birth: {y:1990,m:8,d:15,hh:10,mm:0,calendar:'solar'},
  birthBasis:'verified-chart',gender:'남',
  targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],
  transitLayers:['daeun','seun'],
  includeConditional:false,includeLatent:false
});
```

LLM 소비자는 기본 패킷을 먼저 사용한다. 조건부/잠재 정보를 요청해도 직접 근거로 승격하지 않는다. 반환 guidance는 해설 정책이며 실제 LLM 준수율은 별도 검증 대상이다. 기존 `analyzeStemPerspectives`, `analyzeStemPerspectiveTimeline`, `analyzePalaceStars`의 전체 데이터는 연구 및 정밀 검토에 그대로 사용한다. 격국 성패와 실제 용신 판단은 기존 별도 API의 근거를 사용한다. 이번 API는 자동 길흉·사건·성격 판정이나 기존 LLM 서비스의 자동 교체를 제공하지 않는다.

## 해설 세션 연결

`createIntegratedExplanation(input).selectStemReading(options)` 은 기존 고정 출생/시점 세션에서 별도 명시 선택을 제공한다. 일반 `ask` / `select` 계약은 그대로 유지한다. 천간 모드에서는 기존 전체 core 및 편집 지식 보충을 보내지 않는다. 동일 세션의 새 질문은 기존 턴을 무효화하며 검증 및 1회 보완 절차를 재사용한다. 직접 구조·시간축 주장에 조건부/잠재 참조를 섞으면 구조 검증에서 거부한다. 이것은 문장 의미의 참·거짓이나 실제 작용력 검증이 아니다.

행운 투간의 통근 후보는 선택된 운과 원국 지지에서 정확 천간 및 동오행을 구분하여 structuralEvidence.arrivalRootContext에 제공한다. 충 노출은 접촉 관측이며 실제 통근 상실/세력은 미확정이다.

## 격국·성패구응과 선택 용신 목적의 해설 연결

`createFormationExplanationSession(input).prepareReading(query)`는 후보·운 범위·가정·목적을 기존 방식대로 명시한 후 새 `projectFormationReadingEvidence` 정책으로 투영한다. 기본 상세 경로 한도는 0이며 성립 공식, 모든 경로 ID, 필수 조건, 반대 관측, 정확 구응 대응은 제거하지 않는다. 숨은 격국 앵커와 경로 참여 성분은 구조적 문맥으로 유지하고, 비참여 미투간 인벤토리만 선택적으로 제공한다. 월령 지장간은 독립적인 작용 주체로 승격하지 않는다.

`primaryEvidence`에는 기존 조건부 모델과 후보·범위, `structuralEvidence`에는 성분 및 관측 술어, `conditionalEvidence`에는 전체 경로·선택 용신 목적(억부/조후 등)·공급 가설, `latentEvidence`에는 선택적 비참여 인벤토리를 제공한다. 각 경로의 visible-only / hidden-or-nonvisible-dependent / unresolved 표기는 성분 근거의 성격이지 효력 판정이 아니다. 원본 필수 참조 ID와 타입 계약을 유지하며 새 경로를 정확히 검증한다. 새 해설 모드는 자유 문장 검증 대신 기존 엔진 소유 typed statement 선택·검증·한국어 렌더링을 재사용한다. `prepare`는 변경하지 않는다. 용신 목적의 실제 충분성 또는 체용의 실제 효력 판단은 추가하지 않는다.

## 체용·물상·궁성·유통·동정의 공통 해설

`projectCrossSchoolReadingEvidence(result, {policy: CROSS_SCHOOL_READING_EVIDENCE_VERSION})`는 기존 `analyzeCrossSchoolSynthesis` 결과를 사용하는 명시적 해설 투영이다. 기본 모듈은 체용, 유통, 물상, 궁성, 동정이다. 맹파·허자 원본 모듈은 변경하지 않으나 이 투영에서는 제외한다. 원본 종합 계산 비용이 줄어드는 것은 아니다.

표면 천간·물리적 지지와 관계를 기본 제공한다. 정확한 발생 위치와 방향, 관계 유형이 같은 원국 생극은 한 관계 ID로 묶고 출처를 보존한다. 관계의 개수나 출처의 수는 독립 확인이나 세력 점수가 아니다. 다른 위치의 동오행, 반대 방향, 지지와 지장간, 다른 시점의 운을 동일시하지 않는다. 물상의 어휘 및 궁위는 구조/상징 문맥이며, 체용 시나리오는 명시 가정과 표면 역할 및 미제공 역할 수를 별도로 보존한다. 실제 효력, 성격, 합화, 사건은 미확정이다.

행운 프레임에서는 기존 공통 접촉·관계 ID를 사용한다. 유통·체용 경로가 표면 관계에 정확히 연결되는 경우에만 기본 조건부 기록에 포함한다. 원국 관계와 행운 관계의 참조 범위를 구분한다. 미투간 또는 연결 미확정 기록은 includeLatent 요청 시 조회할 수 있다. 누락은 부정 근거가 아니다. 기존 개별 연구·정밀 API와 격국/용신 해설 API는 그대로 유지한다. 자유 문장 LLM 계약과의 자동 통합은 이 단계에서 제공하지 않는다.

## 단일 종합 LLM 해설 세션

`createUnifiedReadingSession({policy: UNIFIED_READING_SESSION_VERSION, analysis, includeBodyUse})`는 하나의 고정 출생/시점 집합을 사용한다. `listCandidates({frameIndex})`로 후보를 조회하고 명시적으로 선택하여 `prepare({frameIndex,candidateId,activeLayers,includeLatent:false})`를 호출한다. 선택 후보를 선호로 승격하지 않는다. 격국 성패 모델·구응·선택 용신 목적 및 필수 typed statement 참조는 원래 계약 그대로 유지한다. 다른 천간의 상대 해석·체용·유통·물상은 보완 근거이다.

선택된 활성 운만 보완 분석한다. 원국 한정(activeLayers:[])은 시간축 보완 계산을 하지 않는다. 제한 명식은 격국 제한 계약만 제공한다. 결측 운은 명시하고 다른 운으로 대체하지 않는다. 원국/행운의 표면 발생 위치, 방향, 관계 유형을 기준으로 공통 관측 OBS ID를 생성한다. 모듈 출처는 투표가 아니다. 방향을 확인할 수 없는 접촉은 별도 보존한다. 격국의 경로 ID는 관측 ID와 동일시하지 않는다. 궁위는 천간 패킷의 대표 정의를 사용한다.

LLM 응답은 `{formation: <기존 typed statement 응답>, supplementalClaims: [{kind,text,evidenceIds:['S1']}], limitationsAcknowledged:true}` 구조이다. S 참조는 관측/구조/조건부/상징/제한의 동일 분류에서만 인용할 수 있으며 잠재 인벤토리는 별도 참조를 부여하지 않는다. 기본 격국 필수 사실을 생략하거나 수정하면 검증 실패한다. 보완 문장의 의미 검증은 제공하지 않는다. `renderFormationKo`에는 전체 응답의 formation 부분을 전달한다.

원본 학파 통합 엔진은 내부적으로 맹파/허자도 계산하나 새 해설 출력에서 제외하며 맹파 목적 선택도 거부한다. 기존 원본 엔진은 수정하지 않았다. 동일 표면 관계의 정확한 중복만 제거하며 모든 의미론적 중복을 제거하는 것은 아니다.

## 정량 감사 (V1)

```sh
node research/semantic-interpretation/unified-reading-audit.mjs --deep=12
```

120개 결정적 합성 출생 표본의 역법 결과를 사용해 원국/행운 상대 관계 목록의 기존·신규 동등 범위, 통근 보존, 잠재 옵션 전후 불변성을 검사한다. 23시 경계는 기존 정책상 제외한다. 별도의 종합 표본은 후보를 명시하고 기존 격국 brief 및 typed statement 계약과 신규 packet을 비교한다. 필수 사실 계약은 전체 일치가 요구되며, 하나라도 생략한 응답은 거부되어야 한다. 공통 관측 ID 중복 및 참조 폐쇄를 검사한다. 오류는 누락하지 않고 표본 번호와 함께 기록하며 실패 종료 코드를 반환한다. `--deep=0`은 상대 관계 감사만 실행한다.

비교하는 바이트는 UTF-8 JSON 크기다. 원국/행운 성분·관계 목록의 동등 필드 비교와 전체 원본 연구 패킷 대비 해설 패킷 전송량 비교를 구분한다. 후자는 서로 동일한 정보량의 압축률이 아니다. 관측 출처 수는 독립 근거 수나 실제 강도를 뜻하지 않는다. 모델 토큰·문장 의미 정확도·실제 명리 예측 성능은 이 감사의 측정 대상이 아니다.

### 정량 감사 보정 및 실행 범위 (2026-12-15)

초기 심층 표본 `floor(j * 120 / 12)`는 10의 배수만 선택하여 생시 미상 표본에 편향되었다. 실제 역법의 시주 완전성을 기준으로 층화하도록 수정하였다. 120개 중 완전 106, 불완전 14이며 기본 심층 12개는 완전 11, 불완전 1이다. 23시 경계 및 역사적 시각 오프셋 정책은 변경하지 않았다. 완전 명식 표본을 계획했는데 성패 모델이 있는 검증 사례가 하나도 없으면 감사는 실패 종료한다.

현재 실행 확인 범위: 커밋된 역법·다중 기준 행렬과 신규 내부 `referenceViews` 함수의 실제 코드만 분리하여 120개 표본에서 실행했다. 원국 행렬의 자기 참조를 제외한 동일 필드(actors, views) 비교 결과는 다음과 같다.

| 측정 | 기존 | 신규 |
| --- | ---: | ---: |
| 직접 상대 관계 | 6392 | 1356 |
| 미투간 대상 관계 | 5036 | 0 |
| 동일 필드 UTF-8 JSON bytes 합계 | 1060322 | 262218 |

투간 상대 관계 1356/1356 보존 및 값 불일치 0, 잠재 관계를 합치면 기존 관계와 일치 120/120, 일간만 선택한 범위 일치 120/120이다. JSON 절감률은 75.27%이다. 이 결과는 원국 상대 관계 투영에 한정되며 전체 서비스·통근·행운·격국·LLM 토큰 절감의 실행 결과가 아니다. 전체 의존성 및 CI 실행은 미확인이다.

## 체용 전환 (body-use-transition-v1)

`analyzeBodyUseTransition({policy: BODY_USE_TRANSITION_VERSION, birth, birthBasis, gender, targets, referencePositions, transitLayers})`은 기존 다중 천간 근거를 체용의 상대 관점으로 구성한다. 기존 API 및 일간 중심 강약·격국·용신 판단은 변경하지 않는다. 입력의 허용 키는 위와 같으며 대상·시각·생시 제한은 stem-reading 정책을 그대로 따른다. `includeLatent` 및 `includeConditional`은 허용하지 않는다. 미투간 성분은 통근 문맥만 사용한다.

- 각 투간 천간을 체로 설정한다. 월간은 월령 자체가 아니며 년간/시간을 새로운 일간으로 판정하지 않는다. 원국 체의 상대 십성, 월령 본기·계절과의 생극, 통근 후보, 충 노출을 별도로 표시한다.
- `natal.relations`에는 물리적 천간 쌍별 공통 ID와 생극 방향, 합 및 지지 관계를 보존한다. 행운 프레임은 선택 운의 추가 쌍만 제공한다. 동일 쌍을 참조하는 서로 다른 체의 역할은 독립 증거가 아니다.
- `roles`는 원국, `arrivalRoles`는 도래 천간 역할이다. 생조(support), 비겁(peer), 발설(output), 재의 제어(wealth), 받는 극(pressure)을 구분한다. 역할은 길흉이나 실제 효력이 아니다.
- `useScenarios`는 체의 생조 필요 가정과 감당 능력·목적 가정 아래의 조건부 후보이며, 모든 필요 조건 및 가정의 충족 여부는 null이다. 비겁의 보강/경쟁과 관살의 규율/손상을 구분하여 검토한다. 실제 용의 선정 또는 용신 확정이 아니다.
- `pressureReviews`는 체를 극하는 성분에 대해 투간 성분의 제어(보호) 또는 생→생(통관) 구조를 정확한 쌍 ID로 참조한다. 행운은 원국과 선택 행운을 합한 관측이며 필요 운층을 명시한다. 경로 수로 효과를 판단하지 않는다. 통근은 각 체의 같은 오행/동일 천간 위치를 보여 주며 운의 충은 충 노출일 뿐 뿌리 소멸이 아니다.
- 생시 미상은 해당 시주 관점을 unavailable로, 운 누락은 missingLayers로 보존한다. 원국 미확정은 제한 결과만 반환한다.

문헌 및 판본 정책: 기존 [적천수 체용 맥락](body-use-v1.md)의 체·용 구분과 [조건부 검토](body-use-review-v1.md)를 참고한 **편집상 상대적 응용**이다. 년간/월간/시간 재기준화, 두 가지 용 가정 및 투간 보호·통관 표기는 고전의 직접 규칙으로 승격하지 않는다(독립 문헌 근거 등급 부여 없음, 판본 대조 미완료). 정량 점수·새 신강신약 판정·격국 재설정·사건 예측은 추가하지 않는다.

### 체별 세력·작용 충분성 검토

공개 `analyzeBodyUseTransition`에 `forceReview`를 추가한다. 원국은 고정 엔진 `analyzeStemForceEvidence`, `observeRelativeForce`의 실제 투간 발생 ID와 방향성 edge를 연결한다. 원국의 월령·근접 생조·통근·합충·거리 등 native screen 및 반대 근거를 그대로 유지한다. 각 체/용 후보의 비교는 기존 Boolean 관측 부분순서이며 점수·강약 순위가 아니다. 지장간 관련 graph node ID는 통근 및 구조 근거이며 독립 투간 후보가 아니다.

행운은 원국 월령 고정, 원국+선택 운의 실제 통근 위치·충 노출·합 접촉을 다시 관측하고 통근 4축, 계절/월령 2축, 통근하고 합 접촉이 없는 투간 공급원 2축을 별도 비교한다. 이는 기존 기존 작용 충분성 API의 비재귀 공급 및 상대 관측 원칙을 따른 편집상 적용이다. 원국 native locality screen과 동일 정책이 아니며 원국/행운의 비교 순위를 직접 빼거나 합치지 않는다. 공급원이 공유하는 뿌리는 독립 예산이 아니다.

보호·통관은 위협 edge와 실제 구응 후보 edge의 screen을 분리한다. 용의 후보가 체의 발설/재 제어 역할이면 체의 감당 조건을 별도로 요구한다. 모든 효과/충분성/성패 및 용 선택 값은 null이며 관찰된 경로만으로 조건을 충족시키지 않는다. 이 단계의 문헌 등급과 판본 상태는 앞 절과 동일하다. 일간 전용 확정식과 격국별 충분성 조건을 다른 기준에 이식하지 않는다.
