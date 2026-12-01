# F1 — classical development corpus v2

## Corpus and annotation
Preserve v1 unchanged. V2 rechecks its ten charts against the electronic Hua Xiang and Jia Hua witnesses, then adds five Guan Sha cases from 合官留殺格. Each record has separate formation and quality axes, certainty (explicit/contextual/ambiguous), scope (candidate/chart/pair-group), source reading anchor and witness URLs. All records are exposed development examples; none is independent gold. Electronic witnesses may share transcription ancestry. No critical print edition or calendrical birth-date validation.

- T02: relative genuineness of the combining partner does not explicitly establish a quality category; retain contextual formation reading, quality null.
- F01: explicit jiahua at chart scope, not a unique candidate verdict; four same-target pairs retained.
- F02: contextual jiahua reading, not explicit categorical quotation.
- F04: keep ambiguous, no verdict; F05: explicit transformation, no quality label.
- G01/G02: contrasting year-branch change, explicit opposite formation readings for a non-day Wu-Gui pair. Do not equate pair transformation with day-master transformation pattern.
- G03: explicit non-transformation at pair-group scope (two Ding candidates), not two independently labeled candidates.
- G04: explicit non-transformation of a non-day pair. G05: contextual retention statement, no categorical verdict.

Sources are recorded per chapter in classical-development-v2.json. No later luck-cycle outcome enters the engine. No inferred label is passed back as evidence.

## Implementation and verified execution
- 44bd88ccdf77aedb357981afb1ca19481a281cce: 15-chart dataset with provenance and scope.
- 51d77766ddf867a69ce96f4b394fda95f5b5c7f1: validation and integrated replay. Pass only literal pillars to native review; use candidate identities and targets solely for comparison. Retain literal readings, exceptions and open quality premise IDs.
- 7dcad687baf51e3d1959ef2dc8ef7d46bae43dcb: 13 tests covering data validation, full corpus replay, label/annotation perturbation, group and target coverage.
- [Run 46579770970](https://github.com/sngmng6506/saju-kit/actions/runs/46579770970), job 142411094208: 718/718 passed (705 existing + 13 new), 0 fail/skip/cancel/todo, 12255.376 ms. Exact checkout verified from log.

Native replay summary: 15 charts, 19 candidate references; 11 explicit readings (not all quality labels), 3 contextual, 1 ambiguous, 2 group-scoped; 2 explicit candidate-level non-transformation readings. All 15 charts abstain on actual formation and quality. Three explicitly genuine charts oppose the restricted literal reading. Independent gold 0, accuracy null.

`node --test research/transformation/*.test.mjs`

## Next
F2 should compare the actual native observations for the contrast groups, audit the open effective predicates, and distinguish genuine counterexamples to a restricted literal reading from evidence for an alternative rule. Do not fit rules to case IDs or use source labels to assert unknown effective predicates. Expand coverage of metal and water targets, day-participating negative cases, and separately sourced examples before held-out evaluation. No empirical validation, full npm test or consumer verification; main/public API unchanged. Documentation-only commit is not part of verified checkout.
