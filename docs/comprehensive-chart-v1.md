# V41-2 — comprehensive single-chart API

`analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION,...options})`
from `saju-kit/service`. Three existing envelopes: unified (natal judgment,
methods, compound, domains, auxiliary and multiple reference perspectives,
optional sampled temporal timeline), cycles (nayin, taiyuan, ming/shen gong,
minor luck, multi-reference void, stars and life stages), classicalPatterns
(55 source-scoped patterns plus literature).

One request-local V12 preparation captures methods and compounds.
The unified structure and reference projections reuse the same natal chart;
cycles and classical projections also reuse it. Derived date calculations
and temporal calculations remain distinct. Prior API contracts unchanged.
No public prepared-state input or global cache.

Options: targets (1–120 chronological samples) for unified timeline;
cycleTarget for an independently explicit gongmang temporal sample; age
(1–120 traditional ordinal) for minor luck; gender (남/여) and
kinshipConvention (classical-male-chart/classical-female-chart) optional;
referencePositions, referenceDetail, classicalFormat and includeNonMatches.
Neither date, gender, age nor convention inferred. Reject ambiguous target.
One convention applies to both unified reference and synthesis.

Module statuses are retained, not voted or merged into a new judgment.
Envelope status is restricted for provisional basis, partial for missing hour
or partial cycles/classical module, otherwise diagnostic (coverage only,
not a verdict on native judgment or temporal completeness).
Provisional neutral chart structure in unified is intentionally retained
exactly as its earlier contract; classical observations and derived links
are restricted. Separate pair, time exploration, movement, education,
source comparison, flow and detailed palace APIs remain independently callable.
No claim of effective formation or personal outcomes. No raw birth object echo.

V41-3 will reduce cross-module duplication and expose topic evidence without
dropping adverse/alternative evidence. Here all original module envelopes are
retained verbatim for parity. Timing is exploratory, not an SLA.

Validation: 24 calendar cases including partial/provisional, lunar and Tokyo,
explicit age and temporal samples; three public-module comparisons per case,
invalid input and no implicit target tests. [CI 47987161645](https://github.com/sngmng6506/saju-kit/actions/runs/47987161645) passed: 24 charts, 72 exact module comparisons, 6 missing-hour cases, 3 provisional cases, 8 temporal frames, 470 classical rows and 129 derived links. Median integrated 106.69 ms vs independent 173.05 ms; median paired ratio 0.62958 (37.04% lower latency in this sample). Targeted/inventory 3/3, architecture/layout 3/3 and TypeScript passed. First CI 47987084909 failed because fixture omitted mandatory timeBasis; fixture corrected without altering temporal policy. V41-1 regression 47986168241 passed. Corrected revision full regression 47987161734 pending at recording.


## 균형 해설 근거 통합

`includeInterpretationContext: true`를 명시하면 `modules.interpretationContext`가 추가된다. 기존 기본 반환 형태 및 각 엔진 판단은 변경하지 않는다. 육친과 체용전환을 포함하려면 기존 각 선택 옵션을 별도로 활성화한다.

- `evidenceAggregation`: 역법·원국·강약·격국·성패구응·억부·조후·통관·병약·용신·관점·체용·육친·십이운성·고전·보조·행운 근거 그룹.
- `references`: 요청 내 실제 원본 JSON Pointer. 동일 경로는 하나의 ID만 가지며 값을 복제하지 않는다. 참조 존재는 결론에 대한 의미적 지지나 독립 확인이 아니다.
- `crossMethodAgreement`: 동일 범위에서 명시된 강약 방향 일치만 표시. `sharedMethodContexts`는 조건부 후보별 공통 오행이며 합의나 용신 확정이 아니다.
- `crossMethodConflict`: 명시된 방향 차이, 후보별 역할 긴장 및 기존 성패 충돌 검토를 분리한다. 단순 상대 십성 차이나 다른 체의 역할을 판단 모순으로 보지 않는다.
- `domainCoverage`: 원국, 격국, 용신, 기질, 학습, 직업, 재물, 사회관계, 연애·결혼, 가족, 행운, 보조 상징의 12개 영역. 직접 주제 근거와 공통·보조 맥락을 분리하며, 동일 후보의 반대·구응 경로를 유지한다. 결과가 없거나 미상인 항목을 길흉으로 해석하지 않는다.
- `interpretationPriority`: 고정된 해설 영역 순서 및 원본 우선순위/선택 게이트 참조. 반환 행 수, 모듈 크기, 신살 수, 새 기능 여부에 따른 가중치를 부여하지 않는다. 원국·격국·용신 조건을 먼저, 보조 상징을 마지막에 다룬다.
- `interpretationGuidance`: 해설 시 모든 영역을 검토하고 의미 있는 근거만 선택한다. 직접 근거 부재는 제한으로 설명하며, 미확정 엔진 결과를 확정적 사건 예측으로 바꾸지 않는다.

이 계층은 LLM용 탐색·해설 계약이지 텍스트 생성기나 별도 판단 엔진이 아니다. 실제 해설 시 각 포인터를 조회해야 하며, 포인터를 조회한 것만으로 실증적 타당성이 확보되지 않는다. 생시 미상과 잠정 명식은 기존 제한을 유지한다.

### Opt-in 정밀 교운 관측

`preciseTemporalTargets: TemporalInstant[]` (1~120개)를 지정하면
`modules.preciseTemporal.frames`에 [시간축 v2](temporal-context-v1.md#v2--교운-경계-시각-opt-in)
관측과 선택된 대운·세운·월운·일운의 합충 근거를 반환한다.
기존 `targets` 또는 `cycleTarget`과 동시 사용은 거절한다.
기존 연 단위 종합 통변과 정밀 관측을 혼합하지 않는다.
동일 요청의 정밀 관측을 그대로 소비하는 `modules.preciseTemporalJudgment.frames`는
선택 교운 구간, `interpretation`의 운별 용신 후보 유입·성패구응 기존 경로
접촉·신규 구조 및 복수 운 결합·특수격 유지/반대·영역별 조건 해설,
`ziping`의 기존 자평진전 행운성격변격 출처 사례와 제한된 조건 검토를 반환한다.
원국의 격국을 대운으로 재선정하거나 용신을 확정하지 않는다.
원국 미확정·생시 미상 또는 대운 부재 시 신규 대운 근거를 생성하지 않는다.
정밀 관측에서 출생 시각 범위(`birth.period`)가 주어지면 대운 경계와
같은 요청에서 공유하는 원국 사령의 시각 특정 근거를 모두 유보한다.
이 모듈은 별도 정밀 통변 근거이며 기존 narration/reading estimates 등
연 단위 해설 모듈을 자동 전환하지 않는다.

### 정밀 행운 통변 문장

`preciseTemporalTargets` 요청은 `modules.preciseTemporalNarration.frames`도 반환한다.
연간 `sections.annual`(대운·세운·원국)과 `sections.shortTerm`(월운·일운 또는
그 층이 필요한 결합)을 분리한다. 문장은 천간 유입·지장간 잠재·기존 경로 접촉·
신규 성패구응 경로·특수격 조건·합충·제한된 자평진전 조건을 각 관측 근거에 연결한다.
같은 규칙/필요 층/신규성의 중복 witness는 묶되 대표 근거와 전체 JSON Pointer를
보존한다. 연결은 관측일 기준이며 원국 또는 운에서 효력이나 실제 사건을 확정하지 않는다.
`includeInterpretationNarration`을 사용하면 기존 원국 통변 패킷에 정밀 프레임
포인터가 추가된다. 기존 `targets` 정책이나 연 단위 해설은 변경하지 않는다.
