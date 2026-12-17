# V18 — Paired LLM interpretation benchmark

This is an evaluation tool, not a new engine feature. The protocol compares identical native evidence across three input forms:

- **full**: detailed comprehensive response with the V16/V17-only projections removed, but their common native dependencies enabled.
- **brief**: V16 compressed packet.
- **plan**: the same V16 packet plus the V17 editorial plan.

Each case uses one native computation and identical Korean generation instructions. Twelve synthetic birth-date inputs sample seasons, complete/incomplete hours, verified/provisional birth scope and natal/temporal requests. The native reference rubric is derived independently of V17 claim IDs. It contains 176 fact items in this version. It is not an external gold standard of metaphysical truth.

## Run locally

```sh
node scripts/interpretation-benchmark-v1.mjs prepare ./benchmark-v18 v18
node scripts/interpretation-benchmark-v1.mjs run ./benchmark-v18 ./my-local-adapter.mjs ./outputs.jsonl MODEL FIXED-SETTINGS-ID
node scripts/interpretation-benchmark-v1.mjs review ./benchmark-v18 ./outputs.jsonl ./review.jsonl
node scripts/interpretation-benchmark-v1.mjs score ./benchmark-v18 ./outputs.jsonl ./annotations.jsonl ./report.json
```

The prepare command requires a new directory. It creates the shuffled generation jobs, an arm mapping (manifest), reference rubric, and identical full native evidence per anonymous case in `sources/<sourceId>.json`. It performs no remote calls. Keep generated artifacts local and do not commit credentials or real birth data.

The optional run command executes an explicitly chosen local JavaScript adapter in a fresh process per job. The adapter reads one JSON object from stdin with `prompt`, `payload`, `model`, `settingsId`, and writes a single JSON object with `text` and optionally actual provider-reported `inputTokens` and `outputTokens`. Use the same model, decoding settings, maximum generated output budget and fresh conversation for every job. Do not shorten only the full payload when a model cannot accept it: record a generation failure. Provider-specific networking/authentication is the adapter's responsibility; no secret is added to this repository. The CLI validates job hashes against the manifest. Without an adapter, prepare then import manually generated JSONL results:

```json
{"runId":"<from jobs.jsonl>","status":"ok","model":"model-name","settingsId":"fixed-config-v1","text":"<actual response text>"}
```

For failure: same fields with `status:"failed"` and a nonempty `reason` instead of text. No generated result is fabricated by the library. A run ID is seed/case/arm specific. Repeat study with different seeds or model settings in separate directories.

## Blinded human or semantic review

Give the reviewer only `review.jsonl` and the common full native sources (not the manifest, input forms, generator model metadata or generation order). The review text may still expose its form indirectly, so blinding is best effort. The reviewer reads actual prose and each independent reference fact (criterion/value/pointer), and uses the shared full source to check unsupported claims outside the rubric. A missing rubric entry alone is not proof of an unsupported claim.

For every review ID write one annotation, with reviewer identifier, exactly one fact assessment per rubric ID, and explicit unsupported/duplicate lists. Allowed fact states:

- `supported`: accurate content and all material scope/uncertainty qualifications;
- `partial`: some correct content, material context or qualification missing;
- `omitted`: no pertinent text; quote must be null;
- `contradicted`: incompatible with native evidence or wrong scope/modality.

Example shape (replace all illustrative IDs and quotes with the actual review):

```json
{"reviewId":"review-id","reviewer":"independent-rater-1","facts":[{"factId":"chart","state":"supported","quote":"정확한 원국 설명 인용"},{"factId":"strength","state":"omitted","quote":null}],"unsupported":[{"quote":"실제 출력에서 근거 없는 주장","reason":"원본 근거가 없음"}],"duplicates":[{"quote":"첫 번째 표현","otherQuote":"같은 근거의 두 번째 표현","reason":"같은 근거를 독립 확인으로 반복 사용"}]}
```

The fact list must include every rubric fact. Quotes must be literal nonempty response substrings (except omitted); duplicate pairs must identify distinct wording or repeated literal occurrences. The scorer validates annotation structure and excerpts, **not** their semantic correctness. Use a second blinded reviewer/adjudication when making research claims. Record each rater separately; this implementation does not compute inter-rater agreement.

## Reporting

All arms report requested, generated-failed, missing, awaiting review, and reviewed counts. A matched case requires all three responses and valid annotations with the same model/settings/reviewer identity. Means and paired differences vs full use only these cases; undefined rates (e.g. no tension fact) stay null. Keep failures visible rather than treating them as good or bad prose silently. One match per case, macro mean of case-level scores.

Metrics: fully supported and partial fact rates, contradicted rate, conditional-preservation and tension-coverage rates, grounded domain count (breadth, not a creativity or truth metric), unsupported/duplicate claim counts, response bytes, input JSON bytes, and optional reported token counts. Semantic judgments require reviewer annotation. No outputs or annotations mean no quality score; the fixture tests are **not** LLM experiments. Input size is bytes rather than token or cost estimates.

## Initial local preparation audit

12 synthetic cases, 36 jobs, 176 native rubric items across six domains. Mean prompt-plus-payload UTF-8 JSON size (rounded bytes): full 695,150; brief 68,298; plan 78,270. These numbers measure data, not quality. External LLM runs and independent review were not performed in this initial implementation. No empirical validation of astrology is claimed.

For an optional chat-completions adapter and a non-independent exploratory pilot, see [V19 execution](interpretation-benchmark-execution-v1.md).
