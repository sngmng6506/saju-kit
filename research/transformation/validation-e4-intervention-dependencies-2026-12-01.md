# E4-2 — shared intervention dependencies

## Implemented
Project canonical operation premise IDs and resource-path references from the existing unified generation/control reports. For each mediation route, possible root/resource references are the union of references across all enumerated path alternatives; mandatory references within the enumerated frontier are the union of per-leg intersections, provided every required leg has a nonempty enumerated frontier. These are structural references, not physical necessity or actual supply. Protection resource coverage remains open. Cross-route pairs expose shared legs, operation premises and possible/mandatory resources; a global reverse index exposes higher-order sharing across threats. No independence, contention, allocation, or joint sufficiency is inferred, including when references are disjoint. The unified scenario exposes the dependency report and natal baseline inherits it.

## Verified execution
- At 0702a1ff4563f0a468cd27d0b389658d24adade8: 15/15 dependency tests, three fetched source/test modules, V8 static import loader and synchronous assertion adapter. Constructed owner report fixtures; the earlier 14-test run is superseded, not counted again.
- At f249f42906c8293787fece5bfcbbc61228f48c0a: 14/14 unified scenario tests, including a new two-mediation-route fixture sharing root r; both individual conditional model screens supported, shared mandatory root identified, joint sufficiency unresolved. Actual existing generation/control/source-policy evaluators executed. 20 fetched modules and four text copies from prior connector reads (ganji, error, signed logic, conditional premise contract); copies not independently hash-recomputed. Network and control inventories are constructed, not natal-derived.
- Total 29 distinct tests passed across the two final runs (16 new, 13 existing). No standard Node runner result is claimed. Local Git checkout failed DNS resolution of github.com. Native integration assertions added at 295759a6162d1aaa78cb3dde330cfbf5314d8353 remain unexecuted.

```sh
node --test research/transformation/intervention-dependencies.test.mjs research/transformation/unified-action-scenario.test.mjs
```

## Remaining
E4-3: full natal-derived regression is the priority before extending E5. The structural dependency projection trusts the validated enumerated frontier, not an independent certificate of its completeness. Joint resource availability, shared capacity, joint relief sufficiency, actual effects, reverse control and formation are not resolved by reference sharing. Main/public API unchanged.
