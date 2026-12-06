# Traditional judgment V11 preview

The owner approved a judgment-engine / LLM-explanation split and
redirected work from exhaustive M-series premise validation toward
practical traditional interpretation. This is a versioned research
preview, not an empirical predictor or a promotion of V10 authority.
Keep H7/H8, V10 and pinned consumer APIs unchanged.

## Run from a repository checkout

```js
import {analyzeTraditionalJudgment, TRADITIONAL_JUDGMENT_VERSION}
  from './research/semantic-interpretation/traditional-judgment-v11.mjs';

const result = analyzeTraditionalJudgment({
  saju, birthBasis: 'verified-chart',
  policy: TRADITIONAL_JUDGMENT_VERSION
});
```

Existing synthesis bundle computes V10 and all five method contexts
through its shared provider. No LLM dependency, caller-supplied
verdict, birth data in result, or change to upstream policies.
Optional birth follows the existing synthesis timing contract.

## Judgment contract

- Primary family reuses the native monthly-pattern hypothesis;
  preserve candidate identities, selection grounds and alternatives.
- Candidate reading uses conventional route evidence: formation-favored,
  rescue-favored, damage-concern, mixed, insufficient-evidence or
  partial. Nonopposed unresolved structural routes are eligible
  for provisional interpretation, not assumed effective. Covered
  threats and an observed joint plan can support rescue-favored;
  conflicting routes remain mixed. Absence of a covered damage
  witness is not evidence of absence of actual harm.
- Pattern-role element reading uses exact helper/controller/wealth
  identities on nonopposed nonconflicting support, exact helper
  on bound rescue of nonopposed threats, and obstacle identities
  on nonopposed damage. These are heuristic, purpose-specific
  favorable/adverse candidates, not blanket element-level effects.
  If an element occurs in both roles it is mixed, not favorable
  or adverse by cancellation. Formation-favored prioritizes support;
  rescue-favored prioritizes bound rescue. A single nonmixed
  candidate is preferred; the primary family reports a preference
  only when all its chosen candidates agree. No preference on
  mixed, damage-concern, incomplete or insufficient readings.
  All actual actor/witness evidence is retained. Pattern anchors
  are not automatically favorable elements. This policy uses a
  deliberately simple role convention, not a universal classical
  ordering. Known limitations include unintegrated cross-family
  exceptions, regulation and special formations, and no assessment
  of complete joint sufficiency.
- Balance retains direction-dependent candidate branches; climate
  retains exact stem groups and conditional alternatives. Mediation
  and remedy are diagnostic contexts, not selected prescriptions.
  No method voting or global useful/favorable/unfavorable selection
  is implemented yet.
- Missing hour has no primary conclusion. Provisional or invalid
  upstream evidence returns unavailable.

LLM consumers explain these judgments and exact actor purposes;
do not reselect the family, promote a candidate to a confirmed
effective action, replace the policy's preference, claim that
every occurrence of a candidate element is good/bad, or invent
predictions. In particular a metal obstacle can harm the officer
objective while the metal officer anchor remains the desired role.
Explain ordinary-chart scope and unresolved competing methods.
This preview is not exported by the package or deployed.

## Executed development baseline

Node 22.16.0 on extracted c7cd18e archive. Network DNS prevented
a fresh git checkout; tested V10/synthesis/conditional projection,
classical fixture and two existing test blobs match remote
170f045 (d6892d53, 0e6cea4c, de0527e6, aac7a464, ad809994,
13b891c1). Later hour-analysis changes not exercised.
67 eligible exposed chapter-reference cases: primary family 49,
41 chapter-family matches (41/49, 83.7% conditional on selection;
41/67, 61.2% overall); 18 unselected. These are inherited family
results, not new classification improvement or independent accuracy.
Primary readings: 14 formation-favored, 4 rescue-favored,
8 damage-concern, 13 mixed, 10 insufficient-evidence. Preferred
pattern-role element in 16/67 cases: wood 5, fire 4, earth 3,
metal 1, water 3. No useful-element gold accuracy measured.
One development example li-officer (庚寅 乙酉 甲子 戊辰):
officer, rescue-favored, wood preference (month 乙 bound to
officer-combine-killing); earth support and metal obstacle
are purpose-specific. Strength directions both unresolved.

```sh
node --test research/semantic-interpretation/traditional-judgment-v11.test.mjs test/pattern-outcome-v10.test.mjs test/useful-element-synthesis.test.mjs
```

Actual 25/25 pass, 17260.851719 ms, zero fail/skip/cancel.
Three new test bodies cover the full 67-case development cohort,
exact role evidence, candidate agreement, mixed exclusion, fixed
policy, deterministic output, V10 immutability, eight partial
inputs and one provisional input. New tested blobs
d6b8d102fc7beaff1ae4912721e3ea8a29f45989,
ef4137bfe38caa8c67d502d4fe2bf51f17bc8fdc.
No independent source adjudication, full regression, package
export, consumer update or scientific validation. The previous
uncommitted preview blobs are superseded by these tested files.

## Next practical work package

Integrate existing regulation, K01 food transition and positional
exception into this one judgment policy, and use a bounded
ordinary-chart cross-method priority with explicit disagreement
and fallback. Evaluate actual output changes on the same 67-case
development cohort and add a compact LLM judgment packet with
primary role, assistant/useful candidates, adverse role, and
alternatives. Then add special-pattern applicability and extend
to temporal/domain judgments. Do not restart exhaustive M-series
projection work; improve concrete judgment failures. Independent
validation remains a release-quality goal, not a requirement for
every development heuristic. No automatic consumer migration.
