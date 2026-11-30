// This is conditional reasoning over the native network, not an efficacy classifier.
const key=(...xs)=>JSON.stringify(xs);
const states=['supported','opposed','conflicting','unresolved'];
export function evaluateRootAccessPolicy({context,sourceId,premises=[]}={}){
 const bad=reason=>({version:'root-access-policy-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(typeof sourceId!=='string'||!sourceId.trim()||!['diagnostic','partial'].includes(context?.status)||context.decisionAuthority!==false||!Array.isArray(premises)||!Array.isArray(context.reviews))return bad('scope');
 const vars=context.network?.network?.variables;
 if(!Array.isArray(vars)||new Set(vars.map(v=>v.id)).size!==vars.length)return bad('variable-inventory');
 const allowed=new Set(vars.map(v=>v.id)),byId=new Map();
 for(const p of premises){
  if(!p||p.sourceId!==sourceId||!allowed.has(p.id)||byId.has(p.id)||!states.includes(p.state)||typeof p.ref!=='string'||!p.ref.trim())return bad('premise-binding');
  byId.set(p.id,p);
 }
 const inventory=context.network?.network?.pathAnalysis;
 if(!inventory||!Array.isArray(inventory.targets)||!['diagnostic','partial','unavailable'].includes(inventory.status))return bad('path-inventory');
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
   const alternatives=[];
   for(const p of a.alternatives){
    const expected=[key('slot-retained',p.rootId),key('root-access',p.seedNodeId,p.rootId),...p.linkIds.map(id=>key('supply-operation',id))];
    if(JSON.stringify(expected)!==JSON.stringify(p.requiredAssumptions)||expected.some(id=>!allowed.has(id))||p.nodeIds.at(-1)!==a.nodeId)return bad('path-binding');
    const conditions=expected.map(id=>({id,state:byId.get(id)?.state??'unresolved',ref:byId.get(id)?.ref??null}));
    // Conflict is kept separate from clean support and explicit opposition.
    const status=conditions.some(x=>x.state==='opposed')?'opposed':conditions.some(x=>x.state==='conflicting')?'conflicting':conditions.every(x=>x.state==='supported')?'supported':'unresolved';
    alternatives.push({rootId:p.rootId,seedNodeId:p.seedNodeId,linkIds:p.linkIds,conditions,status});
   }
   const complete=context.status==='diagnostic'&&a.pathStatus==='diagnostic';
   const status=!complete?'unresolved':alternatives.some(p=>p.status==='supported')?'supported':alternatives.some(p=>p.status==='conflicting')?'conflicting':alternatives.length&&alternatives.every(p=>p.status==='opposed')?'opposed':'unresolved';
   participants.push({occurrenceId:a.occurrenceId,nodeId:a.nodeId,alternatives,status,coverageComplete:complete,
    effectiveRootAccess:null,effectiveRetention:null});
  }
  reviews.push({candidateId:c.candidateId,participants,sharedRootIds:c.sharedRootIds,allocation:null});
 }
 return {version:'root-access-policy-v1',sourceId,status:context.status,reviews,scope:'explicit-conditional-network-premises-only',decisionAuthority:false};
}
