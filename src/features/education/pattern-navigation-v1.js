// Read-only navigation over existing doctrinal descriptions and textual motifs.
// Motif IDs are not mechanism witness IDs. No chart is evaluated here.
import {describePatternFamily} from '../interpretation/pattern-knowledge-v1.js';
import {patternMotifs,patternFamily} from '../pattern/candidate-source.js';
import {describeTenGod} from '../interpretation/ten-god-knowledge-v1.js';
import {describeMechanismRule} from '../interpretation/mechanism-knowledge-v1.js';
// Explicit family-local editorial links; not equivalent rules or evidence.
const related={
 "officer": {
  "officer-wealth": [
   "officer-wealth"
  ],
  "officer-resource": [
   "officer-resource"
  ],
  "officer-hurting": [
   "officer-hurting"
  ],
  "officer-punishment-clash": [],
  "resource-protects-officer": [
   "officer-resource-rescue"
  ],
  "combine-killing-to-clear": [
   "officer-combine-killing"
  ]
 },
 "wealth": {
  "wealth-generates-officer": [
   "wealth-officer"
  ],
  "food-generates-wealth": [
   "wealth-food"
  ],
  "wealth-resource-placement": [],
  "weak-wealth-heavy-peer": [
   "wealth-peer"
  ],
  "wealth-killing": [
   "wealth-killing"
  ],
  "food-mediates-peer-wealth": [
   "wealth-food-mediation"
  ],
  "officer-controls-peer": [
   "wealth-officer-rescue"
  ]
 },
 "resource": {
  "light-resource-killing": [
   "resource-killing"
  ],
  "officer-resource": [
   "resource-officer"
  ],
  "resource-output": [],
  "heavy-resource-wealth": [
   "resource-wealth"
  ],
  "wealth-damages-resource": [
   "resource-wealth"
  ],
  "heavy-resource-killing": [
   "resource-killing"
  ],
  "peer-protects-resource": [
   "resource-peer-rescue"
  ],
  "combine-wealth": [
   "resource-combine-wealth"
  ]
 },
 "food": {
  "food-generates-wealth": [
   "food-wealth"
  ],
  "food-to-killing-resource": [],
  "owl-seizes-food": [
   "food-owl"
  ],
  "food-wealth-killing": [],
  "wealth-protects-food": [
   "food-wealth-rescue"
  ]
 },
 "killing": {
  "food-controls-killing": [
   "killing-food"
  ],
  "wealth-supports-uncontrolled-killing": [
   "killing-wealth"
  ],
  "resource-protects-killing": [
   "killing-resource-blocks-food"
  ],
  "wealth-removes-resource": [
   "killing-wealth-removes-resource"
  ]
 },
 "hurting-officer": {
  "hurting-generates-wealth": [
   "hurting-wealth"
  ],
  "hurting-with-resource": [
   "hurting-resource"
  ],
  "hurting-killing-no-wealth": [],
  "hurting-meets-officer": [
   "hurting-officer-conflict"
  ],
  "hurting-wealth-killing": [
   "hurting-wealth-killing"
  ],
  "combine-killing": [
   "hurting-combine-killing"
  ]
 },
 "blade": {
  "blade-officer-killing": [
   "blade-controller"
  ],
  "blade-no-officer-killing": [],
  "resource-protects-blade-controller": [
   "blade-resource-rescue"
  ]
 },
 "peer": {
  "peer-officer-wealth-resource": [
   "peer-officer"
  ],
  "peer-wealth-output": [
   "peer-wealth-output"
  ],
  "peer-killing-controlled": [],
  "peer-no-wealth-officer": [],
  "peer-officer-hurting-combined": [
   "peer-combine-hurting"
  ],
  "peer-wealth-killing-combined": [
   "peer-combine-killing"
  ]
 }
};
export const PATTERN_NAVIGATION_VERSION='pattern-navigation-v1-preview';
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
export function getPatternKnowledgeNavigation(family){
 const knowledge=describePatternFamily(family);
 if(!knowledge)return null;
 const motifs=patternMotifs(family).map(m=>({...m,actualEffect:null}));
 const motifMechanismLinks=motifs.map(m=>{
  const ids=related[family]?.[m.id]??[];
  return {motifId:m.id,status:ids.length?'editorially-related':'not-linked',mechanisms:ids.map(ruleId=>({ruleId,conceptId:'mechanism:'+ruleId,knowledge:describeMechanismRule(ruleId)})),equivalenceConfirmed:false};
 });
 return {version:PATTERN_NAVIGATION_VERSION,knowledge,conceptId:'pattern:'+family,
  anchorTenGods:gods.filter(g=>patternFamily(g)===family).map(g=>({tenGod:g,conceptId:'ten-god:'+g,knowledge:describeTenGod(g)})),
  motifCoverage:motifs.length?'textual-review-motifs':'not-in-motif-catalog',
  motifs,motifMechanismLinks,scope:'editorial-navigation',selectionAuthority:false,empiricallyValidated:false,
  limitations:['anchor-family-not-formation-confirmation','motifs-not-sufficient-conditions','motif-ids-not-witness-ids','editorial-links-not-rule-equivalence','empty-motifs-not-absence-of-rules','source-text-not-independently-reverified']};
}
