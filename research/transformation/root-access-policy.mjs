import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedAny} from './signed-logic.mjs';
// This is conditional reasoning over the native network, not an efficacy classifier.
const key=(...xs)=>JSON.stringify(xs);
const text=x=>typeof x==='string'&&x.trim().length>0;

export function evaluateRootAccessPolicy({context,sourceId,premises=[]}={}){
 const bad=reason=>({version:'root-access-policy-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(typeof sourceId!=='string'||!sourceId.trim()||!['diagnostic','partial'].includes(context?.status)||context.decisionAuthority!==false||!Array.isArray(premises)||!Array.isArray(context.reviews))return bad('scope');
 const vars=context.network?.network?.variables;
 if(!Array.isArray(vars)||Array.from(vars).some(v=>!v||!text(v.id))||new Set(vars.map(v=>v.id)).size!==vars.length)return bad('variable-inventory');
 const allowed=new Set(vars.map(v=>v.id));
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(binding.status!=='bound')return bad(binding.reason);
 const inventory=context.network?.network?.pathAnalysis;
 if(!inventory||!Array.isArray(inventory.targets)||!['diagnostic','partial','unavailable'].includes(inventory.status))return bad('path-inventory');
 if(context.status==='partial'?inventory.status!=='partial':inventory.status==='partial')return bad('path-scope');
 if(inventory.status!=='diagnostic'&&inventory.targets.length||Array.from(inventory.targets).some(t=>!t||!text(t.targetId)||!Array.isArray(t.alternatives)))return bad('path-coverage');
 const targets=new Map(inventory.targets.map(t=>[t.targetId,t]));
 if(targets.size!==inventory.targets.length)return bad('duplicate-target');
 const reviews=[],candidateIds=new Set();
 for(const c of context.reviews){
  if(!c||typeof c.candidateId!=='string'||candidateIds.has(c.candidateId)||!Array.isArray(c.participants)||c.participants.length!==2||new Set(c.participants.map(a=>a?.nodeId)).size!==2)return bad('candidate-binding');
  candidateIds.add(c.candidateId);
  const participants=[];
  for(const a of c.participants){
   if(!a||!Array.isArray(a.alternatives)||a.pathStatus!==inventory.status||a.effectiveRootAccess!==null||a.effectiveRetention!==null)return bad('participant-binding');
   const native=targets.get(a.nodeId);
   if(inventory.status==='diagnostic'&&!native||JSON.stringify(a.alternatives)!==JSON.stringify(native?.alternatives??[]))return bad('path-replay');
   const alternatives=[],seen=new Set();
   for(const p of a.alternatives){
    if(!p||!text(p.rootId)||!text(p.seedNodeId)||!Array.isArray(p.nodeIds)||!Array.isArray(p.linkIds)||p.nodeIds.length!==p.linkIds.length+1||p.nodeIds[0]!==p.seedNodeId||new Set(p.nodeIds).size!==p.nodeIds.length||Array.from(p.nodeIds).some(x=>!text(x))||Array.from(p.linkIds).some(x=>!text(x)))return bad('path-shape');
    const identity=key(p.rootId,p.seedNodeId,p.linkIds);
    if(seen.has(identity))return bad('duplicate-path');
    seen.add(identity);
    const expected=[key('slot-retained',p.rootId),key('root-access',p.seedNodeId,p.rootId),...p.linkIds.map(id=>key('supply-operation',id))];
    if(JSON.stringify(expected)!==JSON.stringify(p.requiredAssumptions)||expected.some(id=>!allowed.has(id))||p.nodeIds.at(-1)!==a.nodeId)return bad('path-binding');
    const conditions=expected.map(binding.read);
    // Conflict is kept separate from clean support and explicit opposition.
    const status=signedAll(conditions.map(x=>x.state));
    alternatives.push({rootId:p.rootId,seedNodeId:p.seedNodeId,linkIds:p.linkIds,conditions,status});
   }
   const complete=context.status==='diagnostic'&&a.pathStatus==='diagnostic';
   const status=!complete?'unresolved':signedAny(alternatives.map(p=>p.status),{complete:true});
   participants.push({occurrenceId:a.occurrenceId,nodeId:a.nodeId,alternatives,status,coverageComplete:complete,
    effectiveRootAccess:null,effectiveRetention:null});
  }
  const roots=participants.map(a=>new Set(a.alternatives.map(p=>p.rootId)));
  const sharedRootIds=[...roots[0]].filter(id=>roots[1].has(id)).sort();
  if(!Array.isArray(c.sharedRootIds)||new Set(c.sharedRootIds).size!==c.sharedRootIds.length||c.sharedRootIds.length!==sharedRootIds.length||sharedRootIds.some(id=>!c.sharedRootIds.includes(id)))return bad('shared-root-coverage');
  reviews.push({candidateId:c.candidateId,participants,sharedRootIds,allocation:null});
 }
 return {version:'root-access-policy-v1',sourceId,status:inventory.status,pathStatus:inventory.status,reviews,scope:'explicit-conditional-network-premises-only',decisionAuthority:false};
}
