# E4-1 — unified generation/control and mediation bridge

## Design
- Expose canonical premise inventories from the existing integrated generation and control owners; validate a single disjoint inventory and partition only after checking source identity, duplicate assumptions, and authority.
- Bind both families to the same visible directed edges and occurrence elements. Keep the existing control leg alias policy. Generation leg-operation remains a distinct premise from supply-operation, root-seeded reachability, and recipient readiness.
- Match each exact mediation leg to its generation model result. Report textual conditional sufficiency separately from a conservative model-backed conditional relief screen, which requires textual sufficiency, explicit support for both leg operations, both readiness screens supported, and no observed donor preservation concern. Lack of a preservation concern is not proof of clearance. A failed screen is unresolved, not proof of failed relief. Incompatible modeled readiness and explicit operation assumptions are reported as modelOperationTension, without rewriting either owner.
- Natal adapter calls the unified entry once, preserves previous reports, and adds mediation references. No actual effect, allocation, or selection authority.

## Executed verification
- Fixed commit 2147b58ce448befd014f36af98f16e233cab4b05: 13/13 new unified-action-scenario tests. V8 static import loader and synchronous assertions; 20 modules fetched in that run, plus exact text copies of three leaf modules fetched separately at the same commit (ganji 089a3121585cdc8ede188556b5b312cfc79ca455, error 11e70d1442558ee7b51ac920ee58c2a626fa0077, signed logic 10d3949867195682c91b7a80ea213bc63e589d01). Copied text was not independently hash-recomputed. Both source policy evaluators and existing scenario owners executed, not mocked; network/path inventory and control reports are constructed fixtures. Test blob e6ccb1be361f0beaf1cf2eb5bb61779bf667a44c; bridge blob ec6df6c1e3c3bef6f69d17ac407e9109c7038300.
- At ae4f14af31f3546175e765b87f3b9fd2891afdbf: 95/95 control tests (17 integrated, 23 relief, 29 operation, 26 resistance), all 17 modules fetched in one separate run; 9/9 native generation-integrated tests (20 fetched modules in another run). Total 117 distinct tests across three runs.
- V8 synchronous assertion adapter is not the standard Node test runner. Local Git checkout still fails DNS resolution of github.com. Natal adapter integration f921179 and added full integration assertions ae4f14a were not executed.

```sh
node --test research/transformation/unified-action-scenario.test.mjs research/transformation/generation-integrated-scenario.test.mjs research/transformation/control-integrated-scenario.test.mjs research/transformation/control-relief-scenario.test.mjs research/transformation/control-operation-scenario.test.mjs research/transformation/control-resistance-scenario.test.mjs
```

## Remaining work
E4-2: multiple interventions and shared resource dependency without assuming pairwise independence, quantitative capacity or additive sufficiency. Do not infer actual relief or joint sufficiency from number of supported routes. E4-3: native natal-derived integration/full Node regression. E5/E6 remain research scope; main and public API unchanged.
