# E2-4a — generation-specific resource evidence

## Semantics
The source and recipient are bound by native occurrence identity. Only native generation links between the exact two nodes are eligible for edge-specific paths. A path ending at the recipient through a different donor or through a peer relay is not evidence for the specified direct generation edge.

The three reported states are independent conditional propositions: source root-seeded reachability, recipient root-seeded reachability, and root-seeded reachability through the exact edge. All path conditions share the existing premise binder. No quantitative capacity, effective supply, actual reception, benefit, or allocation is inferred. An absent local link and incomplete path frontier remain unresolved, not opposed.

The natal proof adapter reuses the resource review's path-sharing projection, adds baseline resource and generation scenario references by edge ID, and validates exact edge coverage. No actual formation authority is added.

## Verified unit execution
Node v22.16.0. Git checkout failed with Could not resolve host: github.com. A minimal tree of connector-read files was used. The four source blob hashes for the new suite and its committed test blob match the GitHub blobs. The six existing E2 files used in the rerun also match their recorded GitHub blobs.

```sh
node --test research/transformation/root-access-policy.test.mjs research/transformation/root-access-boundaries.test.mjs research/transformation/generation-resource-context.test.mjs
```

42 tests passed, 0 failed: 27 existing root-access tests and 15 new resource tests. Actual local execution used the corresponding files under /tmp/e2 and /tmp/e24.

## Commits
- 3c50bd6 / b29d2d9: resource path binding and shared projection
- 40ada9e: 15 executed unit tests (blob ad403f2ec5acb927a66d5569e3af14d59d6ee2dd)
- 48cbca5: natal action integration
- 6658ee0: native integration test assertions, not executed here

## Remaining boundaries
The native enumerated frontier is still trusted within the existing path-sharing contract. Full integrated regression and source-clause tests remain unexecuted in this run. E2-4b should bind generation and resource assumptions in one explicitly scoped scenario, preserve different semantic propositions, and avoid concluding that joint path reachability proves joint capacity. Main and public API are unchanged.
