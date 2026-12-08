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
Missing hour and unavailable requested evidence make the envelope partial.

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
Counts and full regression remain pending until executed.
