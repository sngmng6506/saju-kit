# E2-5 — native generation scenario validation

## Execution environment
Git checkout failed with DNS resolution error (github.com); local Node v22.16.0 exists but was not used for these results. Source and test modules were fetched directly at fixed commits using the GitHub connector, and executed in a separate V8 isolate. A lightweight loader transformed named static imports/exports and provided synchronous test registration, equality/deep equality, truth and throw assertions. These are actual JavaScript execution results, not a standard Node test-runner result. No production source evaluator was mocked. JSON cloning was used for plain test fixtures.

## Existing suites
Commit f7cc24ce918c2655fe39b7863a433279316b1faa, 20 fetched source/test modules.
- generation-excess-review: 25/25
- generation-joint-scenario: 16/16
- recipient-capacity-scenario: 14/14
- element-excess-premise: 10/10
- generation-resource-context: 15/15
- generation-scenario-composition: 20/20

100/100 passed.

## New integrated entry regression
Commit e14af1a613634fb020d237541b2fee95f0136591; test blob bcb1bf6577a12fcc95478454f16afaffc6068a40. 20 fetched modules. Native replenishment path enumeration and native source policy/argumentation execute together from a constructed small network.
9/9 passed:
- baseline without assumptions
- both sets of assumptions required
- adverse source excess contradicts clean readiness
- recipient excess separately concerns donor preservation
- peer relay is not proof of an unmodeled direct edge
- partial network leaves assumptions unapplied
- duplicate premise rejected
- unknown premise rejected
- opposed link does not establish actual supply failure

Combined 109/109 distinct tests across two runs. No changes to the existing production or research evaluator in this step.

## Reproduction in a full checkout
```sh
node --test research/transformation/generation-excess-review.test.mjs research/transformation/generation-joint-scenario.test.mjs research/transformation/recipient-capacity-scenario.test.mjs research/transformation/element-excess-premise.test.mjs research/transformation/generation-resource-context.test.mjs research/transformation/generation-scenario-composition.test.mjs research/transformation/generation-integrated-scenario.test.mjs
```

## Remaining boundaries
Full natal/integrated-review.test.mjs dependency traversal exceeded the connector call budget, so no full natal regression result is reported. The new entry test uses a constructed native network, not a natal-derived network. The semantic validity of classical conditions and real effect are not established by implementation tests. Continue with E3 conditional resistance/control design without assigning actual efficacy. Full checkout regression remains a release gate. Main and public API unchanged.
