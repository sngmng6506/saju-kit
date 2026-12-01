# F4-3 freeze protection and evaluation boundary

V2 was already implemented at 56f397c7f9441a93b7eb3811d7842afb22d371ae. Do not edit its source motifs until a separate corpus has been frozen and evaluated. F4-2 is retired for v2; its original v1 evaluation remains historical. New tests use observed output from GitHub Actions run 46584759261, job 142427807329, rather than calculating expected values from the current implementation.

The snapshot pins row IDs, eligibility, textual references, predictions (including null and quality), active source IDs, v2 formation-conflict flags, and aggregate metrics. Three regression tests exercise the complete current evaluation paths. This catches behavioral drift on these corpora, including drift induced by shared dependencies, but is NOT a byte-level dependency lock or evidence of generalization. To reproduce the historical execution use the exact frozen commits (v1: 4a6e2ef15df879c41749d8a7fd683776f777128b; v2: 56f397c7f9441a93b7eb3811d7842afb22d371ae) and Node 22.16.0. Never refresh expected values merely to make a regression green.

## Next evaluation protocol
- Freeze source readings, original text anchors, chart transcription, source lineage, target, scope, eligibility and exclusions BEFORE executing v2. Preserve all collected rows. No label-dependent prediction inputs.
- Exclude exact and one-pillar neighbors of all exposed classical cases (all 15 development and 14 F4-2 rows, including excluded rows, plus Ding-Si/Gui-Chou/Yi-You/Geng-Chen). Also screen against synthetic perturbations and related quotations across source lineages; no claim that this is an exhaustive historical exposure audit.
- Prioritize genuine/jiahua distinctions, negative examples, non-day combinations and contested groups. A group-level label is not a candidate-level label. Alternate targets require their own evaluation scope.
- Report eligibility and exclusion counts, per-axis coverage, conditional agreement, disagreement, abstentions and conflicts; preserve source-specific predictions. Do not use group-level judgments as individual positives or interpret a failed sufficient condition as a negative.
- Existing v2 spring Ding-Ren, Si/Shen, Yin-month Wu-Gui and late-spring Yi-Geng rules are narrow exposed-case hypotheses, not a general mechanistic comparison of target support and original retention. A successful replay on exposed data cannot validate them. Future broader policy must be a distinct version developed only after this evaluation.

Research only; main and production API are not touched. No empirical astrology validity claim.
