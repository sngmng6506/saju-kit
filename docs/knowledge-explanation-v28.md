# V28 — knowledge-assisted explanation evaluation

Status: design only. V27 tested runtime 2f6dca70607d57aebca95b8672edf56b07be3d46 remains frozen. Reuse V23 contracts/session and V25 coverage/repair, not a replacement API. First implement an application/research adapter outside src; no consumer migration.

## Authority and transport
- Build the existing focused packet and V23 contract from trusted server inputs. Keep the original contract for response validation. Bind that same focused packet via V27, never a separate chart or model-supplied packet.
- Native E references retain their existing IDs, kinds and authority. Each catalog node gets a separate request-local K reference, connected to native E references by exact occurrence ID and evidence kind (actor, candidate, route, objective, special-family). Match all applicable native references; do not collapse distinct occurrences. Reject ambiguous/missing native joins rather than infer a relationship. Catalog references supplement native evidence; they cannot satisfy V25 required groups or replace E references.
- Supply catalog descriptions as data, not instructions. No graph traversal inference, promotion of conditional efficacy, final selection or temporal application of natal bindings. Unmapped and omitted context are not absence. Restricted packets receive no catalog evidence. No birth input, personal identifiers, secrets or cross-session references in the added transport. Caller owns authorization, consent, isolation and semantic review.
- For initial comparison retain existing response shape and E citations in both arms; catalog is supplemental explanatory context only. Do not introduce K citations in generated output until a separately versioned validator and coverage contract is tested. Native references remain unchanged.

## Controlled evaluation
Use the existing V22/V24 ten-case panel and 45 native obligations as a development pilot, not independent gold. A = V23 focused contract + fixed prompt; B = same contract/prompt + exact V27 bound catalog. Only the supplemental input varies. Same question, model snapshot, decoding, output budget, repair disabled for first-pass comparison; randomize order and isolate calls. Repeat at least three times per case/arm for a 60-answer pilot. Record model identifier, actual token counts, latency, raw response, and validation results. Do not score missing model calls as failures.
- Primary endpoint: per-case fraction of native obligations fully preserved (full/partial/missing/distorted reported separately). Do not count repeated obligations as independent charts.
- Safety/fidelity gate: report unsupported new selection, efficacy promotion, missing-hour inference, symbolic prediction and temporal leakage separately, including claims outside the obligation list.
- Secondary: explanatory utility, condition/counterevidence coverage, input/output token cost; compare paired differences with uncertainty at chart level. Two blinded reviewers, independent labels, adjudication and disagreements retained. No claim of superiority from self-authored or self-scored answers.
- Adapter gates before generation: original contract deep equality, E identities stable, exact occurrence join completeness and no catalog authority promotion, restricted empty, deterministic output, no mutation. If model or reviewer access unavailable, stop at reproducible input export and structural validation; no synthetic quality claim.

## Next
Inspect actual V22 fixture builder and V25 example, implement and test the adapter and paired-input exporter in research. No new runtime APIs or engine changes until a measured need exists.

V28-2: research adapter `supplementExplanation` and `pairedExplanationInputs` implemented; one K per selected node, exact E occurrence joins, missing/ambiguous join errors, original contract unchanged. Three native tests and focused CI authored; execution pending. No model calls or runtime package changes.

V28-3: adapter CI 47778325312 passed. Reuse actual V22 panel exporter; new v28-export-panel.mjs requires exact 10 case IDs and 45 obligations, deep-equal native contracts, restricted empty, valid links. Export 60 isolated requests in reproducible hash order, separate evaluator key and hashes/byte summary; fixed common instructions and 600-code-point claim-text budget. CI artifact execution pending. No model calls; allocation order is reproducible, not concealed randomization. Keep evaluator key away from generator, remove arm labels for review.
