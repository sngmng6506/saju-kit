# E3-3a — control operation and adverse-source conditions

## Implemented semantics
- Edge-scoped explicit source-operation assumptions share a single premise inventory with element-scoped resistance and weakness.
- Existing native direct/residual model screens are preserved; each is conjoined with the operation assumption separately.
- Weak-target and resistant-target textual conditions are independently conjoined with the same operation assumption. Weakness is not a universal necessary condition for injury; resistance is not its complement.
- Concurrent conditions are surfaced rather than resolved by priority. Textual applicability alone is reported independently of operation. Opposing a conditional proposition does not establish actual failure.
- Reverse operation remains unresolved. A source-adverse condition cannot rewrite the elemental relation or establish actual source injury. No relief or capacity is inferred.
- Natal action proof adapter evaluates the new baseline once and reuses its resistance report; the prior resistance reference is preserved and a control-operation reference is added.

## Executed validation
Fixed commit 8f6bb75ceb67233653452e045537996e50dd9f91. Sixteen original modules fetched by GitHub connector, executed in a V8 isolate with a lightweight static import/reexport loader, synchronous assertions and plain-object JSON clone. Native source policy and argument engine were not mocked. 90/90 passed: 29 new control-operation tests, 15 shared context, 20 recipient context, 26 control resistance. New source blob 8c6b3bc5981649c37a8260209e361fe7ad49d138; test blob 4126a92437ee91b74f893a80c8206a0c32b3e0d7.

```sh
node --test research/transformation/control-operation-scenario.test.mjs research/transformation/action-element-context.test.mjs research/transformation/recipient-context.test.mjs research/transformation/control-resistance-scenario.test.mjs
```

## Limits and next step
These are V8 execution results, not a standard Node test runner or full natal integration. Model screens in operation tests are constructed fixtures. Native integration assertions in 4855d6b were added but not executed here; the natal adapter was updated in e90fae6. No actual operation, resistance, reverse control, injury or relief is determined. E3-3b/E3-4 should preserve independent source-adverse and target-injury conditions when evaluating a combined model, and identify exact relief/obstruction obligations without assuming a negative resistance clause establishes clearance. Main/public API unchanged.
