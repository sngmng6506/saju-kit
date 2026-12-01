# E3-3b / E4 groundwork — conditional control relief

## Implementation
Reuse native interposition source policies rather than adding new textual rules. Bind exact visible natal control and native mediation/protection paths, preserve unassessed candidate IDs, and distinguish the threatened control edge from relief-operation legs. Require separate premises for leg operation, source-specific context where applicable, explicit opposition to obstruction, and sufficient relief. A route model or source match is not proof of actual relief. Unmatched and unassessed routes keep coverage open; all failed known routes do not prove residual injury. Actual control, relief, residual injury and reverse operation are not established.

## Executed
Fixed commit a6bfbdbca16c49e4596a684fa69e8626374b6f26. Nineteen original source/test modules fetched via GitHub connector and executed in V8 with a lightweight static import/reexport loader, synchronous assertion adapter and JSON cloning of plain fixtures. Real native interposition and argument evaluators were used. 113/113 passed: 23 new relief tests, 29 operation, 15 shared action context, 20 recipient context, 26 resistance. Relief source blob 809d089049f34298b01af36d63d7f49b7639deab; test blob 603b5f8c6fc210ceede1f0af5d0ee898e1577f63.

```sh
node --test research/transformation/control-relief-scenario.test.mjs research/transformation/control-operation-scenario.test.mjs research/transformation/action-element-context.test.mjs research/transformation/recipient-context.test.mjs research/transformation/control-resistance-scenario.test.mjs
```

## Boundaries
Native route reports in the new suite are constructed fixtures, not full natal-derived diagnostics. Natal adapter integration (ee295e2) and added native integration assertions (483a8f4) were not executed here. This is not a standard Node test runner or full repository regression. Leg-operation and source-operation assumptions are currently separate scoped predicates; they are not automatically equivalent. E3-4 must compose control-operation and relief without allowing contradictory assumptions or inferring residual injury from absent relief. Source-adverse and target-injury conditions do not prove actual injury or reverse operation. No empirical efficacy or main/public API change.
