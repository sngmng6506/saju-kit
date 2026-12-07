# Traditional interpretation v1 preview

Opt-in packaged ESM subpath: `saju-kit/interpretation`. Root and previous
policies remain unchanged. Policy is `traditional-interpretation-v1-preview`.

```js
import {analyzeInterpretation, INTERPRETATION_VERSION} from 'saju-kit/interpretation';
const result = analyzeInterpretation({
  birth:{y:2000,m:2,d:9,hh:12,mm:0},
  birthBasis:'verified-chart',
  policy:INTERPRETATION_VERSION,
  detail:'summary'
});
```

Input: existing BirthInput, explicit verified-chart or provisional-chart,
optional TemporalInstant target and gender ('남'/'여'/null). Target selects
temporal analysis; absent target selects natal. Detail defaults to summary;
compact and full are explicit. Invalid policy, detail, birth basis, target
shape or gender raises SajuError; calendar/temporal validators own date
validation. Missing hour and provisional charts retain restricted scope.

Output envelope: version, detail, scope, status, result. Summary contains
formation, pattern, strength, useful role, assistant, favorable/adverse/mixed
elements, domain themes/objectives and conditional temporal directions.
Compact deduplicates evidence with request-local indices; full retains
diagnostic details. Summary deliberately omits conditions and exact
witnesses; evidenceRefs are resolvable only against the matching compact
packet. Do not interpret absent or unresolved evidence as adverse or
favorable. No confirmed efficacy, outcome, event, score or empirical
prediction. LLM explains the engine's conventional hypotheses; it must not
invent stronger verdicts or override them. No personal identifiers needed.

Package candidate 9e5649ddbee9ce3586da942dd8ab7b93f0760fae:
[CI 47728870544](https://github.com/sngmng6506/saju-kit/actions/runs/47728870544)
passed architecture, 71 targeted native tests, npm pack/install, installed
natal and temporal API smoke and TypeScript 5.9.3 consumer compilation
(Node 22). Packed 424.8 kB, 362 files. Not full repository regression,
independent doctrinal validation, consumer acceptance or deployment.
Types for detailed diagnostic fields intentionally require narrowing.
Existing consumer pins unchanged. Next: isolated saju-friends integration,
same-candidate full regression and consumer tests/build before acceptance.
