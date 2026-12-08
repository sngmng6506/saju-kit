# V42-1 — source-scoped eight-palace convention

Existing palace/kinship analysis is not the same as the modern psychological
eight-palace method. This additive preview implements one named convention,
Nangwol's `사주심리학` 2권, not an independent reconstruction of Ha Geon-chung.
Sources: [principle](https://nangwol.com/post/2980), [subject palace](https://nangwol.com/post/2986),
[social palace](https://nangwol.com/post/2992), [subject analysis](https://nangwol.com/post/2998),
[worked chart examples](https://nangwol.com/post/3094). Each palace has a
specific source locator. Only two differences reported by Nangwol are
recorded as secondary attribution: subject peer palace expanded to both
peer stars, social officer palace expanded to both officer stars.
No separate executable Ha policy without primary evidence.

The fixed palace role is distinct from the observed occupant star.
The subject stem uses the Geng-based psychological correspondence (e.g.
Ren is food god, Jia indirect wealth), while other occupants use actual-day
ten gods as illustrated by source 3094. Retain canonical actual-day
ten gods independently in every row. The Geng convention is NOT a
replacement day master, and is NOT generalized to all palace occupants.

Visible stems and all native hidden-stem occurrences are separate.
PrincipalActorId is the native principal hidden stem only, not a selected
psychological function. Native Korean residual/middle/principal convention
is explicit and is not asserted to reproduce the author's hidden stem table,
psychological sequence or duration. No trait, religion, health, fortune or
kinship-person prediction. Focus text is editorial paraphrase, not copied
modern source prose. No 80-cell source commentary or dynamic palace
entry/jump algorithm is claimed yet.

Public APIs:
- listPalaceStarDefinitions()
- analyzePalaceStars({birth,birthBasis,policy:PALACE_STARS_VERSION,convention:PALACE_STARS_CONVENTION})
- projectPalaceStars(comprehensiveResult,{policy,convention})

Explicit school opt-in, natal only. Projection uses existing natal pillars,
no calendar or judgment rerun. Missing hour produces two unavailable slots;
provisional basis suppresses all personal palace rows. Existing palace,
kinship, strength, useful element and formation contracts unchanged.

Validation: source example fixtures, 120 calendar charts, all ten day stems
and twelve branches, exact occurrence/reference parity, restricted and
missing hour, public projection parity. [CI 47991650274](https://github.com/sngmng6506/saju-kit/actions/runs/47991650274) passed: 120 charts, 10 missing-hour, 940 available palace cells, 1,770 occupant bindings, 108 subject correspondence differences, all 10 day stems and 12 branches. Source examples and targeted/inventory 4/4, architecture/layout 3/3 and TypeScript passed. Public inventory 12 entrypoints, 330 distinct symbols, 67 service functions. V41-4C release contract 47990973595 passed; its regression 47990973709 in_progress. V42-1 full regression 47991650260 not yet confirmed. No empirical personality validation or full source-method reconstruction.

Next: original compositional 8x10 interpretive knowledge and exact native
relationship evidence; then independently source-scope the eight body/use
contexts of 滴天髓/10. Do not merge the two schools into a universal rule.
