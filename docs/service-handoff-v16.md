# V16 service integration handoff

Status: implementation baseline `c51ce9e9a801319fb400db7f206f4c46c212e965`; final acceptance [run 47738376499](https://github.com/sngmng6506/saju-kit/actions/runs/47738376499). Focused acceptance passed; cumulative regression, architecture and installed package/type receipts must be checked before designating a frozen baseline. This document does not authorize deployment or migration of existing consumers.

## Integration matrix

| Product flow | Public entrypoint | Requested projection |
|---|---|---|
| Calendar | saju-kit/calendar | getSaju |
| My chart | saju-kit/service | structure, profile, deepReading |
| Learn my chart | saju-kit/service | education, detailEducation |
| Concept glossary | saju-kit/education, saju-kit/service | getConcept, getLearningPath, getDetailConcept |
| Unknown birth hour | saju-kit/hour-exploration | analyzeHourThemeExploration |
| Compare hypothetical charts | saju-kit/hour-exploration | analyzeHourExploration |
| Selected hypothetical chart | saju-kit/service | analyzeHypotheticalChart |
| General or topic interpretation | saju-kit/service | explanation |
| Relationship interpretation | saju-kit/service | relationship |
| Temporal interpretation | saju-kit/service | explanation, target and explicit gender convention where required |

## Minimal consumer examples

```js
import {analyzeChartService, CHART_SERVICE_VERSION,
 analyzeHypotheticalChart, HYPOTHETICAL_CHART_VERSION} from 'saju-kit/service';
import {analyzeHourThemeExploration,HOUR_THEME_EXPLORATION_VERSION} from 'saju-kit/hour-exploration';

const birth={y:2000,m:2,d:9};
const chart=analyzeChartService({
 birth:{...birth,hh:12,mm:0},birthBasis:'verified-chart',
 policy:CHART_SERVICE_VERSION,include:['structure','profile','deepReading']
});
const survey=analyzeHourThemeExploration({birth,policy:HOUR_THEME_EXPLORATION_VERSION});
const candidate=survey.candidates[0]; // illustrative only; UI must allow explicit user choice
if(candidate){
 const hypothetical=analyzeHypotheticalChart({
  birth,candidateId:candidate.candidateId,policy:HYPOTHETICAL_CHART_VERSION,
  include:['profile','education','explanation','relationship'],
  relationshipTopic:'marriage'
 });
}
```

## Consumer acceptance requirements

- Pin one exact reviewed Git SHA throughout input, survey, interpretation and cache. Existing saju-friends and rent-or-buy-kr pins remain unchanged.
- Store user-declared birth basis separately from calculation completeness. Do not promote a hypothetical chart to verified based on survey answers. Display provenance when rendering individual modules. Hypothetical analysis is natal-only.
- Use theme exploration first. Five themes describe interests and symbolic associations, not an MBTI-like validated personality test. No forced choice, probability, ranking or actual birth-time determination. A historical unsupported clock may return no candidates. Functional questions can be empty; don't fabricate answers or labels.
- Preserve unresolved, opposed and conflicting evidence. Link rescues to exact candidate-local threats. Distinguish general definitions, literal observations and conditional judgments. Do not present absent markers as absent family members or adverse outcomes.
- Explicit kinship convention is optional; without it don't infer gendered star assignments. Do not interpret source alternatives as resolved actual relationships.
- LLM consumes structured projections; no prompting or generated predictions belong in this package. Consumer must evaluate faithfulness, unsupported claims, conflicting evidence and restricted inputs before release.
- Cache only request-specific results under engine SHA, policy, canonical input and projection options. Avoid logging raw birth data or unredacted payloads. Define retention/access controls in consumer.
- Measure service-specific latency and payload size with representative requests. Prior CI panel: 30 eligible of 31 cases; theme questions 30/30, median 75 ms, structural pair coverage 96.74%; functional questions 5/30, median 1943 ms. These are different analysis paths, not a predictive accuracy or population estimate.
- Review source/data rights per [source provenance](source-provenance.md). No npm publication, browser redistribution clearance, consumer pin updates or deployment implied.

## Freeze gate

After successful final CI, record exact runtime SHA and CI SHA/run, test counts and architecture/package/type receipts. Keep H7/H8 and existing frozen decision policies intact. Changes to judgment semantics require versioned policy and regression evidence; editorial/education improvements are additive and versioned. Fixes affecting the baseline require a new reviewed SHA. Service UX and prompts remain separate. Do not treat engineering tests as independent classical or empirical validation.
