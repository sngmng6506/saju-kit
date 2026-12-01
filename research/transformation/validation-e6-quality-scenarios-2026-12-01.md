# E6-3 — source-scoped quality arguments

## Source review (2026-12-01)
Electronic witnesses inspected:
- https://zh.wikisource.org/wiki/滴天髓闡微 (六親論・十五、假化)
- https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/049/
- https://taoly.app/library/bazi/di-tian-sui-chan-wei/051/
- https://guoxue3000.com/tw/books/378/chapters/51 (化象)

The commentary's jiahua discussion describes multiple patterns, not a fractional degree of transformation. Select only three relatively unambiguous motifs: deficient transformed element with qi-less day master; effective original day-master support in a combined/transformed context; injury to the transformed qi in a combined/transformed context. Retain distinct candidate/source-scoped assumptions, including a shared combined-context premise for the latter two. Do not infer those effective predicates from occurrence counts, structural roots or failed maintenance gates. Omit the remaining motifs in this pass: the genuine partner/isolated day master motif overlaps other readings and needs contextual interpretation; root-related phrases require witness/edition review. The Ding-Ren spring example describes rootless Ren and wood feeding Ding so Ding does not follow Ren into wood. Model it as a case-specific non-transformation argument only, not a universal rule; the same chapter discusses jiahua and possible later change, so no exclusive classification follows from this case. Electronic witnesses are not an independent critical edition comparison.

## Implementation
Restricted original-note genuine argument uses the existing literal conjunction but requires its own explicit quality adoption assumption, distinct from formation adoption. Each selected commentary motif has its own adoption premise, and all unobserved effective predicates are explicitly conditional. Only clean support enters the existing source-specific quality evaluator; opposed route does not oppose a quality axis, and conflicting arguments retain their own signs. Cross-reading tension is surfaced without majority voting. Legacy axis partial denotes jiahua in this module, not quantitative partial transformation. Maintenance reports and counterfactual outcomes are not input evidence. No actual transformation, no classification, open coverage. Integrated baseline supplies no premises.

## Verified execution
- f3c062fef303ac1c7538b7fe3d3d36f3e2fbf709: quality scenario evaluator.
- d25811019f4217fde89a633360f5e6ca61e5d8eb: 18 new tests.
- b45efb6414d9f0c0a4f0f147de3c0e23b1681ff8: baseline integration.
- 6e9434bd9fdab75721e88ece03cbe0a55e57bc88: integrated assertions.
- [Run 46579177079](https://github.com/sngmng6506/saju-kit/actions/runs/46579177079), job 142409121807: exact checkout verified, native Node.js 22.16.0 runner, 705/705 passed (687 existing + 18 new), 0 fail/skip/cancel/todo, 8896.329 ms.

`node --test research/transformation/*.test.mjs`

## Remaining work
Before proposing release or automatic classification, compile source-attributed classical chart cases, distinguish source-author labels from modern inferred labels, preserve explicit counterexamples and edition ambiguity, and audit which effective predicates can actually be supported by the present observation engine. Avoid circular labeling from the same textual rules used for prediction. No new empirical outcome validation, repository-wide npm test, or consumer verification. Main/public API unchanged. Documentation-only commit not included in the verified checkout.
