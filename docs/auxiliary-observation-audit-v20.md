# V20.1 auxiliary observation audit

Baseline: ca9c773; V19 final CI 47745740302 acceptance/panel/roles passed,
cumulative regression still running at inspection.

## Existing ownership

- `src/core/root-dynamics.js`: lifeStage(stem,branch) and
  LIFE_STAGE_VERSION = life-stage-yang-forward-yin-reverse-earth-fire-v1.
  Ten stem starts (갑~계): 해 오 인 유 인 유 사 자 신 묘.
  Yang forward, yin reverse; earth follows fire. Already used by root and stem
  force evidence. Do not duplicate table or modify frozen core.
- `src/features/shinsal/index.js`: independent shinsal observation v1,
  explicit birth basis, partial/unavailable coverage and exact rule/target IDs.
- `src/features/shinsal/rules.js`: twelve shinsal with year/day branch,
  dohwa alias (not independent hit), cheonEul, munchang, taegeuk, yangin,
  gongmang, goegang, baekho. Source variants documented in docs/shinsal-v1.md.
  No temporal lookup API. Do not reinterpret day-only rules on all pillars.
- `src/entrypoints/natal.js`: no lifeStage public export. chart-service
  does not expose independent auxiliary module. Existing analysis shinsal
  module and legacy movement policies remain unchanged.

## Next implementation

V20.2: read-only multi-anchor life-stage projection, reuse lifeStage
for 4x4 stem/branch matrix with missing-hour and provisional gates.
Own-pillar stage and day-relative stage are distinct views. Native
stage label is not strength, auspiciousness, or independent evidence.
Exhaustive 120-cell table/cycle verification and native root-stage parity.

V20.3+: source-scoped shinsal projections, exact rule provenance,
palace and actor links without counting alias or repeated basis twice,
temporal correspondence only for explicitly supported rule scopes.
No new variants until sources independently reviewed. Preserve H7/H8/V10
and public legacy API. Avoid new scoring or real-world prediction.
