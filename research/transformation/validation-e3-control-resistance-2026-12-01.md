# E3-1 / E3-2a — resistance and weak-target conditional clauses

## Reused owners
- outcome-control-synthesis.js: structural dominance, possible/invariant profile ordering, direct and residual injury model screens, route observations and unassessed candidates.
- outcome-source-effect-policy.js: five target-resistance clauses and five weak-target clauses.
- outcome-semantic-bridges.js: resistance is not equivalent to relative dominance or element strength.

## Added
control-resistance-scenario.mjs uses canonical element-scoped resistant/weak premise IDs, one assumption inventory for all control edges in a scenario. Exact directed edge identities, element consistency and native clause coverage are checked. Weakness and resistance are not treated as complements. Concurrent supported conditions are exposed, not arbitrarily resolved. A supported adverse-source condition neither establishes actual source injury nor reverses a control edge. All actual effects remain null.

## Executed
Fixed commit d07f5036bdcad0e2e35a9f8c4bf7c5db554a084f. V8 isolate with a lightweight static import/export loader and synchronous equality/deep equality assertions. Ten original source/test modules fetched by GitHub connector, including actual native argument and source policy engines; no mock evaluator. 26/26 tests passed. Source blob ef79386917046e25e8516436591dcc7e6a3f5779; test blob 2b4b789f784c3cde8c71df89cc83ca9c6754f9a2.

```sh
node --test research/transformation/control-resistance-scenario.test.mjs
```

This is not a standard Node runner execution or a full natal integration run. Previous generation suites are not included in the count.

## Next
Bind exact native control rows to existing element context and shared occurrence inventory; reuse native observation axes rather than invent a separate strength model. Evaluate source operation and target resistance as distinct conditional obligations. Only then compose direct/residual model screens with textual assumptions. No actual resistance resolver, reverse-control resolver, or formation authority has been established. Main/public API unchanged.
