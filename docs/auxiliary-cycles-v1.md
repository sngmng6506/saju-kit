# V40-5 — integrated symbolic auxiliary cycles

Public opt-in service: analyzeAuxiliaryCycles({birth,birthBasis,policy:AUXILIARY_CYCLES_VERSION,age?,gender?,target?}).
A single request-local natal calendar calculation is shared by the four V40
module projections and existing shinsal/life-stage projections. The historical
taiyuan proxy may require an additional distinct calendar lookup. No cross-request cache.
Existing independent entry points retain their validation and output contracts;
the older auxiliary service remains responsible for native functional judgments.

The modules object retains all six original observation envelopes with their
versions, source conventions and limitations. An omitted age leaves minorLuck
null and status not-requested. Target only enables the existing gongmang
temporal projection; no automatic age, gender or time-boundary inference.
Provisional charts retain restricted module envelopes and empty cross links.
Missing hour and non-complete module statuses make the envelope partial.
Nested source alternatives may still be unavailable within a diagnostic module;
inspect their original statuses.

natalLinks reference existing target-group and stage-cell IDs and identify the
same canonical day void group instead of creating another star hit. Other void
references are structural context. derivedLinks contain paths relative to
modules, not duplicate pillars, for each available taiyuan, palace, minor-luck
or sampled transit occurrence. They report same-branch/exact-pillar natal
matches and natal-reference void/stage projections. Convention occurrences
stay separate even when their pillars match. This is not source corroboration,
a strength adjustment, void cancellation or a new judgment.

Validation: node --test research/semantic-interpretation/auxiliary-cycles-v1.test.mjs.
Tests compare complete native module envelopes on 120 complete and 120
provisional charts, verify linked IDs and derived projections, and exercise
unknown-hour, omitted options, invalid options and request isolation.
[CI 47978635728](https://github.com/sngmng6506/saju-kit/actions/runs/47978635728): 3/3 integration tests passed; 1,440 native envelope comparisons, 480 natal links and 1,432 derived occurrence links checked. All four V40 individual audits and architecture test passed. Prior full regression on 065ecd8 failed only the layout inventory (unlisted gongmang document; 3,876 passed, 1 failed, 1 skipped). Both V40 contracts are now catalogued; full regression on the corrected commit remains pending.
