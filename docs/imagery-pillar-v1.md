# V44-2 — sixty-pillar composition and Nayin imagery

Separate version PILLAR_IMAGERY_VERSION, explicit IMAGERY_CONVENTION.
Public listPillarImagery(), getPillarImagery(text: Korean canonical pillar),
analyzePillarImagery and projectPillarImagery. Unknown/noncanonical text
returns null. All 60 legal pairs use native lookupNayin, hidden stems,
life stage and directed elemental relations. V44-1 vocabulary reused;
calendar once via imagery knowledge, no native judgment rerun.

Three distinct scopes: surface stem/branch composition (editorial
five directional relation labels, not 60 independently attested
named images), own-pillar life stage and hidden constituents including
exact/same-element roots and seat-relative ten gods, and Nayin imagery.
The 30 Nayin descriptions and themes are short Korean paraphrases of
[三命通會 卷一 論納音取象](https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v6hfwxnaq)
and [parallel electronic text](https://xuannova.com/zh-hant/library/sanming/9).
Source spelling retained separately from native names (e.g. 井泉水
vs 泉中水, 金泊金 vs 金箔金); not a full edition collation. Six branch-pair
phases are source-inspired natural metaphors, not ages or native 12 stages.
Opposite pillar/image IDs link the catalog comparison (index +30 / pair
+15), not observed natal clashes. No inferred efficacy or personal fate.
Nayin element never replaces the surface or hidden elements.

Natal projection returns original V44-1 knowledge, slots referencing
unique selected entries and Nayin images. Seat-relative gods and
canonical day-relative gods are distinguished for every hidden occurrence;
do not count the former as additional natal ten gods. Missing hour stays
unavailable; provisional suppresses all personal rows; selection not
negative evidence. Public catalog intentionally independent of birth.
Only observed entry/image IDs are included; opposite IDs are catalog
references, resolvable by listPillarImagery, not packet-local dependencies.

Tests: exhaustive 60 pairs/30 descriptions, native parity, aliases,
phase/opposite IDs, 120 calendar cases, bindings, selection, projection
and restrictions. [CI 48009737316](https://github.com/sngmng6506/saju-kit/actions/runs/48009737316) passed: all 60 legal pairs and 30 Nayin descriptions, four native/source spelling variants, 33 pairs where Nayin differs from both surface elements. 120 calendar charts (10 missing-hour), 470 slots, 1,300 hidden occurrence bindings, 861 seat-relative versus canonical ten-god differences, all 60 pillars and 30 images observed. Targeted/inventory 7/7, architecture/layout 3/3, TypeScript passed. Inventory 12 entrypoints, 407 distinct symbols, 120 service functions, 33 capabilities (including concurrently added palace transit APIs). Previous V44-1 full regression 48007162731 and release audit 48007162336 passed. V44-2 full regression 48009737324 in_progress, release audit 48009737134 in_progress at recording. The earlier main lease was rejected before writing due to concurrent palace transit changes; new commit based on current main preserves those APIs. No historical validation of each editorial composition or actual outcome. Next V44-3 image carrying/substitution/
borrowing only with documented source conditions.
