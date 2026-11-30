import {sourceEffectClauses,evaluateSourceClauseScenario} from '../../src/features/pattern/outcome-source-effect-policy.js';
import {bindConditionalPremises} from './conditional-premise-contract.mjs';

// Reuse textual conditionals. No inference of excess from strength or root count.
export function reviewGenerationExcess({edge,sourceId,premises=[]}={}){
 const base={version:'generation-excess-review-v1',decisionAuthority:false,actualAdverseEffect:null,actualReception:null,actualSourceDepletion:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,clauses:[]});
 if(!edge||typeof edge.completeHour!=='boolean'||typeof edge.from!=='string'||!edge.from||typeof edge.to!=='string'||!edge.to||edge.from===edge.to||edge.edgeId!==edge.from+'>'+edge.to||edge.selectionAuthority!==false||edge.effective!==null||edge.actualReceptionState!=='unresolved'||edge.recipientCapacityState!=='unresolved')return bad('edge-scope');
 const defs=sourceEffectClauses().filter(c=>c.kind==='generate'&&c.fromElement===edge.sourceElement&&c.toElement===edge.recipientElement&&['generation-source-excess','generation-target-excess'].includes(c.family));
 if(defs.length!==2||new Set(defs.map(c=>c.role)).size!==2)return bad('clause-inventory');
 const ids=defs.map(c=>JSON.stringify([edge.edgeId,c.id,'excessive']));
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:new Set(ids)});
 if(binding.status!=='bound')return bad(binding.reason);
 const scope=edge.completeHour?'complete':'partial',expected=edge.completeHour?'diagnostic':'partial';
 const clauses=[];
 for(const [i,c] of defs.entries()){
  const assumption=binding.read(ids[i]);
  const result=evaluateSourceClauseScenario(c.id,{scope,relationState:'supported',predicateState:assumption.state});
  if(result.status!==expected||result.effectConfirmed!==null||result.actualEffectState!=='unresolved'||result.selectionAuthority!==false)return bad('source-scenario');
  clauses.push({clauseId:c.id,role:c.role,subjectElement:c.role==='source'?edge.sourceElement:edge.recipientElement,assumption,applicability:result.applicability,conditionalConsequence:result.conditionalConsequence,consequenceState:result.consequenceState,proof:result.applicabilityProof,actualEffect:null});
 }
 return {...base,status:expected,edgeId:edge.edgeId,clauses,adverseExcessExcluded:'unresolved',scope:'caller-assumptions-only',limitations:['excess-not-strength','source-and-target-excess-distinct','clause-inapplicability-not-clearance','no-capacity-or-benefit-promotion']};
}
