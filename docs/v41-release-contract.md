# V41-4 — release contract and consumer guide

## Public workflow

Pin an exact approved Git SHA. Package remains private, Git-only, ESM,
Node >=18, no runtime package dependencies. Do not import internal src paths.

```js
import {
  analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION,
  selectComprehensiveTopicEvidence, COMPREHENSIVE_TOPIC_VERSION,
  resolveComprehensiveTopicEvidence
} from 'saju-kit/service';
const result = analyzeComprehensiveChart({
  birth: {y: 1995, m: 5, d: 15, hh: 12, mm: 30},
  birthBasis: 'verified-chart',
  policy: COMPREHENSIVE_CHART_VERSION
});
const evidence = selectComprehensiveTopicEvidence(result, {
  policy: COMPREHENSIVE_TOPIC_VERSION, topic: 'classical'
});
const first = resolveComprehensiveTopicEvidence(evidence, evidence.references[0].id);
```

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
candidate SHA. CI pending.
