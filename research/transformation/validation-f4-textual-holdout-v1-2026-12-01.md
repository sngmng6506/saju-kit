# F4-2 — frozen operational v1 textual evaluation

## Protocol
Freeze policy and all existing implementation at 4a6e2ef15df879c41749d8a7fd683776f777128b. Source-first extraction from Shen Feng Tong Kao (從化格), San Ming Tong Hui (化象), Xu's Zi Ping Zhen Quan commentary (論十干合而不合), and a different Ren commentary passage. Record chart, source-attributed label and exclusions before running policy. Dataset commit 0682c7317286caefcee30b18588b2c1a07bbfafe. Electronic witnesses recorded in classical-holdout-v1.json; transcription witnesses may share ancestry. No assertion of blind selection, random sampling, complete literature coverage, or prior-exposure audit outside the 15-case development corpus. Not empirical gold.

14 collected; 5 explicit candidate-level canonical-target formation labels eligible. Exclusions (primary reason): 4 group labels, 1 unclear label, 2 alternate targets, 1 transcription/group issue, 1 development near-neighbor. Require more than one changed pillar relative to every development chart. H12 (Xu quoting the Si/Wu case with Geng-Yin hour) is one pillar away from G02 and excluded, not treated as external confirmation. Group labels are not assigned to individual pairs. Alternate-target claims cannot be scored as canonical-target negatives. No explicit eligible quality labels; quality metric undefined.

## Results
| Case | Pillars | Source formation | Frozen prediction |
|---|---|---|---|
| H03 | 甲戌 丁卯 壬寅 甲辰 | transformed | transformed |
| H06 | 己未 丙寅 丁巳 壬寅 | transformed | abstain |
| H08 | 甲子 丁卯 壬申 乙巳 | not-transformed | abstain |
| H10 | 甲戌 甲寅 癸巳 戊午 | transformed | abstain |
| H14 | 乙未 庚辰 戊辰 丙辰 | not-transformed | abstain |

Formation coverage 1/5 (20%), 1 agreement, 0 disagreements, 4 abstentions. Agreement conditional on prediction is 1/1, not general accuracy. Exposed development coverage was 5/8 (62.5%); comparison is descriptive because source and target distributions differ. H03's quality prediction is unlabeled and not scored. No eligible non-day summer Wu-Gui case; local proxy remains untested outside development. No independent test of jiahua or quality. Low coverage is a substantive failure to meet a broad classification goal, not evidence of high accuracy.

## Verified execution
- 0682c7317286caefcee30b18588b2c1a07bbfafe: label/exclusion freeze.
- bee51c800f40dfb276987b73ddef54321d4bb80d: validation and replay.
- d72117c6af6436b5c52e5e3ba0cadb8ad71acc21: 9 tests.
- GitHub compare from frozen policy checkout confirms ONLY 4 added files (prior freeze documentation and the three new evaluation files); existing implementation unchanged.
- [Run 46583936096](https://github.com/sngmng6506/saju-kit/actions/runs/46583936096), job 142425073187, exact checkout verified in log: 780/780 passed, zero fail/cancel/skip/todo, 18008.870 ms. Native Node.js 22.16.0: node --test research/transformation/*.test.mjs.

## Next
Do not tune v1 to this holdout and call it held-out again. Retain the frozen results. F4-3 should establish whether expanded source-scoped rules can address competition/group-level semantics, month conditions and target injury before proposing v2. H06/H08/H10/H14 can become development cases only after explicitly reclassifying this evaluation set; reserve a fresh corpus for v2. Need explicit quality labels and distinct non-day Wu-Gui observations, not more generic unresolved gates. No empirical validity claim, no full repository or consumer regression. Main/public API unchanged. Documentation-only commit is outside tested checkout.
