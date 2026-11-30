# H6-M — frozen opposition hypothesis: structural reachability and new source challenge

Freeze H6-L at 5194b55be0ef5097f48c18116c32207c93109e83. No modifications to existing inference.
The necessary envelope drops only the screened-route condition: same
month principal support, substantial target root, original-day element
different from target and substantially rooted on day seat, two
substantial controlling branches (one day seat) with a pair punishment
signal. A false envelope excludes a prototype match, a true envelope
does not imply a match. Uses the actual hidden-stem, stem-combination
and extended branch relation modules. Exhaustively enumerate day stem,
one partner position (year/month/hour), and ordered branch layouts
with the two stems' parity constraints. Other stems unspecified;
these are not full charts or birth frequencies. No inferred prevalence,
no efficacy and no doctrinal claim.

New source challenge: Wei Qianli, 千里命稿, 格外篇 化氣格
(https://www.qiwentop.com/yizang/shu-shu/qian-li-ming-gao/),
and Xu Lewu's commentary on 造化元鑰 己土總論
(https://www.golla.tw/sm/wz/85946.html). Distinguish formation from
quality: damage, rescue, and rejection of a pattern are not synonymous
with nonformation. Preserve Xu's explicit disagreement with the older
reading in zh-01. Source labels are author-scoped readings, not a
scientific or independent expert gold standard. No known duplicate
against the three saved development fixtures; exclude two near variants
and one exact prior chart. No independent critical-edition adjudication.
The labelled examples are new relative to recorded fixtures only.

Audit first executes the necessary screen; the full native CLI separately
runs the frozen H6-L adapter for exact candidate status. Chart-level
positive counterexample requires opposition on every listed candidate,
not merely one alternative. Negative cases outside the envelope show
noncoverage, not contradiction of a sufficient-only hypothesis. No
negative rule promotion even if no positive counterexamples are found.

Run node --test test/opposition-envelope.test.mjs
test/opposition-source-challenge.test.mjs and
npm run audit:opposition-validation. Native full regression pending.

## Observed result and decision

Executed isolated JS using the eight actual source modules in the
necessary-envelope/challenge dependency graph and all four saved
fixtures (no copied core modules for this run). 155,520 parity-valid
layouts, 31,104 per canonical target. 1,043 passed the necessary
envelope (not a full H6-L match or a population frequency):
earth 0; metal 0; water 581; wood 305; fire 157.
This reveals a structural domain restriction, not merely low sample
coverage. No parity-compatible branch layout can meet the full
prototype for earth or metal under the frozen hidden-stem, relation
and day-root conventions. A future policy must separate scope-specific
opposition mechanisms rather than treat this as a universal veto.

Fourteen additional source charts, disjoint from 36 previously saved
distinct charts: nine affirm formation (including two damaged and five
rescued), four explicitly reject it, one has ambiguous formation with
pattern rejection. All 14 fail the necessary envelope; therefore no
full H6-L match is possible for these charts if the envelope derivation
is correct. The four explicit negatives are outside scope. No new
positive counterexample within the scope was obtained; absence of an
in-scope test cannot validate sufficiency or estimate specificity.
The earlier sf-05 example is still the only exposed match. Full
native adapter parity test and CLI are added but not executed in this
environment. The pure tests and challenge input rejection tests run
separately. No authority changes. Do not tune to the 14 new cases
and call them held-out afterward.

Next: do not expand the linked-punishment prototype by weakening
conjuncts to increase coverage. Instead build a source-scoped
formation/quality distinction with explicit damage and rescue
arguments; investigate the existing control and mediation mechanisms
against the newly recorded damaged/rescued examples. Seek in-envelope
independent cases before any negative-policy promotion.
