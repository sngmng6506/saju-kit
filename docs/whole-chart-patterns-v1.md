# V40-8 — whole-chart named structures

14 entries in a separate policy, whole-chart-patterns-v1-preview.
Sources: [三命通會 卷06](https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷06)
(天元一氣, 兩干不雜, 天地德合, 四位純全) and
[命理約言 看一行得氣法・看兩神成象法](https://www.suanzhun.net/dianji/mingliyueyan/928.html).
Classical headings and phrases are distinguished; the three 四位純全 labels
are explicit subtypes. No claim of exhaustive coverage or historical outcomes.

Structural checks: same four stems, branches or pillars; strict A-B-A-B
alternation; stem combination and six-harmony on the same pair; three four
branch sets; exact two surface elements with four characters each; five
day-element-matched complete directional or three-harmony branch sets.
Earth uses all four storage branches for structural match; two or three
distinct storage branches are separately marked review-candidate per source.
The two-element screen distinguishes the four pairs explicitly illustrated
in the text from other 4:4 pairs. Hidden admixture and structural review
reuse observeMingliFormation for complete charts. No rewrite of the existing
formation research or native judgment. All actualFormation fields null.

For absent hour, evaluate logical completions over the 60 valid pillars
(not necessarily feasible birth-hour pillars). All/none/mixed structural
matches give structural-match/not-matched/undetermined, with the separate
earth review candidate. This is conservative; no inferred time. Provisional
charts have no observations. Exact same pillars imply the two same-layer
patterns; links mark shared evidence instead of independent confirmation.

Public API: listWholeChartPatterns(), getWholeChartPattern(id),
analyzeWholeChartPatterns({birth,birthBasis,policy:WHOLE_CHART_PATTERNS_VERSION,includeNonMatches?}).
Validation: 14 positive and 14 negative controls, 240 calendar charts, 24
logical hour-completion panels, native formation parity. Counts pending CI.
