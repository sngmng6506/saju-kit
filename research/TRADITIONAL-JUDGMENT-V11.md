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

## Original V11 work package (historical)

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

## V11.2 — practical synthesis preview

New separate opt-in repository-only policy:
`traditional-judgment-v11.2-preview`, function
`analyzeSynthesizedJudgment` in
`research/semantic-interpretation/traditional-judgment-v11-2.mjs`.
Same input as V11 preview except policy. Calls the old preview
once, preserving family, outcome, candidate and method payloads.
Adds `synthesis` with preferred useful-role element, exact
pattern anchors, assistant candidates and single preferred actor
when available, favorable/adverse candidates, mixed elements,
exact role references, method context and limits.

Engineering convention, ordinary chart assumed (special-pattern
gate pending), not a universal source-validated order:
- Common nonadverse pattern priority among primary candidates
  first. If multiple, use unique agreed-balance overlap, then
  unique unconditional baseline-climate overlap; otherwise retain
  the competing pattern candidates.
- If no common eligible pattern priority, use the agreed strong/weak
  direction only. Among nonadverse balance candidates, prefer a
  unique intersection with unconditional baseline climate, then
  a single remaining candidate; otherwise prefer output for
  strong day or resource for weak day if present in the pool.
- Without a direction, single baseline climate element with no
  conditional alternatives is a fallback. No cohort selection
  exercised this last branch; exact climate stems remain separate
  and matching membership does not prove adequate supply.
- Mediation/remedy remain contextual, not votes or selections.
  Outside balance or baseline climate membership is reported,
  not interpreted as proof of opposition.
- A selected pattern-role element may identify a single exact
  assistant actor from the selected support/rescue routes.
  No assistant inferred from balance or climate fallback.
  This is a preferred helper, not proven classical necessity.
  Keep pattern anchor distinct from the practical useful element.
- Favorable/adverse element candidates are scoped to the common
  primary pattern reading, not universal effect. Elements that
  include both support and adverse roles (including an adverse
  role sharing a protected anchor element) are mixed, not simply
  good/bad. Fallback excludes observed adverse elements, considering
  all active candidates if the primary family is unresolved.
  Retain exact candidate, actor, rule, witness and role evidence.
  No hour/provisional selection.

Executed on Node 22.16.0 archive with nine relevant source/test
and fixture blob matches at aac50b2. 67 eligible exposed cases:
36 preferred useful-role elements (53.7%), vs 16 prior (23.9%),
all 16 previous preferences retained. Pattern 17, balance 19,
climate 0, unresolved 31. Preferred elements wood 9, fire 9,
earth 8, metal 5, water 5. Single preferred assistant actor
13; nonempty favorable 9, adverse 22, mixed 11 (overlap).
Selection reasons: unique pattern 16, pattern-balance 1,
balance-climate 5, single nonadverse balance 4, output-first 9,
resource-first 1. No gold useful-element labels or accuracy gain
established. Example li-officer: practical wood, month 乙
preferred helper, hidden month 辛 officer anchor metal, earth
additional favorable candidate, metal mixed. No blanket metal
adversity. zp-3750-01: family unresolved, strong-direction
balance fallback wood, with explicit climate nonmembership.
zp-3746-03: weak-direction balance fallback wood.

```sh
node --test research/semantic-interpretation/traditional-judgment-v11-2.test.mjs research/semantic-interpretation/traditional-judgment-v11.test.mjs test/pattern-outcome-v10.test.mjs test/useful-element-synthesis.test.mjs
```

Actual 28/28 pass (3 added + 25 existing), 18091.416888 ms,
zero failure/skip/cancel. Development cohort and exact
candidate-role references, prior preference preservation,
mixed exclusions, baseline reading parity, deterministic
behavior, missing hour/provisional input verified. Tested
module 5ae2db7356137e1c7b9cf8f0afdf5f79b4392ae9 and test
0374cfb35092fe761ea809723df7d8ef5e25abad.
No fresh full checkout, full regression, independent labels,
public API or consumer migration. The priority convention is
a provisional practical policy; coverage gain is not accuracy.

Next: V11.3 integrate regulation and existing food-family
exception knowledge into actual primary role judgments, then
compact LLM judgment packet and special-pattern applicability.
Use existing owners and concrete output changes, not further
standalone inventories. Retain explicit alternative readings.
