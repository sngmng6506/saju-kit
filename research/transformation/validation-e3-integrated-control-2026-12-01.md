# E3-4 — integrated control and relief scenario

## Design
One explicit edge-scoped control source-operation premise supplies both the direct control owner and the same control edge when it serves as a protection leg. The integrated entry exposes a canonical ID and maps it to the standalone relief owner's legacy ID. Supplying the legacy alias, or both names, is rejected. This is a scoped hypothetical equivalence, not proof of actual operation. Generation leg operation remains distinct from replenishment path operation. Model screens and endpoint elements are checked against the native and shared inventories. Relief sufficiency and residual model screens remain separate; simultaneous support is exposed as modelReliefTension, not logical contradiction or an actual injury decision.

## Execution
Fixed commit f68bf5bdc9636fb02032cbedb3c8a8ceb4106633: V8 isolate, GitHub connector-fetched original modules, lightweight static import/reexport loader, synchronous assertion adapter, JSON clone for plain fixtures. 104/104 tests completed: 17 integrated control, 23 relief, 29 operation, 15 shared context, 20 recipient context. The final resistance suite hit connector call budget before completion.
Separate run at 4980f1f0b82a196c14aa728b1e2f5d23312642fd: 26/26 resistance tests completed, using ten fetched modules and a synchronous assertion adapter. Total 130 distinct tests passed across the two runs. The last two commits change only natal integration and its assertions; these were not exercised by these suites. No standard Node runner/full natal regression result is claimed.

## Reproduction
```sh
node --test research/transformation/control-integrated-scenario.test.mjs research/transformation/control-relief-scenario.test.mjs research/transformation/control-operation-scenario.test.mjs research/transformation/action-element-context.test.mjs research/transformation/recipient-context.test.mjs research/transformation/control-resistance-scenario.test.mjs
```

## Remaining work
E4: distinguish route-specific context, obstruction and sufficient relief from shared leg operation; bind generation leg operation to generation models only through an explicit reviewed semantic bridge, not supply reachability. Then compose multiple interventions while retaining open coverage. Existing fixtures construct native-shaped route/control reports; the real source evaluators execute, but actual natal-derived inputs and entire regression remain unverified. No actual efficacy or reverse-operation resolver. Main/public API unchanged.
