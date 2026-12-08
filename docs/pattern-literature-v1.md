# V40-10 — source-scoped literature overlay

Public exports listPatternLiterature(), getPatternLiterature(id), PATTERN_LITERATURE_VERSION.
All 55 existing catalog IDs receive a separate literature review; the four original
catalogs and analysis policies are unchanged. The overlay keeps original source and
notation for compatibility, and adds a reviewed electronic witness, locator,
name attribution, Korean explanatory gloss (where a short excerpt is retained),
conditional historical evaluation, limitations and source notes. This is not
a full philological collation or verification of all classical formation rules.

Electronic texts reviewed 2026-12-08: [滴天髓](https://zh.wikisource.org/zh-hant/滴天髓),
[三命通會 卷六](https://zh.wikisource.org/zh-hant/三命通會/卷六),
[三命通會 四庫全書本 卷06](https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷06),
[窮通寶鑑](https://zh.wikisource.org/zh-hant/窮通寶鑑),
[命理約言](https://dclef.com/xuanxuedocs/命理约言/000命理约言.html),
[子平真詮 論用神](https://donglishuzhai.net/chapter/3721.html),
[論用神成敗救應](https://www.donglishuzhai.net/chapter/3722.html),
[論偏官](https://donglishuzhai.net/chapter/3752.html).
Modern source and additional edition comparison URLs live in each row.

Display rules: only attested-name permits attribution of the displayed name
to the named classical text; attested variants, context-only labels and modern
names must not be represented as exact classical names. Excerpts are short
original classical phrases with editorial Korean gloss, not copied modern
translations. No quote is fabricated where excerpt is null. Historical
evaluations are conditional; no claims about a person's fortune or formation.
Han-gu month variant, Gun-sin homonym, Mu-hwa related naming and
wealth/insufficient-killing editorial label remain distinct. The current
screen does not implement all source conditions (e.g. 水暖金溫 separated
positions or hidden Xin); downstream content must retain these limits.

The API provides knowledge only, no birth input, no analysis recomputation.
Validation: 55/55 ID coverage, original catalog provenance parity, source
attribution gates, excerpt/gloss pairing, independent returned data and
specific source ambiguity controls. No automated test proves historical
interpretation accuracy or validates predictions. [CI 47984193942](https://github.com/sngmng6506/saju-kit/actions/runs/47984193942) passed: 55/55 literature rows, 23 excerpt/gloss pairs, 24 exact-name attribution entries, 7 source notes; 2/2 targeted tests, architecture/layout 3/3 and TypeScript passed. V40-9 full regression 47982958706 passed. V40-10 full regression 47984193975 was pending when recorded.
