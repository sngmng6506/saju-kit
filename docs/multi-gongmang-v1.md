# V40-4 — multi-reference xun void (preview)

Source: [三命通會 卷三 論空亡](https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/046/).
The six ten-pillar xun each omit two branches. The text also discusses year/day
mutual void and multiple distinct void conventions. This module implements only
the two-branch xun rule; month/hour anchoring and other mutual pairs are explicitly
structural extensions, not independently source-validated interpretation policies.

Public service exports: `lookupXunVoid(pillar)`, `analyzeMultiGongmang({policy:MULTI_GONGMANG_VERSION,birth,birthBasis,target?,gender?})`.
The canonical day rule reuses the existing shinsal calculation. Each reference
has three directed target cells, and six unordered pairs preserve both directions.
Missing positions are null (unknown), never false; provisional charts expose no
reference or temporal observations. Optional target follows existing temporal
context policy and reports all four layers, even when daeun is unavailable.
Contacts report direct void branch membership plus same-branch and existing
pair relation types to actual natal void occurrences. No cancellation, filling,
amplification, favorable outcome, strength, or role removal is inferred.
Identical xun references are not independent evidence. No minor-luck projection,
other named void variants or school selection in this version.

Validation: `node --test research/semantic-interpretation/multi-gongmang-v1.test.mjs`.
Checks all 60 pillars, 120 real charts against legacy day observations and
independent xun rows, 1,440 directed cells, 720 mutual-pair checks,
1,920 temporal cells and restricted/missing cases. [CI 47977948925](https://github.com/sngmng6506/saju-kit/actions/runs/47977948925) passed 3/3 tests on 065ecd8; observed counts match the above (120 restricted charts), zero failures. Full release regression was still running at verification time. No empirical claim and no consumer pin migration.
