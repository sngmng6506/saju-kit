# Transformation research — handoff and release boundary

Status as of 2026-12-01, audited checkout bfd8fc5ae63e42c0a62a4a759092bd4c2386740d. Research branch only; main remains the ordinary-chart implementation. The v5 textual hypothesis policy is frozen, not an authoritative transformation engine. Stop source-specific rule expansion and do not promote outputs into natal element, strength, pattern, useful-element, transit or compatibility decisions.

## Reproduction map

| Concern | Artifact |
|---|---|
| Original research contract | ../../docs/research-h7-transformation-contract.md |
| Frozen policy | operational-policy-v5.mjs (348a0b4730ddec50bd0e7f647af2619afd2f8527) |
| Source/data integrity | frozen-v5-source-manifest.json; frozen-v5-contract.test.mjs |
| Known exposure | frozen-v5-exposure.json (178 records / 108 charts) |
| Exposed evaluation | frozen-v5-exposed-snapshot.json |
| New-author modern evaluation | modern-holdout-v5.json; frozen-v5-modern-snapshot.json |
| Research decision | validation-f4-final-research-decision-2026-12-01.md |
| Internal diagnostic boundary | internal-diagnostic-v1.mjs; internal-diagnostic-v1.test.mjs |
| Public isolation | internal-diagnostic-integration.test.mjs |
| Actual timing records | frozen-f5-diagnostic-benchmark.json; frozen-f5-observation-reuse-benchmark.json |
| Temporary reuse experiment | observation-reuse-experiment.mjs; observation-reuse-experiment.test.mjs |
| Expanded parity | observation-reuse-full-parity.test.mjs |
| Final static audit | validation-f5-final-architecture-audit-2026-12-01.md |

## Confirmed evidence

- Exposed formation: 26 agreements, 0 disagreements, 9 abstentions; quality: 3 agreements, 0 disagreements, 4 abstentions. These are development-exposed records.
- Modern fresh canonical Jia-Ji textbook set: 1 agreement, 3 disagreements, 6 abstentions out of 10 eligible; v4 and v5 identical. Neither empirical nor all-element validation. 0 agreements among 7 negative labels. No production classification authority.
- Internal diagnostic: disabled by default, isolated from package exports; actual transformation, quality and pattern remain null. 987-test isolation/measurement run 46599010021 passed. Selected existing analysis results unchanged.
- Reuse experiment: 990/990 tests passed (46599584950). Seven profiles, full-object equality, 5 -> 1 integrated observations per request. Paired 21 samples/mode, mean 634.48 -> 137.23 ms (78.37% reduction); experimental, not deployed.
- Static audit: all 593 manifest blobs match. No existing production source, package exports or type changes.
- Extended parity: 991/991 tests passed (run 46599899771, job 142478198040). 191 records deduplicated to 121 complete and 108 partial inputs; all 229 full returned objects identical, 1,145 observation requests served by 229 native computations, zero blocked results. See frozen-f5-observation-reuse-parity.json. This proves equivalence on the evaluated inputs, not universally. Audit-only follow-up run 46600208022 is not required for this measured result.

## Local verification

From repo root on Node 22.16.0 (CI version):

```sh
git switch research/h7-transformation-contract
node --test research/transformation/frozen-v5-contract.test.mjs
node --test research/transformation/modern-holdout-v5.test.mjs
node --test research/transformation/internal-diagnostic-v1.test.mjs research/transformation/internal-diagnostic-integration.test.mjs
node --test research/transformation/observation-reuse-experiment.test.mjs research/transformation/observation-reuse-full-parity.test.mjs
node --test research/transformation/*.test.mjs
```

Full parity is computationally costly. Test runner concurrency affects timings; do not compare these measurements with production SLA. The import-redirection experiment is for isolated tests only, not a runtime loader or deployable architecture. Full npm release suite and real consumer checkouts were not run in this research closeout.

## Closeout

The current research cycle is closed at the internal diagnostic boundary. The frozen v5 policy is unchanged; the observation-reuse experiment is not deployed. No main merge or service rollout. Further work requires a new research goal or a concrete internal workload.

## Resume conditions

1. Extended parity evidence is archived. If future regression occurs, preserve the failing case; no new policy changes merely to pass an engineering test.
2. If generalization research resumes, first specify a transferable relative-force/interaction sufficiency model rather than a new rule per known case. Freeze and evaluate on new independent source material, all five targets, positive and negative judgments and explicit quality labels where available. Preserve incompatible school readings.
3. Only with a concrete internal workload consider permanent request-owned immutable observation injection, separately versioned and parity-tested; no persisted temporary rewrite or process-global cache.
4. User-facing release requires separate consumer, performance, provenance, wording/access and authority review. No main merge or release is authorized by this handoff.

No open-ended accuracy or performance target is claimed. This research cycle has produced reusable observation/argument contracts and a limited diagnostic; it has not solved effective transformation classification.
