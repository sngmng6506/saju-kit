# V41-4 — release contract and consumer guide

## Public workflow

See the [API guide](API.md) for Git SHA pinning and a runnable comprehensive-chart and topic-evidence workflow.

Birth basis is caller-declared, not verified by this package. Missing hour:
omit both hh and mm. Provisional: restricted; neutral chart remains available.
Do not replace unresolved hour, calendar error or absent convention with
an invented value. Korean Gregorian/lunar support is 1900–2100 subject to
calendar data and historical clock ambiguity; Tokyo Gregorian only 1970–2100.
23:xx and unresolved historical time policies are rejected or restricted as
documented by native calendar. Explicit temporal targets use timeBasis
'UTC+09:00', chronological distinct 1–120 samples. No implicit current date.
Optional age is a traditional age ordinal; gender and kinship convention
are explicit and separate. See comprehensive chart and topic contracts.

Keep the trusted result server-side only as needed; manage privacy, caching
and retention in the consumer. Send selected evidence to the LLM, retain
packet-local C IDs for audit, and never trust model-supplied replacement
evidence. Validate reference existence and review semantic support separately.
Symbolic observations and conditional judgments are not empirical outcomes.
Other APIs (pair, hour exploration, movement, source comparison) remain
independent. No new judgment authority or consumer pin update.

## Automated checks

240 deterministic calendar cases spanning all months, modern Korean/Tokyo,
lunar, unknown hour, provisional and sampled timeline. Measure warmed
single-process latency mean/P50/P95/P99/max and JSON bytes separately for
natal complete, partial, restricted and two-frame calls; topic packet
measurement separately. Counts are coverage, not prediction accuracy.
Boundary replay uses the existing calendar contract as oracle, not an
independent ephemeris validation. Installed package test creates a fresh
temporary consumer, npm packs and installs without scripts, compares
source/type bytes, imports every subpath, runs new API smoke test and
compiles real consumer TypeScript on Node 18 and 22.

## Existing consumers

Read-only connector inspection on 2026-12-08:
- saju-friends HEAD c9aaa67f636d190bfca02b914b0ca5ee75547ba1, pin 4097b81451b348040421b40895f7152ca7bf9e65.
- rent-or-buy-kr HEAD 878e037abce50c2ca6d21fea6d5086d4a01cfb14, pin 8df498cfd18d5ef364a280514ee56fdfc814be51.

Both repositories are private. Their full baseline/candidate builds have
not been run in this audit. Isolated package smoke is not a substitute.
Use existing npm run verify:consumers in authorized local checkouts;
do not add credentials or modify live pins. License clearance and actual
deployment remain separate. V41-5 records final full regression and
candidate SHA. ## Observed audit (2026-12-08)

[CI 47988596146](https://github.com/sngmng6506/saju-kit/actions/runs/47988596146), candidate 8bca9d6b238e809637e26b4f67c74a893b1028bc: contract job passed 2/2 plus architecture/layout 3/3. Installed smoke and TypeScript passed on Node 18.20.8 and 22.23.5; both produced 603,096 compressed bytes, 2,164,537 unpacked bytes, 498 files (495 source/type), 12 entrypoints, tar SHA256 aed85ed0b0a958dce1d936ce9b6bdfa13aa81c5665ff235ae8ddd249f6596a5f. Node 22 job conclusion success, run finalization not independently confirmed at recording.

240 cases: 213 complete hours, 27 missing hours, 19 provisional; 36 frames, 2,817 classical rows, 12,024 exact reference comparisons; non-provisional day-stem/month-branch coverage 76/120. Native packet statuses: 135 ordinary, 62 family-unresolved, 43 restricted; no special packet sampled. Boundary: 113 cases, 110 accepted and 3 native-rejected, plus 10 explicit invalid birth and 3 invalid temporal cases. This is not exhaustive case coverage.

Warm latency ms (mean/P50/P95/P99/max):
- natal complete n=179: 107.20/71.43/394.38/769.16/816.64
- natal partial n=24: 31.49/31.62/38.31/38.51/38.51
- restricted n=19: 2.33/2.28/3.22/3.22/3.22
- two-frame n=18: 154.80/91.58/788.26/788.26/788.26
- topic selection n=240: 1.49/1.23/3.47/6.46/8.82
Median JSON bytes respectively: 243047, 123593, 13426, 369264; mixed topic packets 63442. Small strata have coarse tail estimates. No production SLA.

Read-only Git tree comparison: all 17 src files in friends pin remain present (9 byte-identical blobs, 8 changed); all 25 src files in rent pin remain present (17 identical, 8 changed). Presence is not behavioral equivalence. Full private consumer builds remain unexecuted. V41-3 full regression 47987976288 passed. Final exact candidate regression and consumer receipts remain V41-5 gates.

## V62-5 explanation preview freeze gate (2026-12-10)

The V62 branch of work is a candidate feature freeze of the additive, conditional explanation surface, not a new accepted production release. The prior H7/H8 frozen policies, F5 consumer pins and release receipt procedure remain unchanged. Concurrent classical source work is outside this feature freeze. The V62-4 research candidate is `a334cd8920247a816ab808ef9c00bb0341d59f76`; earlier V62-3 same-commit V48 110/110, V51 73/73 and 240-chart paired layer audit passed at `613134da52a8a6350256425b38736ec446e3b265`. V62-4's V41 package/contract run 48459994345 passed; its full V51 and knowledge release runs were not complete at this review. Do not aggregate different SHAs into an accepted release receipt.

The installed package audit now exercises the server-owned formation session through the public subpath on Node 18/22: candidate discovery, exact explicit selection, cap-zero brief, JSON prompt roundtrip, required typed statements and deterministic Korean rendering, mutation rejection, same-frame layer comparison, unknown candidate rejection, and provisional limitation-only path. TypeScript consumer compilation exercises the corresponding API and negative policy/candidate/assumption cases. The new installed tests have not yet been executed at documentation time. See [judgment quality audit](classical-judgment-quality-audit-v1.md#v62-5-해설-엔진-기능-동결-검토).

Release gates remain exact-SHA full native regression, architecture/layout, declarations, isolated installed package, V51/V48/V41 audits, private friends/rent consumer receipts if migrating, source rights clearance as applicable, and explicit consumer acceptance. Use the existing `npm run verify:release` procedure; no new production pin, tag, deployment or licensing claim here. Actual efficacy and outcome authority remain outside scope.
