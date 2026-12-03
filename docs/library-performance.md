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

## P0-8 distributed engine receipt (2026-12-03)

Candidate: `6e8ab106812a9af04cb3ac41134601ab1344f1d1`. [Engine CI run](https://github.com/sngmng6506/saju-kit/actions/runs/47002946424)
checked out this exact SHA on Linux / Node 22.16.0. TypeScript 5.8.3,
package entries, full native/audit gate (47/47 jobs, 187 manifest entries),
and the three-round library benchmark passed. Clean HEAD unchanged.
[Original engine receipt archive](https://github.com/sngmng6506/saju-kit/actions/runs/47002946424/artifacts/15669289569)
SHA-256: `7fd51b1a15bd186b989f76dac03494568967e14c6afb9c129411f8205dac0511`.
Archive retained by CI for seven days; actual JSON receipts inspected.
Package: 325 entries, 384860 compressed bytes, 1419669 unpacked bytes.

AMD EPYC 7763 runner; four charts, 12 timed samples per workload/entry.
All six root/narrow result digests and combined/separate digest matched.
Observed cold-import and execution P50 (ms; root / narrow):

| Workload | Import | P50 |
| --- | ---: | ---: |
| calendar | 156.54 / 12.18 | 0.170 / 0.180 |
| natal | 153.29 / 8.56 | 0.304 / 0.390 |
| shinsal | 166.84 / 15.25 | 0.319 / 0.350 |
| temporal | 149.11 / 16.06 | 0.952 / 0.777 |
| movement | 147.92 / 18.86 | 5.387 / 6.231 |
| combined | 148.58 / 114.22 | 91.050 / 87.022 |

Combined facade P50 87.02 ms versus separate 174.41 ms (ratio 0.499).
Mean combined JSON 2975395 bytes. Narrow imports materially reduce
cold import costs on this host, not uniformly workload execution.
These measurements are not production browser or latency guarantees.
No timing threshold or policy change.

Separate private consumer CI receipts for the same candidate were
inspected and passed the existing scoped consumer verifiers. Keep
private logs in the respective consumer repositories. A separate
consumer-wide release check remains blocked outside the engine scope.
The monolithic verify:release runner was not executed; do not fabricate
its summary from separate runs. This records distributed evidence, not
a new frozen release, rights clearance or deployment authorization.

P0-9: downloaded the three original CI archives and cross-checked candidate
and consumer identity, both clean states, all 47 named successful job
receipts, 187 distinct test paths (tree count and list fingerprint),
16 required package paths, seven measured digest pairs and both unique
consumer PASS receipts. The movement-only static dependency closure was
20 files rather than all 316 source files, with zero changed outputs in
630 cases / 47,998 annual rows. This supports narrow consumer snapshots,
not a change to the current pins. No synthetic monolithic receipt.

## S5 notice-bearing candidate acceptance evidence (2026-12-03)

Candidate `50ef94737f9d71c404add98ffe402827a19100d6`:
[engine CI](https://github.com/sngmng6506/saju-kit/actions/runs/47006027475)
and [original archive](https://github.com/sngmng6506/saju-kit/actions/runs/47006027475/artifacts/15671969358)
SHA-256 `f610d9bd232608709529fd8fc46bbc8540d3e51741a14d2236d2e81ee1b81734`.
TypeScript 5.8.3, package checks, 47/47 full-profile jobs, 187 distinct
native test paths, three benchmark rounds, and before/after clean
candidate identity passed. Actual report JSON inspected. Package: 326
entries, 386186 compressed bytes, 1422927 unpacked bytes, NOTICE.md
3241 bytes; no research/test files. Separate notice tarball extraction
and targeted regression CI (47005779152) passed at this exact candidate.

Linux, Node 22.16.0, Intel Xeon 6975P-C, 12 samples per entry/workload.
All six root/narrow result digest pairs and combined/separate parity
matched. Observed cold import and execution P50 (ms; root / narrow):

| Workload | Import | P50 |
| --- | ---: | ---: |
| calendar | 86.58 / 8.46 | 0.117 / 0.124 |
| natal | 83.91 / 5.56 | 0.203 / 0.235 |
| shinsal | 84.87 / 10.24 | 0.205 / 0.219 |
| temporal | 84.64 / 9.92 | 0.664 / 0.575 |
| movement | 86.18 / 12.59 | 3.588 / 3.899 |
| combined | 85.32 / 65.28 | 69.966 / 66.710 |

Unified analysis P50 66.710 ms vs separate 134.767 ms, ratio 0.495.
Mean JSON 2975395.25 bytes, max 3138098. Narrow imports lower cold
import time on this host. Hardware differs from the earlier AMD EPYC
run; no across-host speedup or production latency claim.

Both scoped private consumer verifiers passed at the identical engine
candidate. Original consumer archives were downloaded and checked for
unique PASS receipts with exact candidate and consumer identities.
Movement comparison again matched 630 cases / 47,998 annual rows,
zero errors. Separate consumer-wide gate failure was diagnosed as a
test fixture depending on the ambient CI commit identity. A test-only
repair candidate passed the full offline gate (133 JS + 24 Python);
it is not merged or deployed. Keep private consumer logs in their
respective repositories.

This is the latest distributed engineering evidence. The single
verify:release invocation remains unexecuted because both private
checkouts are not available together in the runner. Do not manufacture
its summary or treat scoped consumer passes as a distribution license.
Original descriptive freeze remains intact. No additive freeze,
publication, migration, owner license choice, or consumer deployment
is performed. Further theory expansion is out of scope.


## S5 final-run input handoff (2026-12-03)

At engine documentation HEAD `c1df658dfd732448b820116e9e03af3e7e60c902`,
the comparison against notice-bearing candidate `50ef94737f9d71c404add98ffe402827a19100d6`
contains only PLAN.md and two documentation changes (no source, package
or verifier changes). Current consumer main identities and live pins
were read directly, not inferred from earlier acceptance receipts:

| Consumer | Observed main snapshot | Existing engine pin |
| --- | --- | --- |
| friends | `c9aaa67f636d190bfca02b914b0ca5ee75547ba1` | `4097b81451b348040421b40895f7152ca7bf9e65` |
| rent | `878e037abce50c2ca6d21fea6d5086d4a01cfb14` | `8df498cfd18d5ef364a280514ee56fdfc814be51` |

Rent's current pin manifest has 25 files. These observed consumer
snapshots are proposed inputs for the pending single-run gate, not new
compatibility passes. Use detached consumer worktrees at these exact
SHAs and a clean engine checkout at the intended release SHA. Run the
existing six-stage command with a new external report directory;
retain the real release-summary.json, native summary and stage logs.
Confirm both consumer receipt SHAs match the intended snapshots and
engine before/after HEAD matches the intended release SHA before
freezing. Preserve raw archives outside seven-day CI retention.
### Exact-snapshot execution (PowerShell)

From the common parent of three existing, authenticated clones. Use
Node 22.16.0 (matching the recorded CI), Git and npm. Install the pinned
engine development dependency with npm ci --ignore-scripts, as in CI.
Use new worktree/report paths; do not delete or reset existing checkouts.
The release target below is the already tested notice-bearing candidate;
the subsequent three commits through `71599f8` modify only PLAN.md
and two docs. Running a documentation HEAD instead would require
receipts naming that different SHA.

```powershell
$ErrorActionPreference = 'Stop'
$base = (Get-Location).Path
$engine = '50ef94737f9d71c404add98ffe402827a19100d6'
$friends = 'c9aaa67f636d190bfca02b914b0ca5ee75547ba1'
$rent = '878e037abce50c2ca6d21fea6d5086d4a01cfb14'
$inputs = @(
    @{ Repo = 'saju-kit'; Work = 's5-kit'; Sha = $engine },
    @{ Repo = 'saju-friends'; Work = 's5-friends'; Sha = $friends },
    @{ Repo = 'rent-or-buy-kr'; Work = 's5-rent'; Sha = $rent }
)
$report = Join-Path $base 's5-final-report'
if (Test-Path $report) { throw 'Report directory already exists' }
foreach ($item in $inputs) {
    if (Test-Path (Join-Path $base $item.Work)) {
        throw "Worktree path already exists: $($item.Work)"
    }
}
foreach ($item in $inputs) {
    git -C $item.Repo fetch origin
    if ($LASTEXITCODE -ne 0) { throw 'Fetch failed' }
    $work = Join-Path $base $item.Work
    git -C $item.Repo worktree add --detach $work $item.Sha
    if ($LASTEXITCODE -ne 0) { throw 'Worktree creation failed' }
    $actual = git -C $work rev-parse HEAD
    if ($LASTEXITCODE -ne 0 -or $actual -ne $item.Sha) {
        throw 'Unexpected checkout identity'
    }
}
Push-Location (Join-Path $base 's5-kit')
try {
    npm ci --ignore-scripts
    if ($LASTEXITCODE -ne 0) { throw 'Engine test dependency installation failed' }
    foreach ($item in $inputs) {
        $dirty = git -C (Join-Path $base $item.Work) status --porcelain
        if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Unclean verification checkout' }
    }
    npm run verify:release -- $report (Join-Path $base 's5-friends') (Join-Path $base 's5-rent')
    if ($LASTEXITCODE -ne 0) { throw 'Release gate failed; preserve logs' }
} finally { Pop-Location }
$r = Get-Content (Join-Path $report 'release-summary.json') -Raw | ConvertFrom-Json
if ($r.passed -ne $true -or $r.head -ne $engine -or
    $r.finalHead -ne $engine -or $r.consumers.friends.consumerSha -ne $friends -or
    $r.consumers.rent.consumerSha -ne $rent) {
    throw 'Release receipt identity or result mismatch'
}
```

Archive the entire report externally, not only its summary. Inspect
measured benchmark results before any additive freeze. This command
sequence is a handoff, not an executed receipt: local git ls-remote
still fails DNS and PowerShell execution has not been tested here.
No source, consumer pin, license or deployment changes.

### Evidence preservation (2026-12-03)

Downloaded seven original CI ZIP archives (F4 engine + both consumers,
S5 engine + both consumers, S0 provenance). All SHA-256 digests match
recorded engine hashes or GitHub artifact metadata; all ZIP CRC checks
passed. Both native summaries have matching before/after engine SHAs and
47 successful receipts (181 F4 / 187 S5 native paths). The four consumer
PASS receipts name the exact two consumer main snapshots above, with
respective F4/S5 candidate SHAs. Thus the proposed inputs already have
scoped distributed evidence, not a single-run acceptance receipt.
A user-downloadable offline bundle with original ZIPs and a manifest
(run/artifact IDs, hashes, sizes) was created; SHA-256:
`276dcba7603cc13c03b86df42c24998dae8b0365c4d5ae3b980f3031976fddf7`.
The bundle contains private consumer logs; retain offline and do not
commit or publish them. Long-term retention requires user-side storage.
No new native execution, release freeze, license clearance or migration.
Local GitHub git transport still fails DNS.

### Private CI execution path (2026-12-03)

An isolated consumer work branch now contains a single-run workflow
for the exact three S5 snapshots above, using the existing release gate.
Initial workflow setup failed before a job started; the job environment
context was corrected. The next actual CI run reached the credential
preflight and stopped with exit 1 because the required read-only
cross-repository secret was absent. All six verification stages were
skipped. Private CI history remains in the consumer repository.
Owner must configure the restricted read credential, then rerun the
failed job. No integration receipt, additive freeze, distribution
clearance, main consumer change or deployment claimed.
