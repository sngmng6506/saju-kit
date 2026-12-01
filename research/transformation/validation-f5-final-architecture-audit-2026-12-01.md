# F5-2d — measured reuse and final research boundary audit

Verified seven-profile experiment at ea9d7d3dfd047043d2aa187ab92aed47aa2fe2b1: CI 46599584950/job 142477133948, 990/990, 164163.770244 ms. Full returned v5 object parity, five native computations without reuse vs one with reuse, request isolation after exceptions and nested-request rejection passed on seven profiles. Paired warm synchronous timings (21 per mode, Linux Node22.16.0, concurrent CI): mean 634.48 -> 137.23 ms (78.37% reduction, 4.62x ratio); p50 658.56 -> 145.76 ms; p95 898.65 -> 195.39 ms. Archive raw timings in frozen-f5-observation-reuse-benchmark.json. This is not a production benchmark; no latency SLA, no cold start or concurrent service workload measurement.

## Static repository audit at 0fdfa02791c9e19c8136c0d85e370f5bec3fb3c7

- Frozen v5 manifest: 593 Git blob identities checked against current tree; zero mismatches.
- Changes from frozen v5 policy commit 348a0b4730ddec50bd0e7f647af2619afd2f8527: 23 files, all research/transformation/.
- Main head 3c57e8a249410510c52e7702b307fa4721b1be59. Compare main to research: 255 changed paths; only two outside research/transformation/ (.github/workflows/transformation-research-validation.yml and docs/research-h7-transformation-contract.md), both additions. No src/, package, type or public entry changes.
- Previously verified isolation suite 987/987 (46599010021): public static ESM closure, selected facade output parity, calendar and compatibility parity, default disabled, no production authority. Not a complete consumer checkout or full npm suite.
- Extended full known-chart parity run 46599899771 still pending at audit; record conclusion separately. Do not conflate seven-profile success with exhaustive equivalence.

## Decision

Performance bottleneck is demonstrated on these profiles; request-owned observation sharing is a justified design if actual internal usage warrants implementation. Do NOT ship temporary source-rewriting harness or refactor frozen v5 in place. The engine remains an opt-in, read-only research diagnostic, not a public classification service. The independent modern textbook batch was 1 agreement / 3 disagreements / 6 abstentions; all negative labels lacked agreement. Computational speed cannot repair this limitation. The permanent provider extraction and consumer integration remain deferred, not completed. Stop adding narrowly fitted rules or performance experiments after full parity evidence is archived unless new research goals or internal workload justify it. No automatic release, main merge, or authority transfer.
