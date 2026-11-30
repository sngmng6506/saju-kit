import {reviewHypotheticalRescues} from './hypothetical-rescue-context.mjs';

const states=['supported','opposed','conflicting','unresolved'];
const key=(...xs)=>JSON.stringify(xs);
// Inputs are conditional claims, never evidence that transformation occurred.
// An operating rescue is not necessarily sufficient to neutralize an injury.
export function evaluateHypotheticalResiduals({context,sourceId,premises=[]}={}){
 const empty=reason=>({version:'hypothetical-residual-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(context?.status)||context.decisionAuthority!==false||typeof sourceId!=='string'||!sourceId.trim()||!Array.isArray(premises)||!Array.isArray(context.reviews)||!Array.isArray(context.base?.reviews))return empty('scope');
 const index=(xs,k)=>{const m=new Map(xs.map(x=>[x[k],x]));return m.size===xs.length?m:null;};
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
 const facts=new Map();
 for(const p of premises){
  if(!p||p.sourceId!==sourceId||!allowed.has(p.id)||facts.has(p.id)||!states.includes(p.state)||typeof p.ref!=='string'||!p.ref.trim())return empty('premise-binding');
  facts.set(p.id,p);
 }
 const read=id=>({id,state:facts.get(id)?.state??'unresolved',ref:facts.get(id)?.ref??null});
 const reviews=[...rows.values()].map(c=>({candidateId:c.candidateId,assumptionId:c.assumptionId,coverageComplete:false,maintenanceStatus:'unresolved',residuals:bound.filter(b=>b.candidateId===c.candidateId).map(b=>{
  const injury=read(b.injuryId);
  const alternatives=b.alternatives.map(r=>{
   const operation=read(r.operationId),sufficiency=read(r.sufficiencyId);
   const ss=[operation.state,sufficiency.state];
   const reliefStatus=ss.includes('opposed')?'opposed':ss.includes('conflicting')?'conflicting':ss.every(s=>s==='supported')?'supported':'unresolved';
   return {...r,operation,sufficiency,reliefStatus};
  });
  const relief=alternatives.some(r=>r.reliefStatus==='supported');
  const conflict=injury.state==='conflicting'||alternatives.some(r=>r.reliefStatus==='conflicting');
  // Coverage is deliberately open: all known failed rescues never prove residual injury.
  const conditionalResidualState=context.status==='partial'?'unresolved':injury.state==='opposed'||relief?'opposed':conflict?'conflicting':'unresolved';
  return {threatId:b.threatId,injury,alternatives,conditionalResidualState,actualResidual:null,coverageComplete:false};
 }),decisionAuthority:false}));
 return {version:'hypothetical-residual-v1',status:context.status,sourceId,reviews,scope:'conditional-claims-only',decisionAuthority:false,evidenceForFormation:false};
}
export function reviewHypotheticalResiduals({saju,request,sourceId,premises=[]}={}){
 const context=reviewHypotheticalRescues({saju,request});
 return {...evaluateHypotheticalResiduals({context,sourceId,premises}),context};
}
