# saju-kit

[Current architecture](ARCHITECTURE.md) · [Documentation index](docs/README.md) · [Test workflow](test/README.md) · [Current refactoring decision](docs/adr/0013-domain-first-refactor.md)

Dependency-free ESM library for Korean Four Pillars calendar calculations and descriptive traditional signals. Product scoring, localized content, social maps and payment belong to consumers.

## Usage

The opt-in [V27 knowledge navigation preview](docs/knowledge-navigation-v27.md) exposes nine catalog, provenance, graph and natal evidence binding functions via `saju-kit/knowledge`. It does not introduce a new judgment policy.

Service-oriented preview subpaths: `saju-kit/knowledge` (structured interpretation), `saju-kit/education` (chart-local concept examples), `saju-kit/hour-exploration` ([candidate and survey contracts](docs/hour-exploration-v1.md)), and `saju-kit/service` ([shared service projections](docs/chart-service-v1.md), including relationship and deep reading; [V16 integration handoff](docs/service-handoff-v16.md)). These are traditional symbolic descriptions, not empirically validated predictions. V16.3 validation passed; V16.4–6 acceptance is pending. Existing consumer pins remain unchanged.

The experimental [traditional interpretation preview](docs/interpretation-v1.md) is available through the opt-in packaged subpath `saju-kit/interpretation` for downstream LLM explanation. Existing frozen policies and consumer pins remain unchanged.

TypeScript 5+ consumers can use the [public type contract](docs/public-types.md) for calendar, stable observations and the unified facade. Historical research payloads remain opaque.

For the opt-in [unified analysis facade](docs/analysis-facade.md), use `analyzeSaju({birth, birthBasis, modules})` with fixed version `saju-analysis-v1`. It is additive; the frozen descriptive engine and legacy entry points remain unchanged.

```js
import { getDayPillar, getSaju, analyzeCompatibility } from 'saju-kit';
const left = getDayPillar({ y: 2000, m: 2, d: 4 });
const right = getDayPillar({ y: 2001, m: 1, d: 1 });
const result = analyzeCompatibility({ left, right, scope: 'day' });
```

- `getDayPillar`: Gregorian civil date, 1900–2100 inclusive, midnight date convention, no birth-time or solar-term dependency. It is a date-only classification, not a complete natal chart or a ruling about late Zi-hour.
- `getSaju`: existing Korean default unchanged. Explicit `timezone: 'Asia/Tokyo'` supports Gregorian dates 1970–2100 under UTC+9; earlier Japanese historical clock and Japanese lunisolar calendar are unsupported. Returned lunar conversion uses existing Korean calendar data. Unknown time on a solar-term date and 23:00 still reject for full-chart calculation. For Japanese day-only results use getDayPillar.
- `stemInfo`, `branchElement`, `elementRelation`: neutral element correspondences; direction is relative to arguments.
- `stemCombination`, `branchPairRelations`, `analyzeBranchGroups`: traditional correspondences, never confirmed transformation. Three-harmony/seasonal two-member matches are candidates only. Cardinal membership is metadata, not a verdict. 午未 associated element is left unresolved because interpretations differ.
- `analyzeCompatibility`: accepts two existing Korean-keyed pillar objects (stem, branch, text). Day scope only, neutral typed signals, no scores. Localize labels outside the engine. Full natal compatibility and transformation judgments not supported.
- `getDaeun`: pass birth.timezone consistently if using Tokyo; existing age convention remains Korean.

## Distribution

See [source provenance and release readiness](docs/source-provenance.md) for the S0 rights inventory and frozen receipt checks. The source and generated data are not automatically cleared for redistribution.

Install a fixed Git commit after reviewing source and data licensing; npm publication intentionally disabled (`private: true`). The version is an internal API baseline, not a released npm package. No runtime dependencies. `npm test` runs all regression tests without installing runtime dependencies.

Existing design and sources: [DESIGN.md](DESIGN.md), [NATAL_METHOD.md](NATAL_METHOD.md), [MOVE_RULES.md](MOVE_RULES.md). No scientific prediction claims.

## Versioned movement policy

`movementV6` exposes the existing rent-or-buy-kr minute-based daeun, annual/decadal movement signals, v6 scores and timeline highlights without changing the legacy root API. See [movement contract](docs/movement-v6.md).

## Extended natal observations

Opt in to `branchRelationsV2`, `analyzeBranchGroupsV2`, `analyzeNatalRelations`, `analyzeCrossChartRelations` and `analyzeNatalContext`. The [contract](docs/extended-natal.md) distinguishes observed traditional structures from strength, compatibility scoring or event predictions. Existing APIs are unchanged.

## Experimental day-master strength

[Hybrid strength policy proposal](docs/strength-hybrid-v1.md): traditional structural evidence first, quantitative sensitivity as a cross-check, explicit abstention for incomplete or exceptional charts. The opt-in API is implemented as `analyzeDayMasterStrength({saju, policy:'strength-hybrid-v1', birthBasis:'verified-chart'})`. Existing APIs are unchanged; reference-case validation is pending.

Architecture: [ARCHITECTURE.md](ARCHITECTURE.md).

Classical development-case comparison: [strength reference v1](docs/strength-reference-v1.md). Run `node scripts/evaluate-strength-reference.mjs` to reproduce; this is not empirical validation.

Experimental ordinary-strength v2: `analyzeElementStructure({saju})` and `analyzeOrdinaryStrength({saju, policy:'strength-ordinary-v2', birthBasis:'verified-chart'})`. [Contract](docs/strength-ordinary-v2.md). Special-pattern interpretation is out of scope; not production-ready.

Interaction diagnostics: `analyzeInteractionContext({saju})`, `analyzeInteractionSensitivity({saju, policy:'interaction-sensitivity-v1', birthBasis:'verified-chart'})`. See [contract](docs/interaction-sensitivity-v1.md); hypothetical effects only, no baseline policy changes.

New ordinary-strength reference comparison (Xu commentary): [ordinary-reference-v1](docs/ordinary-reference-v1.md). Reproduce with `node scripts/evaluate-ordinary-reference.mjs`; frozen policies unchanged.

Root-quality diagnostics: `lifeStage(stem, branch)` and `analyzeRootDynamics({saju})`. [Contract](docs/root-dynamics-v1.md). Neutral observations only; no strength changes.

Experimental qualitative v3: `analyzeStructuralStrength({saju,policy:'strength-structural-v3',birthBasis:'verified-chart'})`. [Contract and development comparison](docs/strength-structural-v3.md). Not a final strength classifier.

Experimental quantitative v3: `analyzeQuantitativeStrength({saju,policy:'strength-quantitative-v3',birthBasis:'verified-chart'})`. [Model and development comparison](docs/strength-quantitative-v3.md); not a validated replacement.

Experimental multi-axis strength: `analyzeMultiaxisStrength({saju,policy:'strength-multiaxis-v1',birthBasis:'verified-chart'})`. [Model and comparison](docs/strength-multiaxis-v1.md).

New-source strength comparison: [Wei ordinary references v1](docs/ordinary-wei-reference-v1.md), including a counterexample to the multiaxis root-first rule.

[Support network v1](docs/support-network-v1.md): neutral resource and burden interaction observations.

[Multi-axis strength v2](docs/strength-multiaxis-v2.md): experimental pressure and resource-aware decision policy.

[Resource access v1](docs/resource-access-v1.md): experimental local resource exposure diagnostics.

[Route budget v1](docs/route-budget-v1.md): experimental competing-route allocation diagnostics.

[Output capacity v1](docs/output-capacity-v1.md): experimental target-bounded output diagnostics.

[Integrated multiaxis v3](docs/strength-multiaxis-v3.md): experimental explanation policy; no demonstrated classification gain.

[Strength decision ablation](docs/strength-ablation.md): frozen development comparison.

## Experimental useful-element reviews

```js
import { getSaju, analyzeUsefulElementReview } from 'saju-kit';
const saju = getSaju({ y: 2026, m: 2, d: 9, hh: 12, mm: 0 });
const review = analyzeUsefulElementReview({
  saju, birthBasis: 'verified-chart', policy: 'useful-element-review-v1'
});
```

The opt-in review preserves separate balance, climate, mediation and disease/remedy hypotheses; no final 用神/喜忌, special-pattern or event judgment. The climate source table covers only 11 of 120 stem-month cells; unsupported cells remain unresolved. Partial/provisional inputs have restricted evidence. See [method contracts and evaluation](docs/useful-element-review.md), [balance candidates](docs/balance-useful-element.md), [balance priority diagnostics](docs/balance-priority.md), and [balance route review](docs/balance-route-review.md). New research APIs do not change any movement or existing strength policy.

### Expanded source and temporal review

`analyzeClimateUsefulElementV2({saju,birthBasis:'verified-chart',policy:'climate-useful-element-v2'})` adds a source-specific 38/120-cell table while preserving v1. `analyzeUsefulElementAuthority({saju,birthBasis:'verified-chart',policy:'useful-element-authority-v1'})` reports withheld selection and conditional anchor relations, not final 喜忌.

```js
import { getSaju, analyzeUsefulElementTransit } from 'saju-kit';
const birth = { y: 2000, m: 2, d: 9, hh: 12, mm: 0 };
const saju = getSaju(birth);
const result = analyzeUsefulElementTransit({
  saju, birth, gender: '남', birthBasis: 'verified-chart',
  policy: 'useful-element-transit-v1',
  daeunPolicy: 'movement-minute-v6',
  fromYear: 2026, toYear: 2035
});
```

This is annual/decadal conditional evidence with existing civil-year daeun bands and Ipchun annual labels, not exact transition instants or a luck score. No automatic favorable/unfavorable selection. See [expanded source and transit contract](docs/useful-element-expansion.md).

### Climate v3 and conditional temporal review

Use `analyzeClimateUsefulElementV3({saju,birthBasis:'verified-chart',birth,policy:'climate-useful-element-v3'})` for 63/120 source cells, explicit unresolved alternatives, and verified solstice/equinox predicates where named in the text. Optional exact birth is needed only for the temporal predicate. `analyzeUsefulElementAuthorityV2({saju,birthBasis:'verified-chart',birth,policy:'useful-element-authority-v2'})` retains conditional alternatives outside unconditional anchors. `analyzeUsefulElementTransitV2` adds exact/other-polarity arrivals for those conditional requirements to the previous explicit daeun/seun policy. No final 용신/희신/기신 or auspiciousness score. [Contract and actual executed checks](docs/climate-v3-authority-transit.md).


## Finalization scope

The first descriptive release freezes the existing ordinary-chart
conditional strength baseline at `strength-multiaxis-v4` (also used by
balance candidates). `strength-decision-v1` remains an equivalent
opt-in separated-evidence API. Strong/weak is a hypothesis; null is a
normal unresolved/unavailable result. Pattern V10 and useful-element
synthesis remain conditional and do not authorize final selection.
Special formations are outside scope; no predictive accuracy claim.

See [active finalization gates](PLAN.md) and the
[F1 evidence record](docs/strength-separated-decision.md).
## Frozen descriptive baseline (2026-11-29)

Engine pin: [`bbc6d4fae918e2717c19a384465c39d7be555957`](https://github.com/sngmng6506/saju-kit/commit/bbc6d4fae918e2717c19a384465c39d7be555957).
Internal package version remains 0.1.0; the exact commit, not a moving
branch or package version, identifies the baseline. The user reported
that final regression and consumer verification passed; the final raw
summary and successful consumer SHA receipts were not supplied here.
No independent rerun is claimed.

Recommended explicit opt-in APIs for the frozen ordinary-chart scope:

```js
import {
  getSaju, analyzeMultiaxisStrengthV4,
  analyzePatternOutcomeV10, analyzeUsefulElementSynthesis
} from 'saju-kit';
const birth = { y: 2000, m: 2, d: 9, hh: 12, mm: 0 };
const saju = getSaju(birth);
const args = { saju, birthBasis: 'verified-chart' };
const strength = analyzeMultiaxisStrengthV4({
  ...args, policy: 'strength-multiaxis-v4'
});
const pattern = analyzePatternOutcomeV10({
  ...args, policy: 'pattern-outcome-decision-v10'
});
const synthesis = analyzeUsefulElementSynthesis({
  ...args, birth, policy: 'useful-element-synthesis-v1'
});
// pattern.decisionReview.conditionalInterpretation
// synthesis.selectionReview.conditionalInterpretation
```

Use verified-chart only for independently confirmed chart inputs.
Unknown time and unavailable evidence retain their restricted scope.
Strength is conditional on ordinary formation; pattern and synthesis
expose hypotheses, not validated selection. No forced categorical
성패, 용신, 희신, 기신, special-pattern judgment or empirical forecast.

All legacy policies remain available by explicit version. Core engine
development is frozen; only reproducible defects or security fixes
justify a new separately validated baseline. Consumer migration is an
explicit integration/deployment task, not an automatic main update.
See [consumer acceptance and pinning](docs/consumer-contract.md).



## Temporal observations (S3)

See [temporal context v1](docs/temporal-context-v1.md) for `getWolun`, `getIlun`, `getTemporalPillars` and the opt-in `temporal` module. Legacy annual transit and movement policies remain separate.


## Shinsal observations (S4)

See [shinsal v1](docs/shinsal-v1.md) for independent traditional correspondence observations and explicit source conventions. No effect on existing interpretive or movement policies.


## Narrow imports (S5)

Use `saju-kit/calendar`, `saju-kit/natal`, `saju-kit/shinsal`, `saju-kit/temporal`, `saju-kit/movement-v6` or `saju-kit/analysis` for the corresponding API. Root imports remain supported. See [package and performance contract](docs/library-performance.md).

## Frozen V21–V23 service previews (2026-12-07)

Validated runtime pin: [e794d4516aa8beb498782cc330aad5ded65433e0](https://github.com/sngmng6506/saju-kit/commit/e794d4516aa8beb498782cc330aad5ded65433e0). Scoped [CI receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47758773008): 2109 cumulative tests passed, 54 focused tests (overlap), installed package/type and architecture checks, 100 direct/reused equality checks and 1807 reference checks. No full npm test or independent semantic/empirical validation. Existing frozen baseline and consumer pins remain unchanged.

For new explicitly opted-in service integration, import from `saju-kit/service`:

```js
import {createExplanationSession, EXPLANATION_SESSION_VERSION} from 'saju-kit/service';
const session = createExplanationSession({
  birth: {y:2000,m:2,d:9,hh:12,mm:0},
  birthBasis:'verified-chart', // independently confirmed chart only
  policy:EXPLANATION_SESSION_VERSION,
  language:'ko'
});
try {
  const turn = session.ask('재물과 직업');
  // If ready, use turn.contract as grounded model context alongside the
  // question. With explicit consent and appropriate data handling, call
  // the model in the application; validate with the original turn object.
  // Structural validation is NOT semantic review.
  if(turn.status==='ready') session.finish(turn.turn);
} finally { session.dispose(); }
```

Use `analyzeInterpretationSynthesisService` for the complete packet, `analyzeFocusedExplanation` for a one-shot topic projection, or `prepareInterpretation` for reuse without model orchestration. See [V22 explanation evaluation](docs/explanation-quality-v22.md) and [V23 service contract](docs/service-orchestration-v23.md). Fixed chart/target, session-local derived personal data, no automatic model calls, no implied predictive validity. Release and consumer migration remain separate gates.

## Frozen V25 explanation coverage and repair preview (2026-12-07)

Validated runtime pin: [2bb1a1c7ca47f2a55e8b9f49b876e3836ae8dd19](https://github.com/sngmng6506/saju-kit/commit/2bb1a1c7ca47f2a55e8b9f49b876e3836ae8dd19). [Final CI receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47763976131): 2122 cumulative and 67 focused tests passed (overlap), 150 panel assertions, installed package/types and architecture checks. Use `buildExplanationCoverage`, `reviewExplanationCoverage`, and `planExplanationRepair` from `saju-kit/service` with the original V23 same-turn contract. At most one caller-accounted repair; no automatic model call or semantic certification. See [V25 contract and performance receipt](docs/explanation-coverage-v25.md) and [application-side example](research/semantic-interpretation/v25-service-example.mjs) (not packaged). No full npm test, independent semantic/empirical validation or consumer migration. Engine and preview frozen within validated scope; product integration is the next task.

### Compound explanation preview (V29)

```js
import { analyzeCompoundExplanation, COMPOUND_EXPLANATION_VERSION } from 'saju-kit/service';
const { packet, compound } = analyzeCompoundExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart', policy: COMPOUND_EXPLANATION_VERSION
});
// packet is the unchanged synthesis result. Compound diagnostics are natal-only.
for (const c of compound.candidates) {
  for (const p of c.allocation.observed?.frontier ?? []) {
    const support = c.routeDictionary[p.support];
    const rescues = p.rescues.map(i => c.routeDictionary[i]);
    const obligations = Object.fromEntries(Object.entries(p.obligations)
      .map(([k, indices]) => [k, indices.map(i => c.obligationDictionary[i])]));
    // These are observed conditional structures, not confirmed outcomes.
  }
}
```

Only selected ordinary candidates receive compound diagnostics; other statuses abstain. Single and pair dependencies describe observed witness loss, not confirmed necessity. Allocation frontiers are bounded native review samples, not selected optimal plans. See [V29 research and verification](docs/compound-inference-v29.md).

### Domain explanation preview (V30)

```js
import { analyzeDomainExplanation, DOMAIN_EXPLANATION_VERSION } from 'saju-kit/service';
const { packet, compound, domainContext } = analyzeDomainExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart', policy: DOMAIN_EXPLANATION_VERSION
});
for (const c of domainContext.candidates) {
  const native = compound.candidates.find(x => x.candidateId === c.candidateId);
  const wealth = c.domains.wealth;
  if (!wealth) continue;
  const routes = c.routes.filter(r => wealth.routeIds.includes(r.routeId));
  const dependencies = wealth.dependencies.map(i => native.dependencies[i]);
  const plans = wealth.observedPlans.map(i => native.allocation.observed.frontier[i]);
  // Keep complete plans even when they span several domains.
}
```

The new domain context is an opt-in natal, selected-ordinary-candidate view. Domain associations are editorial topics, not validated life predictions. Native route state, conditions, source and threat are retained. Legacy domain outputs are unchanged. See [V30 research](docs/domain-interpretation-v30.md).

### Temporal explanation preview (V31)

```js
import { analyzeTemporalExplanation, TEMPORAL_EXPLANATION_VERSION } from 'saju-kit/service';
const result = analyzeTemporalExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart', gender: '남',
  target: { y: 2026, m: 6, d: 1, hh: 12, mm: 0, timeBasis: 'UTC+09:00' },
  policy: TEMPORAL_EXPLANATION_VERSION
});
```

The V30 packet, compound and domainContext remain intact. The added temporalContext
indexes existing, single-layer and joint-layer evidence by editorial domain.
Dependency and alternative links reference the same candidate and row indices;
they do not establish actual loss, replacement, efficacy or predictions.
Non-diagnostic charts return empty temporal context. Target required.
Preview validation pending; existing consumer pins unchanged.

### Sampled temporal explanation timeline (V32)

```js
import { analyzeTemporalExplanationTimeline, TEMPORAL_EXPLANATION_TIMELINE_VERSION } from 'saju-kit/service';
const timeline = analyzeTemporalExplanationTimeline({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart', gender: '남',
  targets: [1, 2, 6].map(m => ({y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'})),
  policy: TEMPORAL_EXPLANATION_TIMELINE_VERSION
});
const f = timeline.frames[0];
const packet = {...timeline.shared.packet, ...f.packet};
const compound = f.compound ?? timeline.shared.compound;
const domainContext = f.domainContext ?? timeline.shared.domainContext;
```

One to 120 strictly increasing target instants. Equal packet fields are
hoisted without assuming that auxiliary context is natal-only. Each frame's
temporalContext retains native evidence; feature rowIndex refers to that frame.
Transitions index appeared/disappeared/retained/modified observations, domains,
exact layer sets and rescue edges. Modified is a subset of retained.
No continuous persistence, exact event time, efficacy or compute reduction is
claimed. Preview validation pending.

### Multi-perspective natal explanation (V33)

```js
import { analyzeMultiPerspectiveExplanation, MULTI_PERSPECTIVE_EXPLANATION_VERSION } from 'saju-kit/service';
const result = analyzeMultiPerspectiveExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  referencePositions: ['year', 'month', 'day', 'hour'],
  policy: MULTI_PERSPECTIVE_EXPLANATION_VERSION
});
```

The V30 packet, compound and domainContext are unchanged. Reference observations,
routeContext and functionalContext join exact occurrence IDs, retain native
route state, and distinguish direct anchor involvement from contextual roles.
Non-day ten gods are relative analogues, not rebased classical judgment.
Shared roots do not establish independent supply. Natal-only; target rejected.
Preview validation pending; existing consumer pins unchanged.

### Perspective synthesis explanation (V34)

```js
import {
  analyzePerspectiveSynthesisExplanation,
  PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,
  expandPerspectiveSynthesis
} from 'saju-kit/service';
const result = analyzePerspectiveSynthesisExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  policy: PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION
});
const pairwise = expandPerspectiveSynthesis(result.synthesis);
```

Additive natal-only preview preserving V33 fields. The compact synthesis stores
one participant observation per view, pair indices, shared roots, native role
tensions and linked recovery evidence. The decoder accepts trusted compact
output from this API, including JSON round trips. Relative label changes are
not competing judgments. No effective interference or rescue is inferred.
No consumer migration or empirical validity claim.

### Unified explanation (V35)

```js
import { analyzeUnifiedExplanation, restoreUnifiedTemporal, UNIFIED_EXPLANATION_VERSION } from 'saju-kit/service';
const result = analyzeUnifiedExplanation({
  birth: { y: 1990, m: 5, d: 15, hh: 12, mm: 0 },
  birthBasis: 'verified-chart',
  gender: '남',
  targets: [1, 6, 12].map(m => ({y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'})),
  policy: UNIFIED_EXPLANATION_VERSION
});
const timeline = restoreUnifiedTemporal(result);
```

Omit targets for natal-only output. The chart contains native structure,
natal preserves the V34 envelope, and optional temporal contains V32 data
with identical shared fields referenced to natal by natalReferences.
The trusted-output restoration helper reconstructs the V32 envelope.
This is an evidence integration preview, not a prompt or new judgment.
Validation pending; no consumer migration or empirical claim.

### Unified evidence references (V35-2)

```js
import { createUnifiedEvidenceIndex, resolveUnifiedEvidence } from 'saju-kit/service';
const index = createUnifiedEvidenceIndex(result);
const value = resolveUnifiedEvidence(result, index, index.references[0].id);
```

Use the original trusted result and index from the same request; IDs are local,
not persistent identifiers or cross-chart citations. References describe
judgment, structural, conditional, symbolic, temporal and limitation evidence.
Restricted charts expose only pillars and limitations through the index.
Temporal references carry frame or transition scope; out-of-scope frames
provide status but no diagnostic evidence. The index is not a complete leaf
enumeration or a semantic truth checker.

### Topic-scoped unified evidence (V35-3)

```js
import { selectUnifiedTopicEvidence, UNIFIED_TOPIC_VERSION } from 'saju-kit/service';
const evidence = selectUnifiedTopicEvidence(result, {
  policy: UNIFIED_TOPIC_VERSION,
  topic: 'wealth',
  frameIndices: [0]
});
```

Select an explicit topic and optional sampled frame indices. Domain seeds retain
whole candidate contexts (including adverse routes, conditions, recovery links,
and compound alternatives) rather than favorable-only evidence. Native judgment
and limitations remain. Topic associations are editorial; omitted evidence is
not absence. Returned values retain request-local unified evidence IDs.
No prompt or semantic validation; preview audit pending.

### Whole-chart flow explanation (V37-5 preview)

`analyzeFlowExplanation({birth,birthBasis,policy:FLOW_EXPLANATION_VERSION})` from `saju-kit/service` combines unchanged natal unified evidence with day-participating structural flow representatives, pressure/remedy context, exact actor overlap with native candidate routes, native useful/assistant context, and palace links. Actor overlap is not proof of a shared functional witness; element matches are not selected useful actors. Restricted natal packets expose no flow. Natal only; no effective qi or new judgment.

### Palace and kinship explanation (V38-5 preview)

`analyzePalaceExplanation({birth,birthBasis,policy:PALACE_EXPLANATION_VERSION,kinshipConvention,targets})` from `saju-kit/service` returns the unchanged unified envelope plus palace, directed native witness, source-specific kinship and sampled temporal contexts. `targets` is optional (1–120), and explicit kinship convention is required only for source symbols. `convention` is accepted as an alias; contradictory conventions are rejected. The native preparation is request-local and reused. Restricted packets expose no palace/kinship functional claims. Temporal functional context covers ordinary routes only; symbolic references are not actual family or event predictions.

### Source-specific explanation (V39 preview)

`analyzeSourceExplanation({birth,birthBasis,policy:SOURCE_EXPLANATION_VERSION})` from `saju-kit/service` provides natal source-specific structural and conditional evidence, including five classical source contexts, exact actor and action comparisons and seasonal supply masks. It reuses request-local native preparation and observation projections. It is not five independently validated schools or a source winner. Unknown-hour/provisional charts are restricted. Transit targets are not accepted.

### Additional symbolic cycles (V40 preview)

`analyzeNayinTaiyuan`, `analyzeMinggongShengong`, `analyzeMinorLuck` from `saju-kit/service` use explicit version constants and birth basis. Minor luck requires an explicit age ordinal (1–120), optionally traditional gender convention (`남`/`여`); no automatic year boundary. The two source conventions are retained independently. Symbolic correspondences do not alter native judgments.

### Multi-reference xun void (V40-4 preview)

`lookupXunVoid(pillar)` and `analyzeMultiGongmang({birth,birthBasis,policy:MULTI_GONGMANG_VERSION,target?,gender?})` from `saju-kit/service` preserve the canonical day rule and separate year, month and hour structural views, directed and mutual contacts and optional sampled transit contacts. Missing evidence is null; no void cancellation or role removal. See [contract and validation](docs/multi-gongmang-v1.md).

### Integrated symbolic auxiliary cycles (V40-5 preview)

`analyzeAuxiliaryCycles({birth,birthBasis,policy:AUXILIARY_CYCLES_VERSION,age?,gender?,target?})` from `saju-kit/service` shares natal calendar calculation across six observation modules. Native envelopes and source variants remain intact; request-local links connect existing natal observations and derived pillars. Omitted age does not request minor luck. Target enables sampled gongmang transit only. See [contract](docs/auxiliary-cycles-v1.md); no native judgment rerun or combined score.

### Source-scoped named patterns (V40-6 preview)

`listNamedPatterns()`, `getNamedPattern(id)` and `analyzeNamedPatterns({birth,birthBasis,policy:NAMED_PATTERNS_VERSION})` from `saju-kit/service` expose classical and modern symbolic motifs with source-specific surface screening, exact witnesses and unresolved qualitative conditions. See [contract](docs/named-patterns-v1.md). Structural match is not formation confirmation.

### Seasonal stem combinations (V40-7 preview)

`analyzeSeasonalStemPatterns({birth,birthBasis,policy:SEASONAL_STEM_PATTERNS_VERSION})`, `listSeasonalStemPatterns()` and `getSeasonalStemPattern(id)` from `saju-kit/service` provide 14 source-scoped day/month/stem screens across ten day stems. Attested phrases remain separate from editorial labels; explicit absence conditions preserve unknown hours. See [contract](docs/seasonal-stem-patterns-v1.md).

### Whole-chart named structures (V40-8 preview)

`analyzeWholeChartPatterns({birth,birthBasis,policy:WHOLE_CHART_PATTERNS_VERSION})`, `listWholeChartPatterns()` and `getWholeChartPattern(id)` from `saju-kit/service` expose 14 source-scoped whole-chart patterns, with conservative missing-hour coverage, shared structural evidence links and existing Mingli formation review reuse. See [contract](docs/whole-chart-patterns-v1.md).

### Functional named patterns (V40-9 preview)

`analyzeFunctionalPatterns({birth,birthBasis,policy:FUNCTIONAL_PATTERNS_VERSION})`, `listFunctionalPatterns()` and `getFunctionalPattern(id)` expose 14 ten-god motifs with distinct occurrence coexistence and exact candidate-scoped native route references. No new judgment or confirmed formation. See [contract](docs/functional-patterns-v1.md).

### Named pattern literature (V40-10 preview)

`listPatternLiterature()`, `getPatternLiterature(id)` and `PATTERN_LITERATURE_VERSION` from `saju-kit/service` provide source-scoped reviews of all 55 current named patterns, separating original catalog metadata, attested names, modern and editorial labels, selective excerpts, Korean glosses, historical evaluation and unresolved source conditions. See [contract](docs/pattern-literature-v1.md).

### Integrated classical patterns (V40-11 preview)

`analyzeClassicalPatterns({birth,birthBasis,policy:CLASSICAL_PATTERNS_VERSION})` from `saju-kit/service` returns all four named-pattern screens and their literature context, using shared request-local natal preparation. Default compact output is losslessly expandable via `expandClassicalPatterns(result)`; `format:'full'` exposes exact original analysis rows. See [contract](docs/classical-patterns-v1.md).

### Comprehensive single-chart analysis (V41-2 preview)

`analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION})` from `saju-kit/service` composes unified explanation, auxiliary cycles and classical patterns with shared natal preparation. Optional `targets`, `cycleTarget` and `age` are explicit. See [contract](docs/comprehensive-chart-v1.md).

### Comprehensive topic evidence (V41-3 preview)

`selectComprehensiveTopicEvidence(result,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'classical'})` selects one of 14 evidence topics from a comprehensive chart, retaining native counterevidence, local references and exact shared-value storage. `resolveComprehensiveTopicEvidence(packet,id)` resolves a local reference. See [contract](docs/comprehensive-topic-v1.md).

### V41 consumer guide

See [release contract and consumer guide](docs/v41-release-contract.md) for the comprehensive analysis and topic workflow, explicit input constraints, isolated package verification and remaining consumer release gates.

### Extended stem perspectives (V41-4A preview)

`analyzeStemPerspectives` or `projectStemPerspectives` from `saju-kit/service` expose each visible stem's relative structure, support/pressure paths and 14 relative role analogues. The latter accepts an existing comprehensive result. No new classical formation judgment. See [contract](docs/stem-perspectives-v1.md).

### Stem-specific explanation evidence (V41-4B preview)

`selectStemPerspectiveEvidence(comprehensiveResult,{policy:STEM_PERSPECTIVE_EVIDENCE_VERSION,referencePositions:['month']})` summarizes anchor structure and motif witness groups; optional `canonicalTopic` attaches existing topic evidence separately. Use `summarizeStemPerspectives` for an already projected stem result. See [contract](docs/stem-perspective-evidence-v1.md).

### Stem-specific sampled temporal analysis (V41-4C preview)

`analyzeStemPerspectiveTimeline({birth,birthBasis,policy:STEM_PERSPECTIVE_TIMELINE_VERSION,targets,referencePositions:['month']})` exposes relative motif arrivals and layer dependencies, with a preserved natal graph and explicit sampled transitions. See [contract](docs/stem-perspective-timeline-v1.md).

### Eight-palace star convention (V42-1 preview)

`analyzePalaceStars` and `projectPalaceStars` expose the explicitly selected Nangwol eight-palace convention, separating fixed palace names, canonical ten gods and the Geng-based subject correspondence. See [contract](docs/palace-stars-v1.md).
