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
