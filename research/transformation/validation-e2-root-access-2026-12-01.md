# E2 — joint root access boundary validation

Reuse the existing conditional root access policy and joint path enumeration instead of introducing another resource evaluator. Logical availability remains distinct from physical allocation, quantity, and actual efficacy.

## Verified local results

Node v22.16.0. Full Git checkout failed (DNS). Four source blobs and the original regression test blob were reconstructed from connector reads and matched Git hashes. The updated source/test blobs also match the committed content.

- New boundary suite before fixes: 1 passed / 10 failed.
- After policy and joint status fixes: 11 passed / 0 failed.
- Existing suite after strict shared-root validation: 14 passed / 2 failed because partial and empty frontier fixtures retained stale shared-root summaries. Corrected these fixtures, not the validation.
- Final combined run: 27 passed / 0 failed.

```sh
node --test research/transformation/root-access-policy.test.mjs research/transformation/root-access-boundaries.test.mjs
```

## Findings
- Partial scope cannot accept a diagnostic path frontier.
- Unavailable native frontier and pair-budget exhaustion must propagate as unavailable, never diagnostic. No partial enumeration is returned.
- Null entries, duplicate paths, malformed seed identity, and inconsistent shared-root summaries are rejected.
- Shared roots are derived from the intersection of the two participants' enumerated alternatives, not accepted on assertion.
- Actual access, joint retention and allocation remain null.

## Remaining boundaries
The native path frontier itself is still a trusted upstream inventory here; internally consistent truncation is not independently disproved by this adapter. No quantitative capacity, contention, or actual efficacy rule is implied. Entire native integration and E1 generation clause suites were not run in this execution. Prior E1 reported counts were not independently rerun here; do not aggregate with these 27 tests as one verified regression run.
