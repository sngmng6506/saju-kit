# V40-6 — named classical patterns and stem imagery

The initial catalog contains 13 source-scoped entries: five headings from
[三命通會 卷六](https://zh.wikisource.org/wiki/三命通會/卷六), one attested
phrase and six editorial labels based on stem passages of
[滴天髓](https://zh.wikisource.org/zh-hant/滴天髓), and the modern
[江睴相映 convention](https://sihoin-waraku.hateblo.jp/entry/2019/05/13/143309).
Editorial names are not claimed to be historical names. Modern imagery is not
attributed to a classical source. The summaries avoid literal predictions.

Public service exports: listNamedPatterns(), getNamedPattern(id),
analyzeNamedPatterns({birth,birthBasis,policy:NAMED_PATTERNS_VERSION,includeNonMatches?}).
Each catalog variant explicitly identifies its observable screening clauses,
context clauses and unimplemented qualitative conditions. Stem clauses use
visible stems only, element clauses use surface stem and branch elements
rather than hidden stems or effective force. Day-stem restrictions and stricter
source-specific day/month/hour screens are retained. These screens are
implementation subsets, not necessary or sufficient rules for the entire text.
For example, the wood-fire and earth-water chapters include further variants
that are not covered by the first screen. Presence of a contextual factor is
not a determination of obstruction. No source adjudication or strength override.

Missing hour makes relevant absent witnesses unknown; provisional charts
return no observations. Default output includes structural matches and
undetermined candidates. Set includeNonMatches for the full inventory.
All actualFormation and actualOutcome fields remain null. A structural
match must not be presented as confirmed classical formation or real fortune.

Validation: node --test research/semantic-interpretation/named-patterns-v1.test.mjs.
Catalog integrity, constructed positive/negative/unknown controls and
120 calendar charts. [CI 47980210727](https://github.com/sngmng6506/saju-kit/actions/runs/47980210727) passed: 1,560 pattern reviews, 257 structural hits, 3,644 resolved occurrence witnesses and 120 restricted charts; 3/3 targeted tests, architecture/layout tests and TypeScript passed. Prior V40-5 corrected full regression 47978786748 passed; full regression for this new policy remains pending.
