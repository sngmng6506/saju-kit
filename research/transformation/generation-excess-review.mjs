import {sourceEffectClauses,evaluateSourceClauseScenario} from '../../src/features/pattern/outcome-source-effect-policy.js';
import {bindConditionalPremises,bindElementExcessPremises} from './conditional-premise-contract.mjs';

// Reuse textual conditionals. No inference of excess from strength or root count.
function evaluateEdge({edge,sourceId,premises=[],sharedBinding=null}={}){
 const base={version:'generation-excess-review-v1',decisionAuthority:false,actualAdverseEffect:null,actualReception:null,actualSourceDepletion:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,clauses:[]});
 if(!edge||typeof edge.completeHour!=='boolean'||typeof edge.from!=='string'||!edge.from||typeof edge.to!=='string'||!edge.to||edge.from===edge.to||edge.edgeId!==edge.from+'>'+edge.to||edge.selectionAuthority!==false||edge.effective!==null||edge.actualReceptionState!=='unresolved'||edge.recipientCapacityState!=='unresolved')return bad('edge-scope');
 const defs=sourceEffectClauses().filter(c=>c.kind==='generate'&&c.fromElement===edge.sourceElement&&c.toElement===edge.recipientElement&&['generation-source-excess','generation-target-excess'].includes(c.family));
 if(defs.length!==2||new Set(defs.map(c=>c.role)).size!==2)return bad('clause-inventory');
 const ids=defs.map(c=>JSON.stringify([edge.edgeId,c.id,'excessive']));
 const binding=sharedBinding??bindConditionalPremises({sourceId,premises,allowedIds:new Set(ids)});
 if(binding.status!=='bound')return bad(binding.reason);
 const scope=edge.completeHour?'complete':'partial',expected=edge.completeHour?'diagnostic':'partial';
 const clauses=[];
 for(const [i,c] of defs.entries()){
  const subjectElement=c.role==='source'?edge.sourceElement:edge.recipientElement;
  const assumption=binding.read(sharedBinding?subjectElement:ids[i]);
  const result=evaluateSourceClauseScenario(c.id,{scope,relationState:'supported',predicateState:assumption.state});
  if(result.status!==expected||result.effectConfirmed!==null||result.actualEffectState!=='unresolved'||result.selectionAuthority!==false)return bad('source-scenario');
  clauses.push({clauseId:c.id,role:c.role,subjectElement:c.role==='source'?edge.sourceElement:edge.recipientElement,assumption,applicability:result.applicability,conditionalConsequence:result.conditionalConsequence,consequenceState:result.consequenceState,proof:result.applicabilityProof,actualEffect:null});
 }
 return {...base,status:expected,edgeId:edge.edgeId,clauses,adverseExcessExcluded:'unresolved',scope:sharedBinding?'shared-element-assumptions-only':'caller-assumptions-only',limitations:['excess-not-strength','source-and-target-excess-distinct','clause-inapplicability-not-clearance','no-capacity-or-benefit-promotion']};
}

// Compatibility entry point: isolated edge scenarios are not jointly consistent.
export function reviewGenerationExcess(input={}){return evaluateEdge({...input,sharedBinding:null});}

// One scenario over one natal context. The shared premise is never recast as
// an independent edge observation. No cross-chart or cross-source pooling.
export function reviewSharedGenerationExcess({recipientContext,sourceId,premises=[]}={}){
 const base={version:'shared-generation-excess-v1',decisionAuthority:false,actualEffect:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=recipientContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||recipientContext.status!==expected||recipientContext.decisionAuthority!==false||recipientContext.actualCapacity!==null||!Array.isArray(recipientContext.actions))return bad('context-scope');
 const bound=bindElementExcessPremises({sourceId,premises});
 if(bound.status!=='bound')return bad(bound.reason);
 const seen=new Set(),actions=[];
 for(const edge of recipientContext.actions){
  if(!edge||seen.has(edge.edgeId)||edge.completeHour!==complete)return bad('edge-inventory');
  seen.add(edge.edgeId);
  const r=evaluateEdge({edge,sharedBinding:bound});
  if(r.status!==expected)return bad(r.reason??'edge-review');
  actions.push(r);
 }
 return {...base,status:expected,completeHour:complete,sourceId,scope:'one-context-one-source-conditional-scenario',providedPremiseIds:bound.providedIds,actions,limitations:['assumptions-not-observations','shared-identity-not-independent-corroboration','no-actual-effect']};
}
