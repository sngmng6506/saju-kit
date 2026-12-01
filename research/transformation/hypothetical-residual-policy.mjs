import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll} from './signed-logic.mjs';

const key=(...xs)=>JSON.stringify(xs);
// Inputs are conditional claims, never evidence that transformation occurred.
// An operating rescue is not necessarily sufficient to neutralize an injury.
function bindResidualInventory(context){
 const empty=reason=>({version:'hypothetical-residual-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(context?.status)||context.decisionAuthority!==false||!Array.isArray(context.reviews)||!Array.isArray(context.base?.reviews))return empty('scope');
 const index=(xs,k)=>{if(xs.some(x=>!x||typeof x[k]!=='string'||!x[k]))return null;const m=new Map(xs.map(x=>[x[k],x]));return m.size===xs.length?m:null;};
 const upstream=index(context.base.reviews,'candidateId'),rows=index(context.reviews,'candidateId');
 if(!upstream||!rows||rows.size!==upstream.size)return empty('candidate-inventory');
 const allowed=new Set(),bound=[];
 for(const [id,c] of rows){
  const t=upstream.get(id);
  if(!t||t.assumptionId!==c.assumptionId||t.targetId!==c.targetId||!Array.isArray(t.threats)||!Array.isArray(c.rescues))return empty('candidate-binding');
  const threats=index(t.threats,'id'),rescues=index(c.rescues,'id');
  if(!threats||!rescues)return empty('duplicate');
  const same=x=>x.candidateId===id&&x.assumptionId===c.assumptionId&&x.targetId===c.targetId&&x.effective===null&&x.evidenceForFormation===false;
  if(t.threats.some(x=>!same(x))||c.rescues.some(x=>!same(x)||!threats.has(x.threatId)))return empty('mechanism-binding');
  for(const threat of t.threats){
   const injuryId=key(c.assumptionId,'injury',threat.id);
   const alternatives=c.rescues.filter(r=>r.threatId===threat.id).map(r=>({rescueId:r.id,kind:r.kind,operationId:key(c.assumptionId,'operation',r.id),sufficiencyId:key(c.assumptionId,'sufficient-relief',r.id)}));
   const ids=[injuryId,...alternatives.flatMap(r=>[r.operationId,r.sufficiencyId])];
   if(ids.some(x=>allowed.has(x))||new Set(ids).size!==ids.length)return empty('premise-identity');
   ids.forEach(x=>allowed.add(x));
   bound.push({candidateId:id,assumptionId:c.assumptionId,threatId:threat.id,injuryId,alternatives});
  }
 }
 return {status:context.status,rows,bound,allowed};
}
export function hypotheticalResidualPremiseIds(context){
 const inventory=bindResidualInventory(context);
 return inventory.status==='invalid-evidence'?null:[...inventory.allowed];
}
export function evaluateHypotheticalResiduals({context,sourceId,premises=[]}={}){
 const empty=reason=>({version:'hypothetical-residual-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 const inventory=bindResidualInventory(context);
 if(inventory.status==='invalid-evidence')return empty(inventory.reason);
 const {rows,bound,allowed}=inventory;
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(binding.status!=='bound')return empty(binding.reason);
 const read=binding.read;
 const reviews=[...rows.values()].map(c=>({candidateId:c.candidateId,assumptionId:c.assumptionId,coverageComplete:false,maintenanceStatus:'unresolved',residuals:bound.filter(b=>b.candidateId===c.candidateId).map(b=>{
  const injury=read(b.injuryId);
  const alternatives=b.alternatives.map(r=>{
   const operation=read(r.operationId),sufficiency=read(r.sufficiencyId);
   const ss=[operation.state,sufficiency.state];
   const reliefStatus=signedAll(ss);
   return {...r,operation,sufficiency,reliefStatus};
  });
  const relief=alternatives.some(r=>r.reliefStatus==='supported');
  const conflictObserved=injury.state==='conflicting'||alternatives.some(r=>r.reliefStatus==='conflicting');
  // Coverage is deliberately open: all known failed rescues never prove residual injury.
  const conditionalResidualState=context.status==='partial'?'unresolved':injury.state==='opposed'||relief?'opposed':'unresolved';
  return {threatId:b.threatId,injury,alternatives,conditionalResidualState,conflictObserved,actualResidual:null,coverageComplete:false};
 }),decisionAuthority:false}));
 return {version:'hypothetical-residual-v1',status:context.status,sourceId,reviews,scope:'conditional-claims-only',decisionAuthority:false,evidenceForFormation:false};
}
