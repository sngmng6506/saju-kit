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

## V11.3 — functional role and exception judgments

`analyzeFunctionalJudgment`, policy
`traditional-judgment-v11.3-preview`, in
`research/semantic-interpretation/traditional-judgment-v11-3.mjs`.
Repository-only, no production export. Reuse one synthesis bundle
through a new internal composition path; existing V11/V11.2
result contracts remain unchanged. The canonical new result is
`judgment`; `baseline` preserves prior primary and synthesis
for comparison and must not be presented as a second final verdict.
`roles` reports actual visible/hidden actor identities, stems,
ten gods, elements and candidate-local purposes. `tenGods` groups
all ten gods by actor IDs, not additive force or a single universal
good/bad label. Day reference excluded. Stances distinguish
preferred, support, adverse, tradeoff, mixed, anchor, conditional,
unassigned, partial and alternative-only. Primary scopes use only
selected family candidate IDs; alternative evidence remains separate.

Policy changes reuse existing objective/priority and food projectors:
- Resource regulation: if all active damage routes are nonconflicting
  and covered by exact moderation alternatives whose required-resource
  injury hypothesis is opposed, with source-context review-first
  resource-excess-assessment, prefer the regulation reading.
  This is a practical strong-day/root-context heuristic, not proof
  of excess, preserved supply or effective wealth.
- Food transition: all active damage routes nonconflicting and covered
  by exact visible killing/resource transition rows, no exposed
  wealth and no nonopposed same-threat food-protection route, no
  nonopposed ordinary support, and day strength not known strong.
  Unknown strength is permitted by this provisional convention,
  not interpreted as proven weak. Hidden wealth, mediation efficacy,
  resource preservation and excess-food alternative remain unresolved.
- Food placement: distinguish matched directional exception from
  nonuniform/nonmatched visible triads on formation-favored candidates.
  Outside the exception is a pressure review, not proven injury.
- If all primary candidates agree on a selected functional reading,
  use a unique preferred role element in the absence of other
  adverse roles on that element; report exact possible assistant
  actors. Covered original damage roles become tradeoff evidence,
  not erased. For changed functional readings, withhold generic
  favorable/adverse element sets rather than carry incompatible old
  labels; mixed and exact roles remain visible. No automatic
  reassessment of all cross-method or special-pattern conditions.
  Baseline pattern anchors remain the monthly origin, not necessarily
  the chosen functional mechanism.

Actual Node 22.16.0 archive execution with nine matching dependency/
fixture blobs (synthesis 0e6cea4c, role priority 7ef65af0, contract
d8fde9ce, locality 34fdf786, audit 46315ebb, capacity fda576b1,
fixture aac7a464, food transition cd8d7971, placement a7fb07c7).
67 exposed eligible charts: 49 primary families retained; 37 preferred
elements vs 36 in V11.2. Four changed primary readings:
| Case | Old reading / element | New reading / element |
| --- | --- | --- |
| zp-3744-06 丁丑 壬寅 己巳 丙寅 | damage / metal | regulation / water |
| zp-3748-08 辛酉 丙申 壬申 辛亥 | damage / wood | regulation / fire |
| zp-3750-06 辛卯 辛卯 癸酉 己未 | damage / null | transition / metal |
| zp-3750-10 癸酉 辛酉 己卯 乙亥 | formation / water | positioned formation / water |

Chang has two preferred resource actors (year/month 辛), no unique
assistant; Tuo and synthetic exposed-wealth contrast do not select
transition. Reverse/nonintervening layouts do not match placement.
Wang's month 丙 and the first regulation case's month 壬 become
preferred helper candidates under the explicit convention.
No independent correctness or life-event validity established.

```sh
node --test research/semantic-interpretation/traditional-judgment-v11-3.test.mjs research/semantic-interpretation/traditional-judgment-v11-2.test.mjs research/semantic-interpretation/traditional-judgment-v11.test.mjs test/pattern-outcome-v10.test.mjs test/useful-element-synthesis.test.mjs
```

Actual 32/32 pass (4 added, 28 existing), 19444.661431 ms,
zero failure/skip/cancel. New test includes full development cohort,
exact role identities and grouped ten gods, transition/wealth and
placement contrasts, three baseline parity/determinism comparisons,
three partial and one provisional input. Executed blobs:
V11 internal composition 3b2c69faaab5153913989efd47f138d4018c2bc2,
V11.2 helper export 79e477a660f9d1837b08c4f57b7ade018c36c24c,
V11.3 4074b65410036eb2861023d220094faa200bd836,
test ebbd74730b52b330718f5828a00e4e8e33ec0204.
No fresh full checkout, full regression, independent adjudication,
runtime package export or consumer changes.

Next V11.4: add special-pattern applicability before ordinary
fallback and compact whole-chart judgment for LLM. Reuse existing
special-formation and strength owners; prioritize concrete output
changes and explicit alternative handling. Do not restart M-series
premise inventories. Later V11.5 domain roles, V11.6 temporal change,
V11.7 package/API acceptance.

## V11.4 — whole-chart and special-formation preview

Repository-only policy `traditional-judgment-v11.4-preview`,
`analyzeWholeChartJudgment` in `semantic-interpretation/traditional-judgment-v11-4.mjs`.
Reuse formation-scope observations. A conservative heuristic requires
monthly principal focus, at least two principal focus slots, four
compatible principal slots, compatible visible actors, and no rooted
opposition; wealth/officer following additionally excludes an
uncontested day root. These are screening conventions, not validated
classical necessary or sufficient conditions. Peer-led prosperity takes
precedence over its nested joint-support alternative. Day-stem pair
presence blocks automatic special selection; H7 is not yet invoked.
Nonselected candidates leave ordinary reading conditional, not confirmed.
Missing hour and provisional inputs cannot select a special family.

V11.4b projects five role profiles into useful, favorable, adverse and
conditional elements through the existing elementRelation function.
Joint support retains two useful candidates without forcing a unique one.
Selected special reading excludes ordinary strength/useful/assistant
from the primary packet and retains the ordinary judgment separately.
Actor IDs indicate observed occurrences, not effective force. No
special assistant selection, huaqi, genuine/false distinction,
follow-qi or mixed-tendency selection yet. No life-event prediction.

Commits: 8d45647, 55daf68 (screen and tests), ebb9a1b, c8a42d9,
08c28a0 (role policy, integration and tests). New tests include
synthetic opposition contrasts, F06 integration expectation, partial
and provisional guards, and five families × five day elements.
Native full-chart tests not executed: fresh checkout DNS unavailable
and no archive mounted. No new cohort counts or accuracy claims.
Next: run the native V11.4 tests, replay the existing special corpus
and ordinary controls, investigate false promotions, then integrate
H7 and genuine/false distinctions before domain/temporal extension.

### V11.4c — conditional huaqi alternatives

H7 remains isolated at ee39b3d1e35c8ee26edf94de9324a66bb6e35bce.
Its V5 source hypothesis is not actual transformation: exposed formation
26/0/9, fresh modern formation 1/3/6 (agree/disagree/abstain).
No H7 import, branch merge or promotion. The existing main formation
observations now feed `huaqiAlternatives` in the V11.4 packet. Complete
verified charts only; day-involving known-target stem pairs only.
Each alternative exposes target, generating/controlling elements,
conditional remainder, and external actor IDs with role directions.
Exclude the participating visible stems from external actor context;
retain hidden occurrences. All outcomes are hypothetical, with null
actualTransformation, unresolved patternStatus and no selectionAuthority.
No change to primary formation or useful-element selection.
Commits 66eb0fe, 0695c94, 124dd85. Tests authored, not executed.
Next: native V11.4 replay and separate H7 compatibility assessment;
no merge of frozen H7 or promotion from pair evidence alone.

### V11.4d — following quality hypothesis

`followingQuality` separates family selection from purity. Per-family
opposing roles are scoped; rooted peers do not automatically veto
follow-output. A clean preferred screen with no observed opposing
actors is a genuine-candidate, not confirmed genuine formation.
A false-follow-candidate requires every observed opposing actor to
lack uncontested substantial roots and have an incoming control edge
from a nonopposing, non-day actor with grounded source basis, left
relative evidence dominance and no context blockers. Retained roots
prevent this heuristic; missing roots alone do not suffice. These
are structural proxies, not proof of effective suppression or
classical necessity. The candidate cannot override ordinary judgment.
Actual quality remains null; partial/provisional charts return no
quality rows. Huaqi quality is outside this policy.
Commits 0ad5efc, 1ad6f6c, 24910a9. Five test bodies authored.
Fresh git checkout attempted again; DNS resolution failed, no local
archive. Full chart and new native tests not yet executed.
Next: execute V11.4 regressions and corpus replay; then domain roles.

## V11.5 — domain-role preview

Repository-only `analyzeDomainJudgment`, policy
`traditional-judgment-v11.5-preview`. Reuse one V11.4 request through
an internal composition helper without changing its returned packet.
Six domains: wealth, career, social, relationships, disposition,
learning. Map exact ten-god actors to conventional symbolic themes;
retain selected candidate purpose/reference and actor stance. Special
formation role directions replace ordinary stances, not identities.
Mixed/support/pressure are summaries of role evidence, not domain
outcomes or additive scores. No primary family means unresolved
ordinary themes; partial/provisional input yields no domain judgment.
No actual wealth, career suitability, personality, family outcome,
gendered kinship assignment or predictive accuracy is asserted.
Commits 1da664d, 4a3c55f, 20e0d3f. Four test bodies authored;
native execution and full-chart regression not performed in this turn.
Next: test V11.4/V11.5, then add purpose-specific mechanism themes
(e.g. food-wealth, killing-resource) rather than only role mappings,
before temporal interpretation. Frozen H7/H8/V10 and package unchanged.

### V11.5b — domain mechanism projection

Carry exact V11 base candidate routes through request-local V11.3/4
composition helpers; public prior preview objects unchanged by design.
Map 23 existing native rule IDs to symbolic domain mechanisms.
Preserve candidate, witness, actor, source, structural state, unresolved
conditions and exact rescue threat. Opposed routes remain opposed;
never infer success from presence or count. Only selected ordinary
candidate IDs are included; special and unresolved family packets
receive no ordinary mechanism judgments. No new force or prediction.
Commits ff6b5ce, eba33b2, 2a2f60d, 50e550b, ac60c81.
Actual isolated V8 execution: 3/3 test bodies passed with a minimal
assertion adapter, module blob f3ecf37f4def3745be3c4c083405361ce0d0b979,
test blob f5f38ef01ecd32dc87de57010150faaedbacee10. Not native Node,
not full-chart integration or prior-output parity verification.
Functional transition/regulation objectives are not yet projected
as separate domain mechanisms; do not equate base routes with their
functional reinterpretation. Next: integrate these exact objectives,
then temporal change judgment. Frozen H7/H8/V10 and package unchanged.

### V11.5c — functional domain objectives

V11.3 transitions, placement exceptions and excess-resource moderation
are projected with exact candidate/actor references and requirements.
Distinguish chart preference, candidate-local preference and conditional
alternative. No efficacy promotion. Commits 3710a65, 2339446, 2682957,
6946df3. Isolated V8 test execution 3/3 passed (module 7678b13,
test 8aef573); no native integration replay.

## V11.6 — temporal judgment preview

Repository-only analyzeTemporalJudgment, explicit policy
traditional-judgment-v11.6-preview. Construct one natal chart from birth
and reuse native temporal-context-v1 with solar birth conversion.
Keep layers, stem/hidden arrivals, natal role matches and native contacts.
Compare arrivals to preferred/useful candidate elements and exact
functional actors; no automatic strength or auspiciousness inference.
Project existing mechanism participants as required/protected/obstacle/
burden/capacity with directional maintenance/injury/recovery/pressure
candidates. Opposed/conflicting routes are not promoted; mixed directions
remain mixed. Actual impact and formation change remain null.
Commits ffda369, f010ccb, c1dc9f8, 3e18208, a545647, 353c7da.
Prior a-c native and isolated tests remain pending.

### V11.6d — new temporal structural witnesses

Reuse outcomeRules without modifying production. Exact selected natal
candidate anchor IDs and natal day reference retained. Add transit
visible stems to non-anchor participant pool; hidden transit arrivals
are not eligible for these native visible-role clauses. Preserve
literal directional relations, combine contacts, exact damage seed
and required transit layer identities. Only witnesses containing an
incoming actor are returned; this means new occurrence-level binding,
not necessarily a previously absent mechanism type. Rescue conditions
remain unresolved, including inherited threat efficacy; no replacement
of natal chart, effect, or family selection. Special formations and
unresolved ordinary family excluded from enumeration.
Commits 924fcfe, 93a7824, b3dc033, 48ff34a. Actual isolated V8 execution
4/4 passed using fetched native rule/element/combination modules and
minimal assertion adapter. Module 2aefef01787e9173d97ef5d25ad7da7ef702fe45,
test 690e82c0d1d2bfe6b1b9627d7e3c8959ea2936d3. No native ESM full-chart
integration or prior packet parity run. V11.5b/c and V11.6d isolated
cumulative test bodies 10/10; not a repository-wide regression.
Next: distinguish new mechanism type vs new binding, special formation
maintenance review, temporal domain summary, and cumulative native
validation before service API acceptance. H7/H8/V10 and public exports
unchanged.

## V11.6e–V11.7 — delivery and validation

Temporal special maintenance and domain summaries integrated (0ef2899,
4253110, 83ff8a5); native CI 47722468983 passed 67 tests including temporal
integration. Compact evidence projection and summary/facade added (0633e29,
71211ea, bfe43ee). CI 47722776050 passed 69 tests and reconstruction checks
on four natal/temporal requests; CI 47728038088 passed 71 tests. Representative
full/compact/summary bytes: natal 16721/11729/4076, temporal
32252/27075/9128 (not token counts). Runtime relocation dfd43d6, f82a838,
6d7557d, 4a003cf; opt-in subpath/types 9e5649d. Installed package validation
CI 47728870544 passed architecture, 71 native tests, package API and types.
See [current contract](../docs/interpretation-v1.md). Prior pending native
notes are historical; full repository and real consumer gates remain open.
No H7/H8/V10 policy edits or empirical validation.
