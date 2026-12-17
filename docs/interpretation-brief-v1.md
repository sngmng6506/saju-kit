# Interpretation brief V1 (V16)

`analyzeInterpretationBrief(input)` from the service entrypoint returns a stand-alone, lossy projection of the comprehensive chart. Alternatively request `includeInterpretationBrief:true` to attach `modules.interpretationBrief` to the original response. The default envelope is unchanged.

The brief enables interpretation condition sensitivity and interpretation context, including their existing dependencies. Explicitly disabling either or any required dependency is invalid; optional touqing, family, branch contact and event modules still require their own options. No new natal computations or model selection are made. Only the returned payload is smaller, not the upstream computation.

- Neutral chart pillars and surface element counts are original native data. Surface ten-god patterns, hidden supplements and within-branch compositions are separate. A generalized hour uniqueness screen is not a confirmed classical formation.
- Primary classification, competing ordinary families, special candidates, conditional scenarios and joint reviews retain their native states. Strength assumptions and method-specific directions are not votes or probabilities.
- Exact route kinds, required transit layers, arrival identities, condition bindings, and support/damage signals are retained in representative groups. Non-rescue temporal rows sharing the displayed context are grouped within a candidate; example witness IDs are representative, not exhaustive. Rescue rows are not grouped. `witnessCount` is a coverage count, never relative strength.
- Bounded collections report total/returned/omitted; native order is not a likelihood ranking. Route caps apply separately to each kind. Condition/gate indices still refer to the complete source inventory; omitted entries must not be interpreted as absent. `fullSourceDomainCoverage` describes the original result rather than the completeness of this brief.
- JSON pointers address the full comprehensive response, not the brief. The visible/hidden and conditional fields are usable without resolving these pointers; detailed diagnostics, optional modules and omitted witness identities require the full response. Restricted inputs retain neutral chart context but no natal judgment or temporal evaluations.
- Auxiliary cycles and named patterns are symbolic context only. No empirical validation, probabilities, effective formation confirmation, or event prediction.

Example:

```js
import {analyzeInterpretationBrief,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
const brief=analyzeInterpretationBrief({
  policy:COMPREHENSIVE_CHART_VERSION,
  birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},
  birthBasis:'verified-chart',gender:'남'
});
```
