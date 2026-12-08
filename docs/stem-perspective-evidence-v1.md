# V41-4B — anchor-specific explanation evidence

Additive public APIs `summarizeStemPerspectives(stemResult,{policy:STEM_PERSPECTIVE_EVIDENCE_VERSION})` and `selectStemPerspectiveEvidence(comprehensiveResult,{policy,referencePositions?,includeNonMatches?,canonicalTopic?})`.
The latter projects selected anchors from a trusted comprehensive result,
defaults to all 14 motif reviews per available anchor (including negative),
and can separately attach the existing comprehensive topic packet. No new
calendar/native judgment run, no changes to existing 14 topics or their IDs.

For each anchor retain exact relation and root/season context, support and
pressure edges, output/control, contacts, life stages, void scope, potential
protection paths and their missing/observed states. Editorial guidance is a
question about a structural role inspired by traditional pillar labels,
not a classical stem-specific personality doctrine. No net score.

Witness groups partition the motif's exact tuples by native edge-screen
status and shared physical-slot flag. Count all tuples, preserve unions of
all required edge IDs, anchor edge IDs and blocker codes separately, and
retain the first deterministic example per group. All original edge and
path values are retained; this is NOT a lossless tuple encoding. Use
projectStemPerspectives for all tuples. Counts do not measure independent
supply or likelihood; an example is not the strongest path. Screen met is
not efficacy. Shared-edge links distinguish the same directed edge's
source-side output/control and target-side support/pressure, not conflicting
judgments. Shared motif edges do not count as independent corroboration. The sharedMotifEdgeIds list retains edge identity; exact motif/anchor membership is recoverable from each group's requiredEdgeIds rather than duplicated in a reverse index.
No new classical source attribution, formation, or predicted outcome.
Restricted input returns no structural anchor evidence; unknown hours stay
unavailable. Optional canonical context has its own native scope.

Validation: 72 calendar cases, original edge/path equality, exhaustive
group membership and blocker union checks, exact shared-role links, selected
anchor, missing/provisional hours and existing topic parity. Byte/latency
measurement compares raw stem analysis to summary alone (not canonical
context). No token estimate or guaranteed savings. Initial CI 47990069291 passed correctness; the redundant reverse membership index increased median per-chart JSON by 4.00%. It was replaced with shared edge IDs and membership derivation parity tests. Revised [CI 47990213414](https://github.com/sngmng6506/saju-kit/actions/runs/47990213414) passed: 72 charts, 282 available views, 3,948 motif reviews, 15,749 original tuples covered by 3,157 groups, 28,497 blocker-union entries checked, 331 shared anchor edge-role links and 4,223 shared motif-edge memberships checked. Median raw JSON 206,491 bytes vs summary 202,646 bytes; median per-chart reduction 2.32%, summary calculation median 3.41 ms. Reduction is modest; exact edge/path data dominate payload, and optional canonical context is not included in this comparison. Selected-anchor bridge, original topic parity, prior stem tests and inventory 5/5, architecture/layout 3/3 and TypeScript passed. V41-4A full regression 47989296961 and release contract 47989297068 passed. Revised full regression 47990213209 and release audit 47990213078 pending at recording. No new empirical or classical formation authority.
