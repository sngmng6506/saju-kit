# Separated strength decision v1

Implemented at b8af5b02f911acc465ef598fa4266e8fc961b478. Existing v1–v4 source and public behavior left unchanged. New opt-in public API: analyzeStrengthDecision({saju,birthBasis,policy:'strength-decision-v1'}).

## Responsibility boundary

observeRootCapacity records structural observations and central/peripheral candidates without issuing a decision. collectStrengthEvidence reuses the existing v3 observation providers, retains network environment and route diagnostics, and collects neutral-season evidence only for non-central strong hypotheses. resolveStrengthEvidence applies explicit confirmation permissions, preserves inherited conflicts, rejects unknown grounds and never modifies the evidence snapshot. The public wrapper always uses observe-only peripheral authority; the alternative is research-only. Legacy ground recognition is an adapter to v3, not a rewrite of the underlying quantitative models. The existing resource route model remains hypothetical.

## Experiment

100 exposed directional cases, 71 primary and 29 secondary. Actual new source in V8, 20 fetched modules plus unused throwing calendar stub. Fixed policy matches all 100 stored v4 directions; both policies evaluated using the same evidence snapshot. All 100 snapshots unchanged after resolution; invalid authority rejected, public override ignored, provisional no decision. Native replay additionally compares complete v4 decision/status/season metadata; that native replay has not been executed here.

| Group | Fixed | Peripheral independent experimental |
|---|---|---|
| Primary agree/disagree/abstain |38/1/32|39/1/31|
| Secondary |10/1/18|10/1/18|
| All |48/2/50|49/2/49|

Only three peripheral candidates satisfy the original root minimum >=40 and have no central principal: ZN08 (already strong), L80 (concentrated pressure prevents promotion), ZW03 (restored strong only with independent authority). New named ground peripheral-root-capacity does not masquerade as central-root-capacity. Fixed policy leaves season verification intact. Experimental independent authority is explicitly what allows exemption; the result is not evidence that observation alone should change direction. No change to ZN01, L82 or ZN02. No new weights or thresholds.

## Decision

Retain fixed policy in public API and v4 as the previous opt-in baseline. Independent peripheral authority is a research candidate only. Its one additional agreement is on an exposed case; no independent validation. L80 is an important safety control: when a new strong ground is granted, the resolver checks concentrated pressure even if v2 had not emitted that conflict for an originally unresolved hypothesis. The weak-veto question remains separate.

Next freeze fresh author references enriched for peripheral roots, include both weak and strong cases and record selection before evaluation. For coverage work, group unresolved cases by conflict versus absent grounds, rather than introducing additional ad hoc thresholds. Prioritize native Node regression. No claim of empirical predictive validity.

[Results](strength-separated-decision-results.json)

`node scripts/evaluate-strength-separated-decision.mjs`
`node --test test/strength-separated-decision.test.mjs`
`npm test`


## F1 finalization checkpoint

Freeze `strength-multiaxis-v4` as the representative conditional strength
policy for the first descriptive release. It is already the fixed baseline
inside `evaluateBalanceUsefulElement`; no runtime migration is necessary.
The public `strength-decision-v1` is retained as an equivalent separated
evidence API, not an independent vote. The full parity test compares
direction, status, decision and season robustness; its native receipt
is still required. Other models remain experimental or historical.

The frozen 100-case comparison reports 48 agreements, two disagreements,
and 50 abstentions (50% coverage; 96% conditional agreement among the
50 answered cases, not overall accuracy). Primary 71: 38/1/32.
Peripheral authority adds one agreement on an exposed chart only.
The separately recorded Lin v4 comparison has 1/1/4 over six cases;
Zou v4 5/0/3 over eight. These are included in the exposed 100-case
evaluation and must not be added as fresh independent samples.
Preserve mismatches and abstentions; do not tune on them for closure.
None of these comparisons establishes scientific predictive validity.

Output contract: strong/weak is a directional hypothesis, not confirmed
force, and null is a normal result when unavailable or unresolved. A
verified birth basis and complete hour are necessary, not sufficient for
establishing classical ordinary formation. Exceptional formation remains
outside this release's interpretation scope; consumers must not treat
the ordinary-chart assumption as a verified classification. No caller
authority, no new thresholds, no automatic downstream final selection.
Recent P3 research results remain diagnostics, not inputs that override
the representative policy.

F1 policy selection is complete, execution certification is pending.
The full validation command includes the explicit native strength
parity test and P3 diagnostics; independent review is still required
before any claim of validated final decision. F2/F3 use existing
conditional pattern and synthesis APIs, not new inference graphs.
