# V42-6 — sampled temporal body/use context

`analyzeBodyUseTimeline({birth,birthBasis,policy:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,targets,gender?,transitLayers?,contextIds?})`.

The timeline rejects requests containing a target before birth with `temporal-before-birth`. It compares the birth minute converted to UTC+09:00 when birth time is supplied. Otherwise the recorded birth date at 00:00 is the lower bound.
1–120 strictly ordered distinct explicit UTC+09:00 targets. Default layers
daeun/seun; optionally select wolun/ilun as well. Requested but unavailable
daeun remains missing/partial, including omitted gender; no inferred gender.
Native approximate year bands unchanged. No new judgment, and no mutation
of the natal review. Wrapper computes comprehensive once, separately derives
calendar chart for native temporal solar metadata, and reuses the natal graph
across frames. No caller-supplied graph. Restricted basis yields calendar
metadata only, no personal temporal evidence.

Each frame retains selected native arrivals, nodes, edges, and structural
protection/mediation triples with at least one selected arrival, for graph
nodes of relevant natal scenario actors (all natal occurrence nodes for
chart-transit). Includes hidden nodes; multiple actors on the same node
are not independent supplies. Graph-level paths differ from original
occurrence-level natal review. Every path uses three distinct physical
slots, exact edges and explicit required layer set; native threats vs
new threats separated. No cancellation of existing pressure. Minimum
nonempty path layer sets describe structural witnesses, not causal need.
Scenario links preserve body and use separately. Favorable-helper reviews
arriving generation edges; chart-transit lists actual arriving occurrences,
canonical ten-god conditional roles, and existing favorable-element hints.
No inference that an arrival corrects a deficiency or is an actual use.
Virtual transformation contexts retain hypothetical element relations
only; dark-spirit activation, new transformation and source imbalance
confirmation remain unresolved. No temporal root/strength/efficacy.

Sampled transitions compare exact graph edge/path identity including
transit pillar and node element/occupants, so identical slot ID across
different pillars is not treated as persistence. Added/removed IDs are
relative to respective frame, not effective change; unchanged layers
leave their graph witnesses unchanged. No branch-contact impact or
continuous timing inferred. Omitted layer/context is not negative evidence.

Validation: 24 charts × 3 targets, native graph/arrival parity, independent
triple enumeration, visible native path parity, hidden targets, selected
layers, minimum layer sets, exact natal review, candidate and virtual
relations, sampled differences, missing and restricted gates. [CI 47997809112](https://github.com/sngmng6506/saju-kit/actions/runs/47997809112) passed: 24 charts, 72 frames, 10 partial chart-level timelines (missing hour or requested layer), 1,056 actor memberships across sampled node reviews, 696 hidden-node reviews, 405 preserved scenario links, 9,070 new graph edges, 21,259 new structural paths (10,047 protection, 11,212 mediation; 4,954 multi-layer), 942 virtual element relations, 14 helper arrival memberships, 735 conditional transit candidates, 8,081 added/removed edge references and 19,007 added/removed path references. These are overlapping observations, not effective actions. Median three-frame end-to-end 149.60 ms, serialized size 819,296 bytes (mixed two/four-layer samples); no 120-frame stress test or production SLA. Targeted/inventory 3/3, architecture/layout 3/3, TypeScript passed. Inventory 12 entrypoints, 351 distinct symbols, 82 service functions. V42-4 full regression 47995436943 and V42-5 full regression 47996174464 and release audit 47996174478 passed. V42-6 full regression 47997809053 in_progress; release audit 47997808848 in_progress at recording. V42 feature scope implemented, final release freeze still pending. No final body/use selection, full dark-spirit doctrine, temporal transformation or effective-force conclusion. Next: final coverage/installed-consumer audit, including selected temporal payload size and 120-sample boundary, rather than further feature expansion.

## Release boundary follow-up

The already validated V42-6 public contract was restored exactly after an overlapping duplicate update caused import failure (7c26dbf, restoration 96c2a0a). No replacement API. Added a separate release audit of 120 real day-stem/month-branch pairs and the 120-frame boundary (selected annual vs all four layers), and installed runtime/TypeScript checks of the new integrated and body/use APIs. [Boundary CI 47998785991](https://github.com/sngmng6506/saju-kit/actions/runs/47998785991) passed 2/2: 120 actual calendar day-stem/month-branch pairs, 120 selected actor packets, 76 ordinary and 44 family-unresolved; no special status sampled. 120 samples with annual-only: 119 transitions, 4,436 edge observations, 11,718 path observations, 606.11 ms compute, 8,904,752 serialized bytes. Four layers: 119 transitions, 22,249 edge observations, 56,027 path observations, 665.47 ms compute, 43,798,372 serialized bytes. 121 samples rejected. Single synthetic calendar birth per maximum-request profile; timing excludes serialization, no production SLA. Large responses should be bounded/chunked by consumers and not passed wholesale to an LLM. Installed Node 18.20.8 and 22.23.5 jobs of [47998786208](https://github.com/sngmng6506/saju-kit/actions/runs/47998786208) passed including integrated actor/temporal runtime and TypeScript calls, package 620,925 bytes (2,242,503 unpacked), 507 files, same SHA256 60e9885f6b03aa5e64dd8c3a352658e4d8989fa0789ffdaf3014191a5c64e6fe. Restored tree timeline audit 47998580927 and release audit 47998580638 passed. V42-5 regression 47996174464 passed. New full regression 47998785913 and release contract job not yet confirmed. No additional production judgment change. Private downstream builds and special-formation coverage remain separate gates.
