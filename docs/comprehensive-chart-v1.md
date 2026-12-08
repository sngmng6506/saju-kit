# V41-2 — comprehensive single-chart API

`analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION,...options})`
from `saju-kit/service`. Three existing envelopes: unified (natal judgment,
methods, compound, domains, auxiliary and multiple reference perspectives,
optional sampled temporal timeline), cycles (nayin, taiyuan, ming/shen gong,
minor luck, multi-reference void, stars and life stages), classicalPatterns
(55 source-scoped patterns plus literature).

One request-local V12 preparation captures methods and compounds.
The unified structure and reference projections reuse the same natal chart;
cycles and classical projections also reuse it. Derived date calculations
and temporal calculations remain distinct. Prior API contracts unchanged.
No public prepared-state input or global cache.

Options: targets (1–120 chronological samples) for unified timeline;
cycleTarget for an independently explicit gongmang temporal sample; age
(1–120 traditional ordinal) for minor luck; gender (남/여) and
kinshipConvention (classical-male-chart/classical-female-chart) optional;
referencePositions, referenceDetail, classicalFormat and includeNonMatches.
Neither date, gender, age nor convention inferred. Reject ambiguous target.
One convention applies to both unified reference and synthesis.

Module statuses are retained, not voted or merged into a new judgment.
Envelope status is restricted for provisional basis, partial for missing hour
or partial cycles/classical module, otherwise diagnostic (coverage only,
not a verdict on native judgment or temporal completeness).
Provisional neutral chart structure in unified is intentionally retained
exactly as its earlier contract; classical observations and derived links
are restricted. Separate pair, time exploration, movement, education,
source comparison, flow and detailed palace APIs remain independently callable.
No claim of effective formation or personal outcomes. No raw birth object echo.

V41-3 will reduce cross-module duplication and expose topic evidence without
dropping adverse/alternative evidence. Here all original module envelopes are
retained verbatim for parity. Timing is exploratory, not an SLA.

Validation: 24 calendar cases including partial/provisional, lunar and Tokyo,
explicit age and temporal samples; three public-module comparisons per case,
invalid input and no implicit target tests. CI pending.
