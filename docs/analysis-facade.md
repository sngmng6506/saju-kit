# Unified analysis facade — S1

`analyzeSaju` is an opt-in synchronous convenience API with fixed policy
`saju-analysis-v1`. Existing root exports, algorithms, errors and policy
defaults remain untouched. This is not a new interpretive model.

```js
import { analyzeSaju } from 'saju-kit';
const result = analyzeSaju({
  birth: { y: 2000, m: 2, d: 9, hh: 12, mm: 0, timezone: 'Asia/Tokyo' },
  birthBasis: 'verified-chart',
  modules: ['natal', 'strength', 'pattern', 'usefulElement'],
});
```

- Omit modules for natal observations only. Explicit modules must be
  unique and nonempty. Unknown names fail with analysis-modules.
- Input birth follows getSaju. Unsupported calendar/clock boundaries
  keep their errors. No inferred hour or day-only fallback. Explicit
  birthBasis is required for interpretation; verified-chart is a caller
  assertion about the supplied birth/chart, not verification of reality.
  Natal-only defaults to provisional-chart and still exposes neutral
  observations. No supplied chart, evidence or authority is used.
- Top-level version, metadata, chart, modules, limitations. Each requested
  module is an envelope {policy,status,result}, ordered by the fixed
  registry. Unrequested modules are absent. Status preserves upstream
  semantics; natal status is observed/partial, not a ruling on certainty.
  No global success status masks an unavailable or invalid child result.
- Natal includes structure, context and relations. Strength V4 and
  synthesis V1 retain their original result payloads. Pattern uses V10
  with **birth-aware** internal context (same as synthesis); standalone
  public V10 remains birth-agnostic. Do not compare the two as if their
  month-command and temporal climate inputs were identical.
- When a supplied birth period makes the clock uncertain, the facade
  carries it through the birth-aware pattern, synthesis and transit
  modules instead of treating its representative time as exact. The
  opt-in temporal-context-v2 receives the same period. The legacy
  temporal-context-v1 path retains its pre-existing exact/unknown-hour
  contract; use V2 for period-aware temporal analysis.
- A request-local provider shares neutral structure and season-specific
  strength observations. If synthesis and pattern are both requested,
  the exact same birth-aware pattern computation is reused. Legacy
  standalone synthesis still returns only its original result. Calendar
  boundary is invoked once by the facade; existing consistency checks
  inside month-command, climate and daeun may recalculate. Transit V4
  remains a separate authority context; no false cache equivalence.
- For transit include gender: '남' or '여', transit: {fromYear,toYear}.
  Uses useful-element-transit-v4 and movement-minute-v6; lunar birth is
  converted to the existing chart's solar date for those policies.
  Existing civil-year decade bands, range restrictions and unavailability
  remain. No exact decade transition or predictive score. Independent
  temporal and shinsal modules are available as described below.
- Raw detailed module payloads can be large. Treat results as read-only;
  no global memoization, hidden evidence injection, new scoring,
  final selection or predictive-validity claim. Performance budgets
  and compact typed schema are separate S2/S5 work.

Native tests check legacy calendar/natal parity, input validation,
partial/provisional scope, shared birth-aware policy parity and lunar
birth transit. Full native and consumer verification remains required
before a new baseline is accepted. Original frozen SHA stays immutable.


See [public TypeScript contract](public-types.md) for literal module inference, dynamic requests and conditional-result narrowing.

## Composition contract (P0-3)

The fixed registry includes all seven modules: natal, strength, pattern,
usefulElement, transit, temporal and shinsal. The temporal module requires
`temporal: {target}` with explicit UTC+09:00 time basis; gender is optional
unless annual transit is also requested. Shinsal retains independent
observations and does not influence other policies.

The engineering regression suite now checks all-module versus isolated
envelopes, reversed request order, equivalent lunar/solar birth inputs,
missing hour and provisional basis, plus input preservation. These are
composition invariants, not evidence of traditional predictive validity.
Native execution of the added cases is pending. No frozen engine SHA,
consumer pin or decision authority is changed.

## Opt-in hour uncertainty analysis (T4-4 candidate)

The existing analysis subpath additionally exposes a separate policy:

```ts
import { getSaju } from 'saju-kit/calendar';
import { analyzeHourUncertainty } from 'saju-kit/analysis';

const saju = getSaju({ y: 1991, m: 7, d: 12 });
const report = analyzeHourUncertainty({
  saju,
  birthBasis: 'verified-chart',
  policy: 'hour-analysis-v1',
  detail: 'summary',
  modules: ['interpretation', 'witness', 'rescueCoverage']
});
```

This is a synchronous, descriptive internal release candidate, not
a new selection policy or a public distribution authorization.
The root export set and existing analyzeSaju behavior are unchanged.

- Required input: existing chart with independently established
  year/month/day pillars and explicit null hour; caller asserts
  verified-chart. It does not infer chart validity from a birth date,
  enumerate civil clock times, cross calendar boundaries, infer hour,
  assign probabilities, or establish actual effects. Use getSaju
  independently and preserve its existing errors.
- Explicit policy is mandatory. detail defaults to summary; detailed
  returns the unchanged full research bundle including proof rows.
  Omit modules for all five; otherwise unique, nonempty IDs from
  sensitivity, interpretation, witness, rescueCoverage, jointCoverage.
  Unknown, duplicate, sparse or empty module selections are rejected.
- Versioned envelope: version, detail, scope, result, selectionAuthority
  false, effective null, limitations. Results retain historical
  inner policy IDs and ordering. Summary is lossy, generated after
  analysis; detailed contains evidence, so there is no redundant
  third API. Treat nested results as read-only.
- TypeScript discriminates the two detail modes; requested-module
  fields are optional because selections can be dynamic. Detailed
  individual proof rows remain unknown and require narrowing.
- SajuError codes: hour-analysis-input, hour-analysis-policy,
  hour-analysis-detail, hour-analysis-modules, hour-analysis-scope.
  Invalid pillar errors retain the natal validator's original codes.
  Internal evidence failures are not silently converted into success.
- The request-local engine evaluates partial plus twelve structural
  hours exactly once per request. Interpretation triggers synthesis;
  other modules do not. No global cache or user-provided proof input.
  No birth object or chart is echoed; detailed structural evidence
  may still reveal pillars and must be handled as sensitive data.
- Internal-only candidate until source rights and release acceptance
  are satisfied. Package private remains true; consumer pins and
  deployments are unchanged. See [source provenance](source-provenance.md)
  and [consumer contract](consumer-contract.md).

Validation and measurements are recorded in [integration research](../research/INTEGRATION.md)
and PLAN. This is implementation parity, not classical or empirical
validation.

- 시간축 모듈은 `temporal.policy:'temporal-context-v2'`를 명시하면
  [교운 시각 기준 관측](temporal-context-v1.md#v2--교운-경계-시각-opt-in)을
  반환한다. 생략 시 v1. 연 단위 `transit` 모듈의 정책은 별도이며
  정밀 교운 방식으로 변경되지 않는다.
