# V40-7 — seasonal stem combinations

Independent version `seasonal-stem-patterns-v1-preview` adds 14 source-scoped
Qiongtong Baojian screens across all ten day stems. Four names are attested
classical phrases (寒谷回春, 天和地潤, 君臣慶會, 水暖金溫); the others
are editorial content labels. Do not attribute editorial names to the book.

Source URLs and section locators accompany every entry. The source for
寒谷回春 uses 十一月乙木; some Xu commentary editions place the clause
in 十二月. The implementation follows the linked text only. No automatic
merging of editions. The original named-patterns-v1 catalog stays at 13.

The visible day, seasonal month branch, and additional stems must all match.
A negative requirement (no visible Gui in the Han-gu case) records literal
presence/absence/unknown separately from expected absence. With a missing
hour, a missing global stem is unknown, never a confirmed absence. Presence
of contextual stems is not proof of obstruction or benefit. The three-stem
Geng-You screen omits the additional Bing condition as unresolved, explicitly
not a full classical prescription. All unimplemented qualitative conditions
remain visible. Provisional charts expose no observations.

Public service exports: listSeasonalStemPatterns(), getSeasonalStemPattern(id),
analyzeSeasonalStemPatterns({birth,birthBasis,policy:SEASONAL_STEM_PATTERNS_VERSION,includeNonMatches?}).
Uses the V40-6 shared screen but separate catalog and policy. No native
judgment override or empirical prediction.

Validation: node --test research/semantic-interpretation/seasonal-stem-patterns-v1.test.mjs
(14 positive controls and 42 negative controls, 240 calendar charts, partial
and provisional gates, legacy catalog size). [CI 47981439013](https://github.com/sngmng6506/saju-kit/actions/runs/47981439013) passed: 240 calendar charts, 3,360 reviews, 7 structural hits, 13,200 clause checks, 240 restricted charts. Combined V40-6/7 tests 7/7, architecture/layout 3/3, TypeScript passed. V40-6 full regression 47980210768 passed; new full regression 47981438960 was pending when recorded.
