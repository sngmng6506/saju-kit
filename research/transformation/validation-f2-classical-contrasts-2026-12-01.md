# F2 — native classical contrast review

## Method
Run the integrated research engine on all 15 v2 pillar sets before reading case labels. Compare only aligned single-candidate pairs with the same candidate identity, target and participant elements. Report the changes in pillars, original-participant root axes, individual hidden slots, structurally reachable roots, path counts, participant action references/screens, target-root inventory, literal predicates and selected open premise references. The selected premise list covers exception assumptions, quality effective predicates and maintenance gates; it is not a complete inventory of all adoption, residual and counterfactual premises. Shared position/stem IDs across charts are comparison keys, not the same physical resource. No causal attribution or classification. F01 is excluded from pair comparison, not from native replay.

## Observed results
| Group | Changed pillars | Removed / added / changed action records | Literal reading | Author reading |
|---|---|---|---|---|
| T01–T02 | year, month | 9 / 9 / 13 | opposed / opposed | both transformation, T02 quality unspecified |
| T03–T04 | hour | 4 / 2 / 12 | supported / opposed | both genuine |
| G01–G02 | year branch only | 4 / 5 / 3 | out-of-scope / out-of-scope | non-transformed / transformed |

### G01–G02 — principal development gap
Source: https://luckclub.cn/zhongyi/027/021/ (合官留殺格, first two charts). Ren's commentary attributes the contrast to the wet-earth function of Chou (moderating fire, preserving metal/water) versus Si fire. This is a source interpretation, not an empirical causal finding.

Native observations: year Chou's Gui residual, Ji principal and Xin middle are replaced by Wu residual, Bing principal and Geng middle. The Gui participant retains the hour Chen Gui middle root in both cases; exact/any substantial root=true, own/month substantial=false in both; same two enumerated access paths in each chart, but possible metal donor roots differ (year Xin versus year Geng). Native root path existence is not effective access. Target fire root slots increase from 4 to 5, including the added year Bing principal. Month Wu loses a substantial year earth root; 13 structural paths in both cases. No actual formation verdict. The current literal reading is intentionally out of scope for non-day candidates. Do not weaken this scope silently.

Consequently a boolean substantial-root test, count of roots or number of paths cannot reproduce the author's distinction. Neither treating every residual root as effective nor treating any Chen root as sufficient is justified. F3 should first model the *source-scoped* branch environment separately from physical hidden-slot role, then examine local source viability and retention under seasonal/thermal context. Preserve unknown effective predicates and compare the new observations across all exposed cases, not just G01/G02. No case-ID exception or threshold fitted to these two cases.

### T03–T04
Hour Jia-Chen becomes Gui-Mao; Ren participant's uncontested substantial root disappears (hour Gui middle), structural root path count goes 2 to 0. Both are explicitly genuine in source, while restricted literal conjunction changes supported to opposed. This confirms the literal reading is not a universal necessity. No automatic causal conclusion.

### T01–T02
Several changes coincide, including newly clash-exposed earth slots. Ji participant's uncontested root basis becomes unresolved, not absent, while original Jia root basis remains without uncontested substantial roots. Both source readings describe transformation (quality explicitly genuine only T01). Multi-pillar comparison cannot isolate a cause.

## Verified execution
- 9d5f7d5683fb4f780d4fd7903d36773d090e6b6f: native snapshots and deterministic deltas.
- d705ea16ddef60d2ce9ad354986c9719b9b042f9: seven tests including self-comparison, alignment, label perturbation, observed contrast and compact log.
- [Run 46580255989](https://github.com/sngmng6506/saju-kit/actions/runs/46580255989), job 142412712501, exact checkout verified: 725/725 passed (718 existing + 7 new), 0 failed/skipped/cancelled/todo, 11903.466 ms. CLASSICAL_CONTRASTS log contains the observed results above.

`node --test research/transformation/*.test.mjs`

## Boundaries
All cases remain exposed development examples, not independent gold. Source interpretations are not validated physical causes. No predictive accuracy, production change, whole-repository npm test or consumer regression. Documentation-only commit not counted as a verified checkout.
