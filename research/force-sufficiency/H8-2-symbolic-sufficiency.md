# H8-2 — symbolic Hall obligations and sign-only identifiability

H8-1 verified at 4c77b6d62ac695958b09a82088b61999d41f223e, CI 46601089962/job 142482172205, 8/8, 179.378544 ms. Exhaustive fixed 2x2 oracle 1296; independent interval 1x2 oracle 1944. No source-specific natal force inference.

## Result

For any fixed graph with finite nonnegative supplies and demands, complete service is feasible iff every demand subset J has sum(D_j, j in J) <= sum(S_i, i neighboring J). Each source ID enters its neighborhood once. Collapse equal neighborhoods to the union of their demand sets: nonnegative demands make this strongest inequality imply the others. Omit identically zero terms. This compact condition set is exact within the single-hop allocation model, not necessarily minimal and still exponential in worst case (explicit 12-demand budget).

Unknown gates: at fixed magnitudes, all-route-completion feasibility iff the known-edge graph satisfies its Hall conditions; existence of a feasible completion iff the possible-edge graph satisfies its conditions. Independent unknown gates assumed. These statements follow from edge monotonicity. Neither is a factual judgment of actual access.

Sign-only theorem under independently variable finite nonnegative magnitudes and gates (zero, strictly positive or unknown including zero):
- All completions feasible iff every demand is identically zero. Otherwise choose a positive possible demand arbitrarily larger than finite total supply.
- No completion feasible iff some required-positive demand has no possibly positive neighboring source via any possibly available route. Necessity: if every mandatory demand has a possible neighbor, choose optional demands zero, open possible gates and choose sufficiently large capacities; this gives a feasible completion.
- Otherwise both outcomes possible. Positive roots or evidence-dominance cannot by themselves identify quantitative sufficiency. The theorem does not cover coupled constraints, fixed ratios, shared route gates, cycles, conversion losses, or physical efficacy.

No numerical capacities or sign classifications assigned to natal stems. Positive observed root != proven effective positive supply. Unknown is not zero. This is a deliberately conditional mathematical result. Existing Boolean proof-frontier and shared-force basis remain separate owners; symbolic obligations are not a replacement for their semantics.

Validation: symbolic compression/identity/gate tests, 6561 fixed magnitude/gate domains compared against H8-1 verified endpoint solver (13122 comparisons), 243 sign-only domains independently enumerated. Test outcome pending. No classical or empirical inference. Next H8-3: derive identifiability under explicit order constraints without inventing scales, and audit existing force evidence for which constraints are actually justified. No H7/main/public API modification.
