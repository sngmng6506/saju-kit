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
