# F4-1 — frozen operational policy v1

## Decision
Stop adding generic unresolved assumptions. Introduce a separate research prediction entry, predictOperationalTransformation({saju}), consuming only native integrated chart observations. The diagnostic engine retains its original null actual-effect fields and decisionAuthority=false. No caller-supplied adoption/effect premise, label, case ID or annotation influences prediction. These are predictions of textual judgments, not established actual transformation or empirical outcomes.

## Fixed policies (do not tune on the next evaluation corpus)
1. Restricted original-note reading (existing literal predicates). Source: https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/ and https://guoxue3000.com/tw/books/378/chapters/51 . A fully matched day-participating reading predicts transformed/genuine. Failed condition is abstention, not non-transformation. Retain the existing emended Jia reading and restricted Chen/season/competition interpretations. No Jiahua prediction.
2. Ren Guan Sha non-day summer Wu-Gui local proxy. Source: https://www.guoxuemeng.com/guoxue/548932.html , 合官留殺格, especially the Chou/Si contrast and Gui-Hai example. This is a development hypothesis derived from exposed examples, not a universally stated classical rule. Scope: adjacent uncontested non-day Wu-Gui, Si or Wu month. Gui's own uncontested water principal, or moist earth with observed water slot and uncontested substantial metal slot, predicts non-transformation. Own uncontested fire principal without local water predicts transformation. Otherwise abstain. The local proxy does not solve actual access, remote roots, climate efficacy or global resource balance. No quality label. The rule is defined by observed features, not case identities, but its origin in exposed cases prevents independent validation on those examples.
3. Unknown hour: abstain. Preserve distinct source reports; no priority or automatic conversion from failed readings. No production authority.

Freeze code at 66bebff3fe69c979cb5379286e997d4981b63a65 (policy) and 4a6e2ef15df879c41749d8a7fd683776f777128b (tests) for F4-2. New evaluation cases must be separately collected, with source labels recorded before running the frozen policy. Exclude development duplicates and closely related source examples from the independent evaluation set. Report coverage and agreement conditional on prediction separately, per axis and policy. Do not tune rules after seeing evaluation labels and then describe those cases as held out. A collection of new cases from classical texts is a held-out textual evaluation, not empirical validation of astrology.

## Observed development replay
15 development-exposed charts. Only explicit candidate-level, axis-labeled references enter the corresponding metric. Group, contextual, ambiguous and unlabeled-axis rows do not enter the denominator. Formation: eligible 8, predicted 5, abstained 3, agreed 5, disagreed 0; coverage 62.5%. Quality: eligible 5, predicted 1, abstained 4, agreed 1, disagreed 0; coverage 20%. Conditional agreement 5/5 and 1/1 is descriptive only, not a general accuracy estimate.
Formation predictions: T03 and F05 transformed via literal rule; G01/G04 not-transformed and G02 transformed via local proxy. T01/T04/T05 abstained. T03 genuine agrees; F05 predicted genuine but quality is unlabeled and excluded from quality metric. F03 Jiahua remains abstained. G01/G02/G04 are hypothesis-development cases, not independent confirmations.

## Verified execution
- Policy commit 66bebff3fe69c979cb5379286e997d4981b63a65.
- Test commit 4a6e2ef15df879c41749d8a7fd683776f777128b.
- [Run 46583294206](https://github.com/sngmng6506/saju-kit/actions/runs/46583294206), job 142422935773: exact checkout SHA verified; 771/771 passed (762 previous + 9 new), zero fail/cancel/skip/todo, 26440.758 ms; OPERATIONAL_V1 log records metrics. Native Node.js 22.16.0, node --test research/transformation/*.test.mjs.

## Next
F4-2: independently select and annotate source-attributed cases, especially explicit non-day pairs and metal/water or Jiahua cases; freeze labels and assess v1 unchanged. If coverage is low, report it rather than relax gates. No full repository npm test or consumer regression; main/public API unchanged. Documentation commit is not counted as a tested checkout.
