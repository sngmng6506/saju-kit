# Interpretation narration v1 — traditional-first, natural Korean naming

`analyzeInterpretationNarration(input)` returns the previous interaction packet plus `narration`. The comprehensive API opts in with `includeInterpretationNarration:true` and enables its dependencies. Explicitly disabling a dependency is rejected. All native results and existing V20/V21.2 policies, catalog IDs, source labels and attribution flags are unchanged.

## Two-stage rendition

1. Establish day stem, month command and preliminary classification; discuss formation and remedy conditions, strength and useful-element methods without forcing a conclusion.
2. Integrate connected surface structures into paragraphs using exact occurrence/edge/cycle evidence. Surface groups are connected components, not rankings or independent strength claims. Keep latent context, named observations and temporal conditions separate. Profiles retain every selected V20 claim once.
3. Render the traditional account in natural Korean for non-specialists without adding a new judgment. Do not translate each ten-god term into stock psychological or job-related keywords. Avoid pairwise combination tables as the main reading.

The packet contains instructions and evidence pointers, not generated natural-language text. The consumer must use `narration.features[].displayName` and `narration.terms[].displayName` instead of legacy labels in the main reading. A broad-context feature is covered as an ordinary observation rather than promoted as a rare specialty; required coverage is unchanged. Interaction pointers resolve against the interactions packet and brief pointers against the brief. No model calls or semantic text validation.

## Terminology

`listInterpretationTerminology()` reviews all 55 catalog entries against the existing selective literature audit. The output separates descriptive Korean, conventional functional notation and source-attested names. Existing familiar functional labels such as 관인상생 are retained even when the exact source name is not attested; the source attribution flag remains false. The Korean naturalness choices are editorial, not a quantitative usage-frequency survey.

- 신금락수: the [滴天髓 辛金 passage](https://zh.wikisource.org/zh-hant/滴天髓) says 樂水之盈 in the context of earth and temperature; the catalog's four-character label is editorial. Display 신금 일간이 수를 만난 구조. No assertion that water is always favorable.
- 강휘상영: the existing review attests a modern Japanese example, not direct classical name attribution. Display 병화와 임수가 함께 드러난 구조.
- 화금주인 and 화토협잡: [三命通會 卷六](https://zh.wikisource.org/zh-hant/三命通會/卷六) includes the actual headings 火金鑄印 and 火土夾雜. Preserve the source name in metadata; the current mere-presence screen is broad, so the main reading uses 화와 금이 함께 있는 구조 / 화와 토가 함께 있는 구조. No formation claim.
- Other editorial names use direct Korean descriptions, including seasonal-stem conditions. Attested variants remain distinct from verbatim classical names.

Source checks concern the electronic texts and the existing literature review, not complete edition collation or verification of Korean usage. No new doctrine or effective judgment is introduced. No consumer migration is automatic.

## 정밀 행운 문장 (opt-in)

종합 API의 `preciseTemporalTargets`를 사용하면 계산된 v2 행운의
[정밀 통변 문장](comprehensive-chart-v1.md#정밀-행운-통변-문장)이 추가된다.
`preciseTemporalFramePointers`는 종합 응답의 `/modules/preciseTemporalNarration/frames`를
참조한다. 독립 `analyzeInterpretationNarration`도 이 경우 동일한 `modules` 근거를
반환한다. 기존 원국 패킷의 claim / profile 계약은 변경하지 않는다.
문장 생성은 규칙 기반 편집이며 LLM 통변이나 전문가 검증은 아니다.
