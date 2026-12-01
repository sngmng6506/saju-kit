import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {reviewRecipientCapacity} from './recipient-capacity-scenario.mjs';
import {reviewSharedGenerationExcess} from './generation-excess-review.mjs';

const key=(...xs)=>JSON.stringify(xs);
const elements=['wood','fire','earth','metal','water'];
const obligations=['recipient-context-compatible','adverse-excess-excluded'];
// Shared inventory for callers composing a single scenario across owners.
export function generationPremiseIds(edges){
 if(!Array.isArray(edges)||Array.from(edges).some(e=>!e||typeof e.edgeId!=='string'||!e.edgeId.trim()||e.edgeId!==e.from+'>'+e.to)||new Set(edges.map(e=>e.edgeId)).size!==edges.length)return null;
 return {elementIds:elements.map(e=>key('element',e,'excessive')),edgeIds:edges.flatMap(e=>obligations.map(k=>key(e.edgeId,k)))};
}
const hasSupport=s=>s==='supported'||s==='conflicting';
const hasOpposition=s=>s==='opposed'||s==='conflicting';
// One assumption inventory per scenario. Never turn a textual undercut into
// a claim of failed actual reception, nor a nonapplicable clause into clearance.
export function reviewGenerationJointScenario({recipientContext,sourceId,premises=[]}={}){
 const base={version:'generation-joint-scenario-v1',decisionAuthority:false,actualSupply:null,actualReception:null,actualBenefit:null,allocation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=recipientContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||recipientContext.status!==expected||recipientContext.decisionAuthority!==false||recipientContext.actualCapacity!==null||!Array.isArray(recipientContext.actions))return bad('context-scope');
 const edges=recipientContext.actions;
 if(edges.some(e=>!e||typeof e.edgeId!=='string'||e.edgeId!==e.from+'>'+e.to||e.completeHour!==complete)||new Set(edges.map(e=>e.edgeId)).size!==edges.length)return bad('edge-inventory');
 const inventory=generationPremiseIds(edges);
 if(!inventory)return bad('edge-inventory');
 const elementIds=new Set(inventory.elementIds),edgeIds=new Set(inventory.edgeIds);
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:new Set([...elementIds,...edgeIds])});
 if(binding.status!=='bound')return bad(binding.reason);
 const provided=binding.providedIds.map(binding.read);
 const excess=reviewSharedGenerationExcess({recipientContext,sourceId,premises:provided.filter(p=>elementIds.has(p.id))});
 if(excess.status!==expected)return bad(excess.reason??'excess-review');
 const byEdge=new Map(excess.actions.map(a=>[a.edgeId,a]));
 const actions=[];
 for(const edge of edges){
  const ids=new Set(obligations.map(k=>key(edge.edgeId,k)));
  const capacity=reviewRecipientCapacity({edge,sourceId,premises:provided.filter(p=>ids.has(p.id))});
  if(capacity.status!==expected)return bad(capacity.reason??'capacity-review');
  const x=byEdge.get(edge.edgeId),source=x?.clauses.find(c=>c.role==='source'),target=x?.clauses.find(c=>c.role==='target');
  if(!source||!target)return bad('excess-coverage');
  const clearance=capacity.conditions.find(c=>c.id===key(edge.edgeId,'adverse-excess-excluded'));
  const adverseSource=complete&&hasSupport(source.applicability);
  // Conflict of scenario assumptions: explicit universal clearance versus
  // an applicable adverse-source conditional. Target excess affects donor
  // preservation instead; it is not automatically a reception undercut.
  const clearanceConflict=complete&&hasSupport(clearance.state)&&adverseSource;
  const state=capacity.receptionState;
  const readiness=!complete?'partial':clearanceConflict||state==='conflicting'||source.applicability==='conflicting'?'conflicting':adverseSource?'adverse-source-condition':hasOpposition(state)?'opposed':state==='supported'?'supported-under-assumptions':'unresolved';
  actions.push({edgeId:edge.edgeId,localContextState:edge.localContextState,capacity,excess:x,
   readiness,clearanceConflict,sourcePreservationConcern:complete&&hasSupport(target.applicability),
   actualSupply:null,actualReception:null,actualBenefit:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:binding.providedIds,actions,
  limitations:['caller-assumptions-only','clearance-not-derived-from-clause-inapplicability','target-excess-not-reception-failure','resource-dependencies-not-capacity','no-actual-effect']};
}
