# Interpretation plan V1 (V17)

`analyzeInterpretationPlan(input)` returns `{brief,plan}`. The full comprehensive API accepts `includeInterpretationPlan:true`, which also enables the V16 brief and its dependencies. Explicitly disabling any required module is rejected. Existing callers are unaffected.

The plan is a deterministic editorial contract over the brief, not a new classifier or a text generator. JSON pointers in claims and duplicate-witness groups address the **brief**, not the full result. The ordered sections cover:

1. Neutral chart, available birth scope, native preferred classification.
2. Surface ten-god structures, competing ordinary and special hypotheses.
3. Native strength/useful-element judgments and method-specific conditional evidence.
4. Cross-hypothesis tension, joint-model reviews, and latent hidden structure.
5. Target-specific temporal routes, tensions and touqing; symbolic supplementary observations.

Each claim has a stable within-packet ID, a section, an epistemic modality, a Korean editorial label, exact brief pointers and a required flag. Modalities are `observation`, `classification-context`, `conditional`, `unresolved`, `native-review`, and `context-only`. No modality authorizes event prediction or confirmation of a candidate not confirmed by the native source. Reading order is not relative probability. Both candidate variants and their condition differences remain intact. Shared native witness IDs across variants of the same family, and identical representative temporal witness IDs within an exact frame/layer/arrival scope, are annotated as non-independent confirmation. The latter are examples only, not exhaustive equivalence of grouped witnesses or rescue bindings.

Required claims are the minimum coverage contract for a comprehensive reading, not a requirement to enumerate every optional signal. Model conflict is not doctrinal incompatibility, and a joint model witness is not actual joint formation. Omitted rows and unavailable coverage cannot be paraphrased as absence. In provisional scope only neutral chart and scope claims are produced.

## Structured draft audit

```js
import {analyzeInterpretationPlan,validateInterpretationDraft,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
const {brief,plan}=analyzeInterpretationPlan({
  policy:COMPREHENSIVE_CHART_VERSION,
  birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},
  birthBasis:'verified-chart',gender:'남'
});
// A generator should return declared claims together with its text.
// The following is a deterministic example of a minimal declaration, not generated prose.
const declarations=plan.claims.filter(c=>c.required).map(c=>({
  claimId:c.id,modality:c.modality,briefPointers:c.briefPointers
}));
const review=validateInterpretationDraft(plan,declarations);
```

The validator rejects unknown or repeated claim IDs, mismatched modalities, incomplete/extra pointer sets, and omitted required claims. The caller must use the trusted plan returned by the API, not one edited by the generator. A structural pass does **not** verify whether free prose actually matches declared claims, whether historical doctrine is correct, or whether a prediction is empirically supported. No external LLM is invoked. Human/semantic review remains necessary.

For example the above natal chart's preferred ordinary context is 편관격·칠살격; 정관격 and 화기격 remain separate conditional candidates. 시주 상관패인 is a surface observation, 식신제살 a latent supplement, and 표면 시상일위 differs from expanded hidden-stem uniqueness. Water's cross-hypothesis directional tension cannot be reduced to an unconditional favorable element.
