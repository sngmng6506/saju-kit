# Cross-project engine boundary (2026-11-24)

Status: initial shared API implemented; Node regression execution pending in a checkout with network access.

- saju-kit owns Gregorian/lunisolar calendar data, pillar calculation and neutral relations. Applications depend on a pinned Git SHA and the root ESM exports, not internal files.
- saju-friends owns Japanese UI, character labels, score weights, ranking, graph layout, X, persistence and payment. It must not recreate the calendar or relation tables. Use Korean pillar keys as stable legacy identifiers and localize at the UI boundary.
- rent-or-buy-kr's existing v6 movement policy is now an explicitly versioned `movementV6` namespace. Existing root integer-day and v1 movement functions are retained; new consumers explicitly opt in. See [movement contract](movement-v6.md).
- Day-only API uses a civil date at midnight without implying a full chart. Full chart calculation retains the existing explicit uncertainty rules and accepts Tokyo for Gregorian 1970–2100 only; Korean default remains unchanged. Japanese lunar conversion and earlier time-zone policies are out of scope.
- Three-harmony and seasonal groups: pair candidates are not completed groups. Cardinal inclusion is a neutral flag. A complete group means all three distinct members are present, not that transformation is confirmed. No automatic luck score or claim of actual relationship quality.
- Existing day compatibility remains v1. Additive extended branch, natal, cross-chart and root/projection evidence APIs are specified in [extended natal contract](extended-natal.md). No automatic scoring, transformation or strength ruling.
- Distribution is Git-only initially, versioned root API, no npm publication until source/data license review. Do not silently update consumers to main.

## Verification gate

Run `npm test` on the pinned checkout, including existing calendar, natal, year-signals and movement regressions plus the new all-pairs compatibility suite. The pure pair algorithm was separately checked over 3,600 ordered pairs in a JavaScript runtime; this does not replace the full Node suite or calendar fixtures. Check installation in saju-friends and a production Next build before deployment.

- Proposed strength analysis is a separate opt-in policy: [strength-hybrid-v1](strength-hybrid-v1.md). Experimental opt-in API implemented; do not consume until the release gate is satisfied. It must not alter existing scores or select yongsin automatically.

- The separate experimental [ordinary strength v2 contract](strength-ordinary-v2.md) is conditional on ordinary-chart interpretation. No special-pattern inference or consumer migration; v1 remains frozen.

- [Interaction context and sensitivity](interaction-sensitivity-v1.md) are separate observational/diagnostic APIs. Scenario results must not replace actual ordinary-strength category.

- [Root dynamics v1](root-dynamics-v1.md) provides neutral positional and life-stage observations and possible protection/mediation paths. No effective strength or successful mediation is inferred.

- [Structural strength v3](strength-structural-v3.md) is an opt-in experimental qualitative hypothesis only; no final category or consumer migration.

- [Quantitative strength v3](strength-quantitative-v3.md) is a separate experimental sensitivity index, not a final classification. No consumer migration.

- [Multi-axis strength v1](strength-multiaxis-v1.md) exposes experimental hypotheses and separate axes, not a final category. No consumer migration.

- [Support network v1](support-network-v1.md): observation only; no effective strength or cancellation.

- [Multiaxis v2](strength-multiaxis-v2.md) is experimental; inherited detail is v1 baseline, decision is v2. No consumer migration.

- [Resource access v1](resource-access-v1.md) returns exposure-conditioned diagnostics only, not actual support or strength.

- [Route budget v1](route-budget-v1.md) is a hypothetical diagnostic, not a classifier.

- [Output capacity v1](output-capacity-v1.md) provides hypothetical accepted control and residual output, not final strength.

- [Multiaxis v3](strength-multiaxis-v3.md) is experimental and does not replace earlier policies.

- [Pattern v7](pattern-useful-element-v7.md) is an explicit experimental composition policy. A preference or secondary family is not a final pattern, useful god, or favorable element; no automatic consumer migration.

- [Pattern v8](pattern-useful-element-v8.md) is experimental mixed-month evidence. Concurrent use does not imply confirmed multiple useful gods, secondary patterns or favorable elements. Existing consumer policy remains pinned.

- [Stem force evidence / pattern v9](pattern-useful-element-v9.md) exposes per-occurrence structural evidence, not numeric strength or effective force. Prior preference and consumer policies remain unchanged.

- [Pattern v10](pattern-useful-element-v10.md) is opt-in relative evidence; evidence dominance is not force dominance, and passing the screen is not an effective action or final selection. No consumer migration.

- [Pattern outcome evidence v1](pattern-outcome-evidence-v1.md) is an explicit experimental structural subclause review; no final 성패, 相神 or consumer migration.

- [Pattern outcome evidence v2](pattern-outcome-evidence-v2.md) adds opt-in hidden and group observations; no final outcome, transformation or consumer migration.

- [Pattern outcome evidence v3](pattern-outcome-evidence-v3.md) adds secondary-role evidence and potential support loss; no final decision or pin update.

- [Pattern outcome evidence v4](pattern-outcome-evidence-v4.md) adds opt-in regulation candidates and day-strength hypothesis context; no confirmed excess, efficacy or consumer migration.

- [Pattern outcome evidence v5](pattern-outcome-evidence-v5.md) adds conditional storage/clearing evidence, without final selection or consumer pin changes.

- [Pattern outcome evidence v6](pattern-outcome-evidence-v6.md) adds position and source-scoped winter exception review without final authority or consumer migration.

- [Pattern outcome evidence v7](pattern-outcome-evidence-v7.md) adds candidate-scoped compound diagnostics, without confirmed 成敗 or consumer migration.

- [Pattern outcome evidence v8](pattern-outcome-evidence-v8.md) adds observed-route assistant dependency, not confirmed assistant selection.

- [Pattern outcome evidence v9](pattern-outcome-evidence-v9.md) adds source-scoped purity and candidate clarity evidence, without final selection or consumer migration.

- [Assistant route extension](pattern-outcome-assistant-extension-v1.md) is a separate opt-in research API; no consumer pin or authority changes.

- [Integrated outcome evidence](pattern-outcome-integrated-v1.md) is opt-in, with final-witness consistency reporting; prior public APIs and consumer pins unchanged.

- [Outcome efficacy screens](pattern-outcome-efficacy-v1.md) opt-in diagnostic API; no effective-force or selection decision.

- [Outcome decision V10](pattern-outcome-decision-v10.md) is opt-in abstention only; seven independent axes, all unauthorized, no consumer migration.


## F4 descriptive release candidate

At f5852d9011c5be194c9d9d83c04fd6293e32016e the following consumer
main snapshots were inspected without modifying their dependencies:

| Consumer snapshot | Engine pin | Distribution |
| --- | --- | --- |
| saju-friends c9aaa67f636d190bfca02b914b0ca5ee75547ba1 | 4097b81451b348040421b40895f7152ca7bf9e65 | codeload tarball, lock matches |
| rent-or-buy-kr 73fb5b4c81894784416ffb1a9121d69ba9a8b65d | 8df498cfd18d5ef364a280514ee56fdfc814be51 | 25 vendored source files |

Static named re-export comparison: all 29 legacy root names remain in
the candidate's 164 named re-exports. The additional movementV6 namespace
and all 17 of its original named exports also remain. This checks
source-level surface only, not dynamic import or behavioral parity. A
native smoke assertion for both surfaces is added to the existing
compatibility tests; actual native execution is pending.

The existing verifier already checks baseline and candidate separately in
detached worktrees. For friends it checks installed source bytes, lockfile
integrity, tests, type checking and production build. For rent it checks
pinned source blob integrity and native tests. No consumer dependency
migration is performed by verification.

Run from a clean saju-kit checkout at the intended candidate HEAD, with
both consumer repositories present locally (paths are examples):

```powershell
git rev-parse HEAD
npm run validate:pattern-outcome -- ../saju-final-validation
npm run verify:consumers -- friends ../saju-friends HEAD
npm run verify:consumers -- rent ../rent-or-buy-kr HEAD
```

Require the full summary's passed=true, unchanged clean HEAD, and both
consumer PASS receipts for the same candidate SHA. Record the actual
consumer SHAs printed by the verifier; they need not equal the inspected
snapshots, but must be reviewed if changed. Do not replace any pin before
acceptance. The worktree verifier needs network/dependency access for
friends. The execution environment used for this static review could not
resolve github.com, so no complete local clone, native suite, or actual
consumer test/build was executed here.

F2/F3 conditional interpretations are additive; final selected pattern,
formation/breakage/rescue, assistant, useful/favorable/unfavorable
elements and confirmed cross-method priority remain unauthorized. No new
scientific or independent classical outcome validation is claimed.
Independent source adjudication is mandatory before any promotion of
these decisions, but not a precondition for releasing the explicitly
descriptive contract. Retain the review protocol for a separate future
authority release. No consumer UI or scoring policy is changed.


## F5 frozen engine and explicit migration

The intended accepted engine SHA is
`bbc6d4fae918e2717c19a384465c39d7be555957`, internal package version
0.1.0. On 2026-11-29 the user reported all verification passed after
resolving a missing friends checkout and an outdated rent checkout.
Final successful receipts and their actual consumer SHAs were not
provided; this is user-reported acceptance, not a reproduced build or
an independently certified release.

Existing consumer main pins were not changed by the engine freeze.
Use the full immutable engine SHA for any later migration. For friends,
update the exact codeload dependency and lockfile together with npm,
then run its test/typecheck/build check. For rent, use the exact
`git ls-tree -r <sha> src` blob manifest, versioned vendor directory
and token replacement approach already exercised by
`scripts/verify-consumers.mjs`; verify all blob hashes and run consumer
tests before committing. Never copy a mutable checkout or merely replace
the short directory name. Neither migration enables new prediction or
selection policies or modifies UI/scoring automatically. Preserve the
prior pins for rollback. No npm publication or automatic deployment.

The supported release is the descriptive/conditional ordinary-chart
engine. Actual efficacy, special patterns, final selection and predictive
accuracy remain outside the accepted contract.


S0 follow-up: [source provenance and release readiness](source-provenance.md)
records external rights checks and the receipt inspector for the original
frozen revision. No change to consumer pins or licensing permissions.


S5: JS-only src is retained; package declarations reside under types.
Friends verification checks both trees; rent continues to copy only src.
See [package and benchmark contract](library-performance.md).


## P1-1 consumer integration review (2026-12-01)

Current main dependency files inspected:
- friends: 4097b81451b348040421b40895f7152ca7bf9e65, codeload dependency.
  Search-visible application imports use getDayPillar, getSaju, stemInfo,
  analyzeCompatibility and SajuError. Keep the root import contract
  during migration; narrow imports are optional after measured review.
- rent: 8df498cfd18d5ef364a280514ee56fdfc814be51, 25 vendored JS files.
  The adapter exposes calendar getSaju/solarTermInstant and movementV6
  including analyzeMovementTimeline. No interpretation module required.

Do not introduce interpretation or modify existing scores as part of
dependency migration. Friends retains browser-only birth input and
server-side day-pillar validation; rent retains its versioned movement
policy. A new personal analysis feature requires its own product scope.
Migration prerequisites: successful same-candidate native and consumer
receipts; actual npm-generated lockfile for friends; verified vendor
manifest and adapter for rent. Keep original pins until acceptance.
No consumer files or deployment changed in this review.

P0 engineering follow-up: consumer verifier a80f994/0e04e92,
engineering fixture af3d1ed, export parity d196192, facade composition
a37839b and documentation c0797bf. New tests are implemented but their
execution is pending; no claim of accepted additive release.

## Formation explanation session (opt-in preview)

Consumers may use the `saju-kit/service` entrypoint with `FORMATION_EXPLANATION_SESSION_VERSION`. Create one server-owned session from a validated V4 analysis input (without the internal policy). Explicitly list a frame's candidates, then list the chosen candidate's optional objectives. Pass the selected candidate and any explicitly chosen objective/effect hypotheses to `prepare`. Do not interpret candidate ordering or nativePreferred as a final choice. For a restricted result with no candidates, only the documented `unavailable` limitation-only path is permitted. Keep the prepared runtime object on the server; send only `bundle.prompt.prompt` or the statement contract as appropriate, and validate the returned response against the server-owned contract. Do not accept a client-provided contract as trusted. The session has no persistence or global cache and should not be serialized or shared between users. Existing consumer deployments remain pinned and unchanged. See [judgment quality audit](classical-judgment-quality-audit-v1.md#v61-5-소비자용-해설-세션).

V62-5 feature-freeze recommendation: the additive formation explanation session remains an opt-in preview. See [freeze gate](v41-release-contract.md#v62-5-explanation-preview-freeze-gate-2026-12-10). Use an immutable candidate SHA and the existing same-SHA release verification/consumer receipts before any migration. Current private consumer pins, H7/H8 frozen decision policies and deployed behavior are unchanged. The isolated installed smoke is a package-contract check, not a private consumer build or empirical interpretation validation.
