# T4 integration audit — research boundary and request reuse

Baseline: 8189468064c989bc7a3c5acd266a868a0e302165. This is an
architecture/inventory audit, not a validation of traditional claims
or a release authorization. Preserve existing public and pinned
consumer contracts. Do not publish the private package.

## Inventory and dependency scope

Remote recursive tree, not truncated:

| Domain | Files | Non-test MJS | Test MJS | JSON data | Raw bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Semantic interpretation | 67 | 25 | 42 | 0 | 264262 |
| Special formation | 39 | 18 | 16 | 5 | 247813 |
| Total | 106 | 43 | 58 | 5 | 512075 |

Non-test MJS includes CLI audit and benchmark scripts, not just
library modules. Compared against archive c7cd18e: 58 commits,
only PLAN and research files changed. Static relative import audit
of all 43 non-test MJS files: 37 distinct research-to-research
file pairs, 56 research-to-src pairs, 9 research-to-scripts pairs;
zero unresolved relative imports and zero research cycles.
39 local non-test files had matching 12-hex blob prefixes against
the remote tree; the four remaining files were read remotely and
their relative imports included explicitly. This is a static
literal-import audit, not general dynamic-import/data-reference
analysis or a complete native test run.

Local unchanged production archive: no literal src-to-research
imports observed. npm pack --dry-run --json --ignore-scripts:
326 entries, 386186 compressed bytes, 1422927 unpacked bytes,
zero research entries. No package installation or publication.
The public exports and files allowlist remain unchanged.

## Ownership and integration disposition

| Research family | Existing owner / reuse | Disposition |
| --- | --- | --- |
| hour-sensitivity, hour-witness, hour-rescue-coverage, hour-joint-coverage, hour-interpretation | V10, buildSynthesisBundle, exact witness coverage | First shared request-local scenario provider; preserve distinct outputs |
| joint-intervention, joint-helper-evidence, joint-rescue-obligations, joint-rescue-arguments, joint-preservation, joint-hidden-preservation | V10 joint allocation, role capacity/demand, supply, arguments, interposition, pressure | Shared per-sample exact evidence projection; no second allocation solver |
| hidden-expression, hidden-route-alternatives, hidden-route-context | hidden access/root context, literal supply and same-candidate route owners | Share chart-local lookup and exact mappings; no actual substitution |
| functional-semantics, functional-objectives, mediation-semantics, killing-strategy-semantics, assistant-triple | role flow, role demand, assistant necessity | Reuse semantic projections, retain source-specific scope; no new outcome authority |
| kinship, kinship-source-contrasts, kinship-context | natal structure, relations, formation scope | Separate doctrine conventions, opt-in only; no family-event prediction |
| formation-scope, formation-arguments, ren-conditional-motifs, ordinary/strength audits | formation, strength and explicit source obligations | Research-only pending independent adjudication |
| useful-element-objectives, useful-element-compatibility, temporal-objectives, temporal-changes, temporal-witnesses, temporal-witness-changes | synthesis and temporal owners | Reuse existing bundle/pair builders; avoid duplicating special-formation pipeline |
| research-summary, compact-witness-delta | existing summary and exact delta contracts | Reuse existing compact output approach; no new generic summary before parity |
| CLI audits and benchmark scripts | fixtures, source/proof audits | Keep out of runtime |

Distinct semantics must not be merged simply because their source
fields overlap. Reuse source-specific evidence, not conclusions.
Tests remain separate from runtime. No blanket import of research
into src; source modules currently depend on public facade and
internal owners, so any future runtime move requires a separate
architecture and API review.

## Measured baseline and repetition

All five hour research entry points requested together currently
perform 13 scenarios each (fixed year/month/day, partial plus 12
structural hours), totaling 65 V10 owner evaluations by static call
path: 52 direct V10 calls and 13 buildSynthesisBundle calls containing
one buildOutcomeV10 each. Rescue coverage calls hour-witness again.
The interpretation bundle already returns both pattern and synthesis.
For a combined request, the design target is 13 V10 builds with 13
synthesis builds when interpretation is requested, versus 65 V10
builds. 80% is a call-count reduction target, not measured speedup.
Only pattern projections requested should avoid synthesis work.
Do not reuse results across different civil dates, verified pillars,
birth basis, policies, scenario or partial/full scope.

Preliminary local Node v22.16.0 same-process timing, fixed three pillars
from 1991-07-12, verified-chart. Three consecutive calls per function,
no separate warmup, serialization after each timing, no concurrency.
Archive source unchanged; matching hour module blob prefixes checked.

| Function | Three wall time samples (ms) | Median (ms) | JSON bytes |
| --- | --- | ---: | ---: |
| hour-sensitivity | 4172.557, 3889.874, 4028.466 | 4028.466 | 337509 |
| hour-interpretation | 3813.852, 4086.075, 4034.396 | 4034.396 | 49742 |

The benchmark command timed out before the remaining three functions
completed. No timing, memory or total-speedup claim for those functions.
Existing special-formation benchmark already defines cold/import,
warm, retained heap, RSS, JSON/gzip and repeated subtree metrics.
Reuse those measurement conventions in T4-3. Current results are a
single chart diagnostic baseline, not a population estimate.

## Implementation gates

1. T4-2: split scenario observation from pure projection in the existing
   hour modules; retain original wrappers and result contracts.
   One request-local provider with explicit scope. Use pattern from
   buildSynthesisBundle only after exact differential parity against
   standalone V10. No persistent cache. Avoid retaining all large owner
   payloads if streaming per-scenario projections can retain parity.
   Reuse witness rows for rescue coverage. Verify partial/complete,
   deterministic ordering, negative inputs and byte-for-byte output
   equality across old and shared execution paths.
2. T4-3: measure owner call counts, latency, memory and serialized sizes
   on a fixed fixture cohort; compare same workload and exact outputs.
   Only then decide compact summary/detail references.
3. T4-4: review opt-in integration contract, public types, package
   boundary, source rights and unresolved authority. No promotion of
   unsupported preservation, role sufficiency, hidden access or final
   useful-element selection. Preserve source scopes and uncertainty.
4. T4-5: run complete native/research tests, architecture/layout/
   packaging and pinned consumer verification; no automatic migration.

Known limitations: this audit inventories all research modules and
static dependencies but does not re-run all 58 research test files.
Independent classical labels and empirical prediction validation
remain absent. Source distribution clearance remains a separate gate.

## T4-2 implementation checkpoint

Research entry point: `semantic-interpretation/hour-analysis-v1.mjs`.

```js
import { getSaju } from '../src/index.js';
import { analyzeHourBundleResearch } from './semantic-interpretation/hour-analysis-v1.mjs';

const saju = getSaju({ y: 1991, m: 7, d: 12 });
const report = analyzeHourBundleResearch({
  saju, birthBasis: 'verified-chart',
  modules: ['sensitivity', 'interpretation', 'witness', 'rescueCoverage', 'jointCoverage']
});
```

Omitting modules requests all five. Nonempty, unique known module
IDs only. Results use canonical module order and retain each legacy
contract. Partial plus 12 structural hours; no civil-time inference,
no inferred birth hour, no new authority. Rescue-only implicitly
computes witness projection without returning it. Pattern-only
requests skip synthesis. Execution counters count completed
request-local owner builds, not nested function invocations.
Original five entry points remain usable independently.

Two-chart pre-refactor byte parity and full V10 owner parity over
26 scenarios verified; old-output digests recorded in integration
tests. All five requested together: 65 to 13 V10 builds. Preliminary
sequential timings in PLAN, not controlled latency measurements.
T4-3 still needs repeated same-workload timing, memory and payload
measurements. Research-only, not part of package exports.

## T4-3 measured performance and summary checkpoint

Run from the repository root:

```sh
node research/semantic-interpretation/benchmark-hour-analysis-v1.mjs
node --test research/semantic-interpretation/hour-summary-v1.test.mjs research/semantic-interpretation/hour-analysis-v1.test.mjs
```

Linux Node v22.16.0, AMD EPYC 9V74. Fresh processes for each
fixture/mode; common imports; first call then three warm calls
with pre/post GC; reverse full workload order on the second
fixture. Separate calls use the current five individual wrappers,
not copies of pre-refactor files. Full result JSON SHA-256 parity,
determinism and selected subset component parity passed.
Pattern build counts follow the executed wrapper structure
(65 separate, 13 bundle/subset); synthesis 13/13/0.

| Fixture | Mode | Warm samples (ms) | Median (ms) | Peak RSS (KiB) | Last retained heap delta (bytes) |
| --- | --- | --- | ---: | ---: | ---: |
| 1991-07-12 | Separate | 20193.564, 19665.743, 19468.220 | 19665.743 | 232420 | 646584 |
| 1991-07-12 | Bundle | 3935.326, 3941.297, 3881.908 | 3935.326 | 157912 | 1122728 |
| 1991-07-12 | Rescue/joint subset | 4006.230, 4034.803, 3969.813 | 4006.230 | 147516 | 60648 |
| 1996-02-11 | Separate | 9061.630, 9114.116, 8759.556 | 9061.630 | 217264 | 974952 |
| 1996-02-11 | Bundle | 1867.705, 1832.381, 1967.603 | 1867.705 | 147792 | 348112 |
| 1996-02-11 | Rescue/joint subset | 1956.463, 1867.696, 1720.664 | 1867.696 | 149996 | 429312 |

| Fixture | Result-only JSON bytes | Gzip bytes | Repeated subtree bytes | Subset JSON bytes |
| --- | ---: | ---: | ---: | ---: |
| 1991-07-12 | 492209 | 12990 | 208267 | 46499 |
| 1996-02-11 | 508611 | 13659 | 210375 | 57829 |

Repeated subtrees are greedy, non-overlapping exact JSON
objects/arrays of at least 128 bytes, not an estimate of heap
savings. Peak RSS is a process-lifetime measure; retained heap
is one GC-dependent delta, not a precise allocation measure.
Three samples and two fixtures are not a broad latency study.
Subset latency did not materially improve over full bundle.
Full raw evidence remains unchanged; no new compression format.

Use the separate research summary entry:

```js
import { analyzeHourSummaryResearch } from './semantic-interpretation/hour-summary-v1.mjs';

const summary = analyzeHourSummaryResearch({ saju, birthBasis: 'verified-chart' });
```

Or project an existing trusted bundle with
`summarizeHourBundleResearch(bundle)`. Summary uses explicit
`summary-only` detail level; it is deliberately lossy. It keeps
partial and completion coverage distinct, invariant and varying
contexts distinct, interpretation type and witness kind groups,
existing per-hour family hypotheses and joint candidate/search
diagnostics (including exhaustive/stopReason and observed vs
supportedOnly). It does not retain individual row identities,
argument proofs, alternatives or allocation samples. No final
selection, inferred birth hour, probability or effect authority.
The summary does not replace the detailed result or expose a
public third-party payload validation contract. It is generated
after full requested module analysis; no computational or peak
memory reduction is claimed.

| Fixture | Full bundle bytes | Summary bytes | Full gzip bytes | Summary gzip bytes |
| --- | ---: | ---: | ---: | ---: |
| 1991-07-12 | 492409 | 27468 | 13048 | 1558 |
| 1996-02-11 | 508811 | 26009 | 13718 | 1543 |

Four new summary tests plus four integration tests passed.
Production exports and consumer pins unchanged. Full regression,
source rights and opt-in public boundary review remain open.

## T4-4 internal API checkpoint

Eight tested research implementations now have one owner in
src/features/hour-analysis. Historical research import paths are
compatibility re-exports, not duplicate implementations.
The analysis subpath exposes analyzeHourUncertainty and
HOUR_ANALYSIS_VERSION; the root and analyzeSaju contracts are
unchanged. See [API contract](../docs/analysis-facade.md).
Summary is the default and detailed retains the original proof bundle.
The existing typed summary is available with optional module fields;
individual detailed rows require narrowing. No separate Evidence API.

Actual local Node v22.16.0 targeted 17/17 pass, including old-output
hashes, summary parity, new boundary errors, architecture, entrypoint
and declaration surface. TypeScript 5.8.3 noEmit passed; layout clean.
Source files 325, internal edges 799, no missing/cycles/violations.
Pack dry-run 336 entries, 395200 compressed bytes, 1456524 unpacked,
zero research entries. No publication or consumer migration. Source
rights and full same-candidate acceptance still open.

## T4-5 regression checkpoint (candidate c6df901)

Actual Node v22.16.0 archive replay. The src, types, test and scripts
Git trees match the candidate, as do package.json, package-lock.json,
README.md, NOTICE.md and tsconfig.types.json blobs. Special-formation
research subtree matches; semantic research tests and used modules
checked against remote blob hashes/prefixes, with missing files restored
for the test runs. Not a clean detached checkout of the candidate;
two standalone research audit scripts were not restored.

| Suite | Files | Tests | Pass | Fail | Skip |
| --- | ---: | ---: | ---: | ---: | ---: |
| Native manifest | 187 | 1314 | 1314 | 0 | 0 |
| Research batch A | 48 | 621 | 620 | 0 | 1 |
| Research batch B | 4 | 31 | 31 | 0 | 0 |
| Research batch C | 5 | 1034 | 1034 | 0 | 0 |
| Research batch D | 3 | 579 | 579 | 0 | 0 |
| Total | 247 | 3579 | 3578 | 0 | 1 |

Native wall time 43.522 s; research batch elapsed times 173.747,
3.620, 3.592 and 0.949 s respectively (overlap possible, not summed
as end-to-end latency). All five processes exit 0. The skip is
temporal-request-reuse-v1: historical error-order comparison
requires D7_BASELINE. Optional legacy-specific endpoint comparisons
and benchmarks also do not run without that baseline.
These are test execution and contract results, not independent
classical or empirical accuracy. Full 47-job validation profile
has not been executed against this candidate.

Architecture 325 source files, 799 internal edges, no missing
dependencies/cycles/violations, seven public entries. Layout and
TypeScript 5.8.3 pass. Dead-code audit exits 0 with 4 local and 14
export candidates for manual review. Pack dry-run: 336 entries,
395200 compressed bytes, 1456524 unpacked bytes, no research
entries. No actual distribution or publication.

### Consumer boundary (static checks only)

| Consumer HEAD | Current engine pin | Observation |
| --- | --- | --- |
| friends c9aaa67f636d190bfca02b914b0ca5ee75547ba1 | 4097b81451b348040421b40895f7152ca7bf9e65 | package/lock dependency and resolved URL match; integrity present |
| rent 878e037abce50c2ca6d21fea6d5086d4a01cfb14 | 8df498cfd18d5ef364a280514ee56fdfc814be51 | 25/25 vendor manifest hashes match actual vendor and pinned source; 17/25 also match candidate |

Rent's eight differing files: core/calendar.js, core/ganji.js,
core/natal.js, core/year-signals.js, core/year-timeline.js,
features/movement-v6/year-signals.js,
features/movement-v6/year-timeline.js, index.js.
This is expected across older pins, not evidence of behavioral
equivalence or a failed migration. No pin update.

No local consumer checkouts and GitHub DNS unavailable. Actual
candidate install, tests/typecheck/Next build and rent vendor
migration tests were not performed. No consumer PASS receipt.
Run from a clean candidate checkout with both consumer checkouts:

```sh
npm run verify:release -- ../saju-t4-release ../saju-friends ../rent-or-buy-kr
```

Also run all 60 research test files with the exact D7 baseline
available, using the documented D7 comparison procedure. Do not
replace any consumer pin before successful receipts and required
source/owner rights review. T4-5 is not a completed release gate.
