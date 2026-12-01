# E1 recipient and shared-resource validation — 2026-12-01

Scope: research branch only. No ordinary-pattern selection or actual efficacy rule added.

## Verified execution
Node.js v22.16.0; 71 tests, 71 passed, 0 failed. GitHub checkout failed with DNS resolution error. A minimal local tree was reconstructed from connector-read files; all executed source/test blob hashes (including the three native core dependencies) matched the branch blobs or the subsequently committed replacements. This is unit-level evidence, not full checkout/CI evidence.

| Suite | Passed |
|---|---:|
| recipient-capacity-scenario | 14 |
| element-excess-premise | 10 |
| recipient-context | 20 |
| direct-root-sharing | 12 |
| supply-path-sharing | 15 |

Reproduce from a real checkout:
```sh
node --test research/transformation/recipient-capacity-scenario.test.mjs research/transformation/element-excess-premise.test.mjs research/transformation/recipient-context.test.mjs research/transformation/direct-root-sharing.test.mjs research/transformation/supply-path-sharing.test.mjs
```

## Changes and findings
- b0496fd / 123217b: exact directed edge identity and nonblank endpoint validation; four additional regressions. Before the fix, an unrelated edge ID and empty source actor passed.
- a1d1f22 / 147fe8d: use native elementRelation to verify direction; require complete visible actor/edge coverage, even when two inventories omit the same edge; reject invalid profiles including unreferenced elements; share immutable element observations for both source and recipient. Seven additional tests.
- Direct root and indirect path sharing: existing suites passed without modification. Shared references are not independent physical resources or evidence of contention.

## Open obligations
- Native generation-excess / joint scenario, integrated-review and entire repository regression not executed here.
- Path-sharing completeness refers to the native enumerated frontier; the projection alone cannot certify a jointly truncated upstream inventory.
- Element profile strength, roots, and shared references do not establish actual excess, capacity, throughput, allocation, reception, or benefit. Keep those propositions unresolved until independently supported.
- Next: verify the full native integration and source-clause scenario suites before extending the causal/semantic policy; bind shared resource dependency scenarios to explicit conditional premises without treating references as allocation.
