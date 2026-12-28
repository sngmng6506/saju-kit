# V27 knowledge navigation preview

## Contract

V27 is an additive, read-only catalog and natal evidence binding layer, not a new judgment policy. Import from `saju-kit/knowledge`. The existing `analyzeKnowledge` API and `CHART_KNOWLEDGE_VERSION` remain available. Each new API has its own exported preview version constant; pin the Git commit and do not interpret a larger version as selection authority.

| Function | Input / output |
| --- | --- |
| `getTenGodMechanismNavigation` | Korean ten-god name; specific/group-scoped descriptions or null |
| `getPatternKnowledgeNavigation` | Family ID; pattern description, review motifs, editorial links or null |
| `listFunctionalObjectiveNavigation` | No arguments; objective descriptions |
| `getFunctionalObjectiveNavigation` | Objective ID; description or null |
| `getUsefulMethodNavigation` | No arguments; five review methods and distinct useful-role vocabulary |
| `getKnowledgeProvenance` | Kind, ID, and family for motifs; repository attribution or null |
| `getKnowledgeGraph` | No arguments; nodes and typed directed editorial edges |
| `getKnowledgeNeighbors` | Kind, ID, and family for motifs; node, incoming/outgoing one-hop neighbors and edges, or null |
| `bindChartKnowledge` | Native synthesis or focused explanation packet; natal bindings, selected nodes, unmapped evidence |

Type declarations: [types/knowledge.d.ts](../types/knowledge.d.ts). Lookup IDs and query fields are strings; malformed or unsupported lookup IDs return null without coercion. Graph keys are JSON-encoded tuples: [kind,id] or [kind,family,id] for motifs. Use returned keys as opaque identities. An absent clause is a review condition, not an observed presence. Related motifs are not equivalent mechanisms, and isolated nodes do not prove absence of knowledge. Provenance supports ten-god, pattern, motif, mechanism and objective only; repository attribution is not independent primary-source verification or license clearance.

## Example

```js
import {
  getTenGodMechanismNavigation, getKnowledgeNeighbors,
  getKnowledgeProvenance, bindChartKnowledge
} from 'saju-kit/knowledge';
import {
  analyzeInterpretationSynthesisService,
  INTERPRETATION_SYNTHESIS_SERVICE_VERSION
} from 'saju-kit/service';

const catalog = getTenGodMechanismNavigation('식신');
const neighbors = getKnowledgeNeighbors({kind:'mechanism',id:'food-wealth'});
const sources = getKnowledgeProvenance({kind:'mechanism',id:'food-wealth'});
const packet = analyzeInterpretationSynthesisService({
  birth:{y:2000,m:2,d:9,hh:12,mm:0},
  birthBasis:'verified-chart',
  policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION
});
const knowledge = bindChartKnowledge(packet);
```

Keep the original packet separate and authoritative for its own conditional judgment. Bindings preserve actor, candidate, route, objective and special-family identifiers and applicable native states. Selected nodes are deduplicated, not evidence rows. Unmapped IDs mean the catalog has no exact entry, not that the mechanism is absent. Restricted packets return empty nodes, bindings and unmapped arrays; do not infer missing birth information. Unsupported versions and invalid outer packet structure raise SajuError (knowledge-binding-version or knowledge-binding-packet). The binder assumes genuine typed native packets, does not authenticate caller data or fully validate nested fields, and must not serve as an authorization boundary. Use trusted server-generated inputs. Binding is natal only, even if the source packet includes temporal data.

Do not promote navigation, route states or related sources to confirmed effects, predictions or new useful-element selection. Preserve uncertainty and conditions in downstream explanation; actualEffect remains null. The caller owns privacy, transport, semantic review and publication.

## Validation and limits

- [F4 receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47774569336): 240 synthetic calendar charts, 3795/3795 exact evidence links, 480/480 accounting and boundary checks, 144 nodes and 400 edges. Graph 134533 bytes; median packet 82489 bytes, binding 5977 bytes (95.56% smaller than full graph), selected nodes 2880 bytes. Median ten-call mean binding time 516.127 microseconds.
- [F5 receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47775156344): baseline coverage hard gate, one actual follow-strong chart 15/15 mapped, two restricted inputs pass. Not exhaustive special-family coverage.
- [F6 receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47775429867), runtime pin 7b90256b80db5bf813cd25ab0b0c39723f9dc71b: checks and external tarball smoke passed; 12 public entrypoints, strict installed TS, fixture 14/14 mapped. Full npm test was still running when this document was authored.

Reproduce baseline with `node scripts/audit-knowledge-binding-v27.mjs`. The panel is not a representative population; exact-ID coverage does not establish semantic correctness. JSON bytes are not LLM tokens; binding is additional to the original packet. No LLM accuracy, empirical prediction, independent textual validation, rights clearance or consumer migration claim. Existing mechanism description projections may gain nine descriptions relative to main; native rule evaluation is unchanged. Package remains private.

