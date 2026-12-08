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
partial and restricted scope, comprehensive parity. CI pending.
Next V44-2: sixty pillar composite observations and separation from
nayin; V44-3: source-scoped image carrying/substitution/borrowing;
V44-4: native relationship-based composite images; V44-5: focused
whole-chart evidence. No new auspiciousness rule or complete Mangpai 象法.
