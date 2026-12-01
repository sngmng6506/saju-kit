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
  remain. No exact decade transition. Annual useful-element transit is distinct from the neutral temporal module.
- `temporal`: provide `temporal: {target:{y,m,d,hh,mm,timeBasis:'UTC+09:00'}}`. Optional gender enables decade bands; year/month/day layers are neutral observations. See [temporal context](temporal-context-v1.md).
- `shinsal`: independent traditional correspondences with explicit basis and position coverage. See [shinsal observations](shinsal-v1.md). Both modules withhold personal observations on provisional charts; missing hour restricts coverage. No effects or scores.
- Raw detailed module payloads can be large. Treat results as read-only;
  no global memoization, hidden evidence injection, new scoring,
  final selection or predictive-validity claim. Performance budgets
  are separate release checks. S2 public declarations are available; detailed research evidence remains opaque.

Native tests check legacy calendar/natal parity, input validation,
partial/provisional scope, shared birth-aware policy parity and lunar
birth transit. Full native and consumer verification remains required
before a new baseline is accepted. Original frozen SHA stays immutable.


See [public TypeScript contract](public-types.md) for literal module inference, dynamic requests and conditional-result narrowing.

## P0 product-readiness audit (2026-12-01)

Audited main 3c57e8a249410510c52e7702b307fa4721b1be59: 316 files under src, 222 files under test (including fixtures); seven package entry paths (root plus six subpaths). The facade registry is the supported integration baseline, not the union of every historical research export.

| Module | Fixed policy | Consumer-safe interpretation |
| --- | --- | --- |
| natal | natal-observations-v1 | calendar and neutral natal observations; partial hour coverage |
| strength | strength-multiaxis-v4 | conditional ordinary-chart direction; null normal |
| pattern | pattern-outcome-decision-v10 | evidence and conditional routes; release-owned abstention |
| usefulElement | useful-element-synthesis-v1 | separate method hypotheses; no final selection |
| transit | useful-element-transit-v4 | annual/decadal conditional evidence; requires gender and range |
| temporal | temporal-context-v1 | neutral year/month/day and optional decade layers |
| shinsal | shinsal-observations-v1 | traditional lookup with provenance and coverage; no effects |

Found stale S1 docs stating monthly/day transit and shinsal absent despite implemented S3/S4 modules. Updated current facade and public type documentation. Added all-seven composition parity and partial/provisional cross-module checks to existing native test file (no domain-manifest change). New branch-only smoke workflow exercises facade, temporal, shinsal, export declarations, architecture/layout and pack inspection. This is not the full release gate. No runtime source, type declaration, policy or consumer pin changes. H7/H8 research branches not merged. Final H8 corrected replay 47/47 at 51a690e2de20f5c07883333ec77ea7f73e73cb19, run 46653542223/job 142663794209.

Release blockers remain: full native and real consumer receipts for the intended pin, license/provenance clearance, and no validated categorical effect authority. Next use measured smoke results and inspect actual pinned consumer integrations before introducing new public projection or changing types. No claim of passing new smoke CI until logs arrive.

## P0-2 consumer integration audit (2026-12-01)

P0-1 CI 46654545255/job 142667340389: 17/17, 316 source files, 778 edges, seven entry paths, zero missing/violations/cycles/dynamicUnknown; npm pack dry-run 325 files, 384780 compressed bytes. Not a release receipt.

| Consumer snapshot | Actual engine pin | Current usage |
| --- | --- | --- |
| saju-friends c9aaa67f636d190bfca02b914b0ca5ee75547ba1 | 4097b81451b348040421b40895f7152ca7bf9e65 (tarball URL; package and lock agree) | day pillar, Tokyo chart, stem metadata, day compatibility and worker validation; Japanese labels and product score owned by consumer |
| rent-or-buy-kr 878e037abce50c2ca6d21fea6d5086d4a01cfb14 | 8df498cfd18d5ef364a280514ee56fdfc814be51 | calendar and movement V6 via browser kit adapter; no new interpretation modules |

Git blob inventory: all 25 rent vendor files match both recorded manifest and exact pinned upstream tree; no extras. Eight manifest paths differ at audited main (core/calendar, ganji, natal, year-signals, year-timeline; movement-v6/year-signals, year-timeline; root index). Friends pin has 17 src files, eight changed paths and 299 new at main; hash differences are not behavioral regressions. No dependency install or private consumer build performed.

Found stale engine-side rent verifier: copied whole src, changed short vendor token but not the adapter's full pin SHA; bypassed consumer-owned 630-case exact-output audit/closure preparation. Replace with invocation of consumer prepare-saju-update.mjs in the isolated worktree. Require exact parity receipt, full identity and manifest, no extra staged files, Git blob/content equality; install only prepared closure plus pin/adapter, run consumer's vendor check and native tests. Fail closed if old consumer lacks preparation contract. No changes to actual consumer checkouts or pins. Existing receipt scope preserved for compatibility; supplementary parity stage records actual result when run. Synthetic helper tests and engine smoke CI pending. Both consumers are private; no cross-repository CI credentials available here. Real friends npm ci/test/typecheck/build and rent 630-case audit/native tests remain release prerequisites; no automatic promotion or license clearance.
