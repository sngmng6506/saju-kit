# V44-1 — source-faceted imagery vocabulary

Explicit IMAGERY_KNOWLEDGE_VERSION and IMAGERY_CONVENTION. 32 entries:
ten heavenly stems (celestial and terrestrial facets), twelve branches
(geographic facet), ten functional ten-god entries reused verbatim from
the existing editorial vocabulary. The classical sources are electronic
transcriptions of 三命通會卷二: [十干分配天文](https://www.shidianguji.com/book/SK1610/chapter/1kf5v6o9bwr3n),
[論天干陰陽生死](https://eluc.app/read/KR3g0042/3),
[十二支分配地理](https://www.shidianguji.com/book/SK1610/chapter/1kf5v6o9bx3qr).
Korean labels are short editorial paraphrases, not full quotations or
a full edition collation. Celestial and terrestrial facets coexist
without selecting a unique literal object. No source-based personal
prediction. Ten-god vocabulary is explicitly editorial, not attributed
to the classical text.

Public listImageryKnowledge(), getImageryKnowledge(id),
analyzeImageryKnowledge({birth,birthBasis,policy,convention,positions?}),
projectImageryKnowledge(comprehensiveResult,{policy,convention,positions?}).
Catalog access detached; unknown ID returns null. Invalid policy, convention,
positions or birth basis rejected. Natal-only. Standalone calculates
calendar once; projector uses existing pillars. Each visible/hidden
occurrence binds its exact stem and canonical day ten-god knowledge IDs.
The branch's geographic facet belongs to the physical branch slot,
not each hidden constituent. Day-self 비견 is a reference label.
Return only referenced knowledge and sources; selection is by physical
position, never a claim of negative evidence for omitted positions.
Unknown hour has unavailable slot; provisional suppresses all personal
rows. No native judgment changes or empirical claims.

Tests: catalog and source distinction, 120 charts, exact occurrence,
ten-god and source closure, all 32 catalog entries observed, selected,
partial and restricted scope, comprehensive parity. [CI 48007162407](https://github.com/sngmng6506/saju-kit/actions/runs/48007162407) passed: 120 calendar charts (10 missing-hour), 470 observed physical slots, 470 visible and 1,300 hidden occurrences, 4,010 exact knowledge references, all 32 entries observed. Catalog/source/reuse and inventory 4/4, architecture/layout 3/3 and TypeScript passed. Current inventory 12 entrypoints, 398 distinct public symbols, 114 service functions, 31 capabilities (includes concurrent palace extensions merged before this change). V43-4B revised full regression 48003928990 passed, superseding the original failed run. Current full regression 48007162731 in_progress, release audit 48007162336 in_progress at recording. No composite-image efficacy or source-wide interpretation validation.
Next V44-2: sixty pillar composite observations and separation from
nayin; V44-3: source-scoped image carrying/substitution/borrowing;
V44-4: native relationship-based composite images; V44-5: focused
whole-chart evidence. No new auspiciousness rule or complete Mangpai 象法.
