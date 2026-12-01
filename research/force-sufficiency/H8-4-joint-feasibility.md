# H8-4 — joint homogeneous feasibility

H8-3 verified at 2acfedd64f87c1b70c50fda291902e7b6b71fb76, CI 46602094548/job 142485634743: 22/22 pass, 602.434431 ms; 19683 order-cone oracle cases. H8-3 exact single inequality entailment did not solve simultaneous Hall constraints.

## Result

Joint constraints are explicit homogeneous linear inequalities a·x >= 0 or a·x > 0, nonnegative variables, sign declarations, weak order. A finite set of strict homogeneous inequalities can be normalized simultaneously to >=1 by a common positive scaling (minimum strict margin positive). This is not a unit of natal force. Exact Fourier–Motzkin eliminates variables: pair each positive coefficient row with each negative row, multiply by positive factors and add to cancel the variable. Retain zero-coefficient rows. The projection is exact over rationals/reals; reverse substitution reconstructs rational witnesses. An impossible constant row 0 >= b > 0 gives a nonnegative linear combination certificate of the normalized premises. BigInt rational arithmetic; replay witnesses and certificates against original constraints. Explicit variable, row, work and bit budgets; resource exhaustion is unavailable, not infeasible.

Counterexample to independent sufficiency: S>=A+B and T>=D+E, S<=D, T<=A, B,E positive. Each action constraint can hold separately; their sum implies B+E<=0, impossible. This models conditional shared demands, not a claim that generating, controlling and draining actually conserve a common physical resource.

For ordered single-hop resource allocation, use H8-3 exact known-topology universal entailment. If it fails, test all possible-topology Hall cuts jointly using the new solver. Feasible optimistic witness + adverse counterexample => scenario dependence; contradictory optimistic model => impossible; work budget => unresolved existence. Independent route gates remain assumed. This closes the earlier joint-existence gap within computational budgets, not arbitrary linear models or correlated route cases.

Validation: explicit rational/certificate/cycle examples and 8748 exhaustive two-variable sign/order/strict/weak constraint domains; CI pending. No numerical force assumptions inferred from source text or observed roots. No H7, main, production source or package changes. Next investigate feedback/cyclic generation and alternative semantics; if no source-grounded quantitative coupling exists, retain conditional nonidentifiability rather than extending an arbitrary conservation model.
