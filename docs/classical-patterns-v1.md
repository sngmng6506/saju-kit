# V40-11 — integrated classical pattern analysis

Public API `analyzeClassicalPatterns({birth,birthBasis,policy:CLASSICAL_PATTERNS_VERSION,includeNonMatches?,format?})` and `expandClassicalPatterns(result)`.
Default format compact, default exclude not-matched. Full mode keeps exact
native row payloads and source overlay. All four module projections reuse
one request-local V12 preparation and one natal chart. No public prepared-state
injection. No new calendar, strength, pattern or useful-element policy.
Natal only; temporal target(s) rejected. The prior 55-entry catalog remains unchanged.

Output: chart pillars only (no original birth input); provisional charts
return no chart, actors, pattern rows or links. Summary counts cover all
evaluated rows regardless of filter; restricted evaluates zero. Each row
carries family, original status, analysis evidence, literature review,
presentation constraints. Structural matches in functional motifs are
coexistence-only. Native-route-review retains every state, including opposed
and conflicting; it is not a quality ranking. Pending and partial review
candidates are distinct. Shared route/nested evidence links do not count as
independent confirmations; related names are not equivalence or implied
formation. All actualFormation/actualOutcome remain null.

Compact removes only exact same-envelope duplicated metadata and interns
identical route references by entire serialized value. expandClassicalPatterns
restores those exact values, including opposed states and unresolved
conditions. It validates format and reference shape, not authenticity of
external data. Full result contains no external dictionary dependency.
JSON round-trip parity is tested, not a token-count estimate.

Validation: 60 calendar charts (including absent hours), 3,300 pattern
reviews, exact four-projector parity, full/compact JSON restoration, filters,
reference rejection, public wrappers and provisional gate. A 12-pair timing
sample compares integrated compact to four independent calls with individual
literature lookup; not an SLA or universal speed claim. CI pending.
