# S5 — package entry points and measured performance

Additive named ESM subpaths: calendar, natal, shinsal, temporal,
movement-v6 and analysis. Root exports and function identity remain
unchanged. The subpaths re-export leaf implementations, not the root
barrel; narrow imports avoid loading unrelated interpretation policies.
No tree shaking or compressed browser bundle size is claimed from static
dependency analysis. Actual production bundle measurements belong to
consumer builds. The package is still private, version 0.1.0.

```ts
import {getSaju} from 'saju-kit/calendar';
import {analyzeShinsal} from 'saju-kit/shinsal';
import {getTemporalPillars} from 'saju-kit/temporal';
```

The types directory is packaged separately from JS-only src. The root
and each subpath have explicit types/import/default conditions. This
preserves rent's existing source snapshot contract (all src files must
be JS), while friends receives and verifies both source and types.
Direct source imports are not the npm TypeScript contract. The consumer
verifier now derives the tarball name from candidate package metadata.
No consumer pin or production deployment is changed.

## Measurements

Run npm run benchmark:library -- 3 (redirect stdout outside checkout).
Four fixed complete charts; fresh Node subprocess per entry/workload,
one warmup per case, repeated calls. Records static dependency files and
source bytes, cold import elapsed time and memory delta, p50/p95/mean
execution, process peak RSS, JSON payload sizes, result digests, and
host information. Calendar setup import is excluded from narrow-entry
import time but included in relevant workload calls. Combined vs separate
facade requests compare identical module payloads. Digest mismatch fails
the command; performance ratios are observations, not hard timing gates.
No cross-request cache or speculative model optimization.

## Acceptance

Run strict TypeScript compilation, new package tests, architecture/layout/
dead-code, full validation, benchmark and both consumer worktrees.
Inspect npm pack --dry-run --json for all type files and JS entries.
Require exact result parity, clean source, matching candidate SHA and
actual consumer PASS. Browser bundle/latency improvements and performance
budgets must be based on real measurements. The execution environment
could not clone the repository (DNS); native/benchmark results are not
claimed by this implementation. Earlier frozen branch remains unchanged.
Rights clearance and raw original release receipts remain outstanding.


## Final single-command verification

Use a fresh external report directory:

```powershell
npm run verify:release -- ../saju-release-final ../saju-friends-f4 ../rent-or-buy-kr-f4
``

Runs pinned TypeScript 5.8.3, npm pack dry-run, full native/audit suite,
three-round performance/parity benchmark, friends and rent checks in
sequence. Stops at first failed process. Output logs stay on disk, and
release-summary.json checks matching clean HEAD, exact native file and job
coverage, package entry/type presence, measured digest parity and consumer
receipts. Benchmark receipts must also contain the 12 samples per workload,
finite timings, memory and payload measurements, and valid matching SHA-256
digests. Missing measurements cannot pass on digest parity alone. This
checks measurement presence and basic consistency, not performance budgets.
It is a consistency check, not authentication or rights clearance.
The original frozen release remains unchanged. Only freeze this candidate
after successful real verification and review of measured timings. No
numerical performance threshold or prediction authority is introduced.

## P0-5 partial native receipt (2026-12-03)

At candidate `88c685e00f2d0ba2cb5ae9724f7fb47f72b83155`, Linux Node v22.16.0 executed
`node --test test/validation-*.test.mjs` on six recovered source/test
files; all six Git blob SHAs matched the candidate. Native result: 6/6
PASS, zero failures/skips, including the benchmark receipt regressions
and large-log/timeout/error handling. This is an isolated verification
of the release infrastructure, not a full checkout or a full engine
receipt. GitHub clone failed with DNS resolution; no push-triggered CI
run was returned for this SHA. The full native suite, compiler, measured
benchmark and both consumer checks remain open. Run the existing final
verification command from a clean current checkout; do not freeze or
migrate based on this partial receipt. No runtime or policy change.
