import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedAny} from './signed-logic.mjs';
import {reviewSupplyPathSharing} from './supply-path-sharing.mjs';

const key=(...xs)=>JSON.stringify(xs);
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&typeof x[k]==='string'&&x[k].trim())&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;

// Bind the exact generation edge to the native local replenishment network.
// Reachability is conditional on retained roots, access and link operations;
// it is not throughput, recipient capacity, or actual generation.
export function reviewGenerationResourceContext({recipientContext,replenishment,sourceId,premises=[]}={}){
 const base={version:'generation-resource-context-v1',decisionAuthority:false,actualSupply:null,allocation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=recipientContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||recipientContext.status!==expected||recipientContext.decisionAuthority!==false||recipientContext.actualCapacity!==null||replenishment?.completeHour!==complete)return bad('scope');
 const sharing=reviewSupplyPathSharing({replenishment});
 if(sharing.status!==expected)return bad(sharing.reason??'path-sharing');
 const edges=index(recipientContext.actions,'edgeId'),nodes=index(replenishment.nodes,'id'),links=index(replenishment.links,'id'),vars=index(replenishment.network?.variables,'id');
 if(!edges||!nodes||!links||!vars||!Array.isArray(replenishment.targets)||new Set(replenishment.targets).size!==replenishment.targets.length||Array.from(replenishment.targets).some(id=>!nodes.has(id)))return bad('inventory');
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:new Set(vars.keys())});
 if(binding.status!=='bound')return bad(binding.reason);
 const byOccurrence=new Map();
 for(const n of nodes.values()){
  if(!Array.isArray(n.occurrenceIds))return bad('node-occurrences');
  for(const id of n.occurrenceIds){
   if(typeof id!=='string'||!id||byOccurrence.has(id))return bad('occurrence-binding');
   byOccurrence.set(id,n);
  }
 }
 const targets=new Map(sharing.targets.map(t=>[t.targetId,t]));
 const completePaths=sharing.pathCoverageComplete;
 const evaluate=paths=>{
  const alternatives=paths.map(p=>{
   const ids=[key('slot-retained',p.rootId),key('root-access',p.seedNodeId,p.rootId),...p.linkIds.map(id=>key('supply-operation',id))];
   const conditions=ids.map(binding.read);
   return {pathId:p.pathId,rootId:p.rootId,conditions,state:signedAll(conditions.map(c=>c.state))};
  });
  return {state:completePaths?signedAny(alternatives.map(a=>a.state),{complete:true}):'unresolved',alternatives};
 };
 const actions=[];
 for(const e of edges.values()){
  const source=byOccurrence.get(e.from),recipient=byOccurrence.get(e.to);
  if(!source||!recipient||e.edgeId!==e.from+'>'+e.to||source.id===recipient.id||!e.from.startsWith('visible:')||!e.to.startsWith('visible:')||source.element!==e.sourceElement||recipient.element!==e.recipientElement||e.completeHour!==complete||e.selectionAuthority!==false||e.effective!==null||e.actualReceptionState!=='unresolved'||e.recipientCapacityState!=='unresolved'||!replenishment.targets.includes(source.id)||!replenishment.targets.includes(recipient.id))return bad('edge-binding');
  const direct=[...links.values()].filter(l=>l.kind==='generate'&&l.from===source.id&&l.to===recipient.id);
  if(direct.length>1)return bad('link-identity');
  const linkId=direct[0]?.id??null;
  if(completePaths&&(!targets.has(source.id)||!targets.has(recipient.id)))return bad('target-coverage');
  const sourcePaths=targets.get(source.id)?.paths??[],recipientPaths=targets.get(recipient.id)?.paths??[];
  const via=linkId===null?[]:recipientPaths.filter(p=>p.linkIds.at(-1)===linkId);
  actions.push({edgeId:e.edgeId,sourceNodeId:source.id,recipientNodeId:recipient.id,linkId,
   pathStatus:sharing.pathStatus,edgeCoverage:linkId===null?'outside-local-network':'local-link-observed',
   sourceAccess:evaluate(sourcePaths),recipientAccess:evaluate(recipientPaths),throughEdgeAccess:evaluate(via),
   actualSupply:null,actualReception:null,allocation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sharing,pathStatus:sharing.pathStatus,pathCoverageComplete:completePaths,sourceId,providedPremiseIds:binding.providedIds,actions,
  limitations:['root-seeded-conditional-reachability-only','other-recipient-path-not-edge-support','unmodeled-link-not-opposition','no-capacity-or-allocation','no-actual-effect']};
}
