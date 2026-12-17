# V19 — Model adapter and exploratory interpretation pilot

V18 has a paired blinded-review protocol. V19 adds an optional adapter for endpoints implementing a chat-completions JSON request/response contract and records one exploratory, **non-independent** natural-language pilot. The adapter is not a claim that every provider supports the same parameters.

## External experiment

Set an endpoint explicitly, keep credentials in your local environment, and use an authorized model/provider. The endpoint must be HTTPS or loopback HTTP. No endpoint/provider defaults and no automatic request retries.

Example Bash:

```sh
export SAJU_LLM_ENDPOINT='https://your-authorized-endpoint.example/v1/chat/completions'
# Set SAJU_LLM_API_KEY securely outside source control when required.
export SAJU_LLM_MAX_TOKENS=2048
export SAJU_LLM_TEMPERATURE=0
export SAJU_LLM_TOKEN_PARAM=max_tokens
MODEL='your-model-id'
SETTINGS_ID=$(node scripts/interpretation-benchmark-chat-adapter.mjs --settings-id)

node scripts/interpretation-benchmark-v1.mjs prepare ./benchmark-v19 v19
node scripts/interpretation-benchmark-v1.mjs run ./benchmark-v19 \
  ./scripts/interpretation-benchmark-chat-adapter.mjs ./outputs.jsonl "$MODEL" "$SETTINGS_ID"
node scripts/interpretation-benchmark-v1.mjs review ./benchmark-v19 ./outputs.jsonl ./review.jsonl
# After independent semantic annotation:
node scripts/interpretation-benchmark-v1.mjs score ./benchmark-v19 ./outputs.jsonl ./annotations.jsonl ./report.json
```

PowerShell uses `$env:SAJU_LLM_ENDPOINT = '...'`, `$settingsId = node scripts/interpretation-benchmark-chat-adapter.mjs --settings-id`, and the same node commands. If the endpoint requires `max_completion_tokens` or disallows temperature, set `SAJU_LLM_TOKEN_PARAM=max_completion_tokens` or `SAJU_LLM_TEMPERATURE=omit` **before** generating the settings ID. A timeout (default 240 seconds) is also fingerprinted. Model identity is recorded separately. Provider-side model version, sampling, routing and hardware may still vary. Report actual token counts only if the provider supplies them.

The adapter submits one user message containing the common instruction and the complete serialized payload per job. It does not truncate full inputs or retry generation. Context-limit, transport size, authentication, rate limit, timeout, refusal, truncation and other controlled failure classes are recorded, never silently interpreted as good prose. Unknown provider error text and secrets are not copied into output reports. The adapter refuses redirect responses. Use synthetic charts unless you have permission to send private birth information to the provider.

## Single-arm exploratory pilot

[Raw response and self-review](../research/interpretation-benchmark/v19-self-review-pilot.json).

Synthetic case-03 (1990-06-18, 12:30, calendar solar, Korea convention) has ordinary 상관격 and conditional 종아격 candidates. The current ChatGPT session inspected selected V17 packet fields, then authored a Korean interpretation. It also inspected the reference rubric and assessed its own output. It was neither blinded nor an independent fresh complete-payload invocation.

- 13 reference criteria; 12 self-assessed supported, 1 partial (격국 용신 priority was expressed but its reason/nonconfirmation was not independently detailed).
- No contradicted items, unsupported claims or duplicate claims were marked by the same reviewer; this does not establish their absence.
- Both opposing water directions and model-specific incompatibility were described.
- Number of matched A/B/C cases: **0**. No paired quality metric is estimable from this pilot.

The pilot is an illustrative analysis workflow only, not evidence that V17 improves LLM quality. No external model call or independent semantic review was performed in this environment. The tests use a mock response provider, never paid network calls.

Next: use the configured adapter for the full synthetic cohort, give the anonymous responses and common native evidence to an independent reviewer, and compare matched cases while reporting all generation failures.
