# V30 domain interpretation coverage

V29 frozen at 0178c31. Existing domain judgments, mechanism mappings, functional objectives, temporal domains and relationship knowledge remain unchanged. Static source comparison: 50 catalog rules, 23 existing domain mappings, 27 missing, no extra mappings. Missing mapping means no direct editorial domain association, not absent judgment or absent interpretation elsewhere.

First measure rule/state/kind frequencies on the same 250-case development panel as V29. Report selected ordinary candidate route counts, chart counts with unmapped routes, and unknown catalog IDs separately. No population inference. No new mapping until audit results; prioritize observed omissions, preserve native states, separate exceptions and conditional regulation from support, do not infer actual outcomes. Mapping additions are editorial topic associations, not classical proof or efficacy.

CI pending.

V30-2.1: initial audit CI 47786586426 failed at parse time (duplicate `missing` declaration copied from fixture selection). Rename catalog-level variable to `unmappedCatalog`; no measurements obtained on failed run. Retry pending; no runtime changes.

V30-4: audit CI 47786803712 PASS, 250 charts (158 ordinary, 89 unresolved, 2 restricted, 1 special), 396 selected ordinary routes, 205 unmapped in 73 charts, zero unknown catalog IDs. Top seven omissions 34+32+31+24+20+19+19=179 rows (87.3% of missing). Add research-only editorial proposals for those seven exact rule IDs, no runtime changes; next CI measures projected coverage, not semantic correctness. Preserve native state/kind; no efficacy claims.

V30-5: CI 47787223738 PASS; 7 proposed links recover 179/205 unmapped observed rows, projected 370/396 (93.43%), remaining 26. Extend research-only proposals to all 27 missing catalog rule IDs, require exact set equality with unmapped catalog and recovery of all known unmapped rows. Remaining 20 links include unobserved rules; editorial hypotheses, not independent classical validation. Preserve frozen runtime. CI pending.

V30-6: CI 47787494450 PASS, all 27 missing rules proposed, 205/205 unmapped observed rows recovered, 396/396 projected coverage. Add research-only route context adapter retaining exact native identity, state, kind, conditions, threat and source. Explicit separate language for support/damage/rescue/regulation/exception; four-state interpretation without efficacy or outcome claims. Panel checks context parity; new CI pending. Editorial associations not independently validated; no runtime changes.

V30-7: CI 47787811730 PASS, 396/396 context parity; states unresolved309/conflicting51/opposed36/supported0, kinds support138/damage147/regulation58/exception1/rescue52. No supported routes in this panel; not general absence. Add research-only V29 compound domain index using exact candidate-local route IDs and states; domain entries reference intact native dependency/pair/frontier rows, never split joint plans. Single request via public compound API; panel checks scope and links. CI pending, no runtime change.

V30-8: CI 47788165526 PASS, 396 route contexts, 158 ordinary charts, domain links 210 single/45 pair/260 plan. Move research implementation to opt-in runtime modules and export typed analyzeDomainExplanation from existing service entrypoint; research modules re-export same source. Return unchanged V29 packet/compound plus domainContext, exact candidate-local indices, no joint-plan split. Require public API parity across 250 cases and wrong policy rejection. Legacy domain mapping unchanged. CI pending. Editorial association, not independent classical or LLM quality validation.

V30-8.1: release CI 47788520028 checks failed at layout audit due to unlisted docs/domain-interpretation-v30.md; preceding 13/13 tests and architecture audit passed, package job passed. Register document in existing engineering navigation catalog; no runtime change. Full regression and V30 public API audit 47788519956 pending at inspection. Retry required.

V30-9: public API audit 47788519956 PASS, 250 V29 envelope parity, 396 route context parity, 210 single/45 pair/260 plan links. Prior release check failed only at missing document registration; corrected 2ec15e6, but docs-only commits did not trigger release workflow. Add docs path trigger and actual installed V29/V30 service and strict TS smoke checks to existing release workflow. New release CI pending; no runtime changes. No empirical or independent semantic validation.

V30 freeze receipt: runtime 5f38d2e, release baseline fcbfdef, public audit 47788519956 PASS, release 47789216777 all jobs PASS (3875 tests, 3874 pass, zero failures, one existing skip; strict types/layout/architecture/installed V29/V30 API). Freeze V30 preview; no consumer migration or empirical/semantic validation.
