import {transformationObservation} from './request-observation.mjs';
import {reviewTransformationRescues} from './rescue-context.mjs';
import {observeSharedActionContext} from './shared-action-context.mjs';
import {composeRetentionContext} from './retention-context.mjs';
import {composeTargetContext} from './target-context.mjs';

export function bindSharedThreatContext({legacy,shared,target}={}){
 const invalid=reason=>({version:'shared-threat-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(shared?.status)||target?.status!==shared.status||shared.decisionAuthority!==false||target.decisionAuthority!==false||legacy?.decisionAuthority!==false)return invalid('upstream-scope');
 if(![legacy.reviews,legacy.threatReview,shared.actions,shared.rootSlots,target.reviews].every(Array.isArray))return invalid('inventory');
 const index=(rows,key)=>{const m=new Map(rows.map(x=>[x[key],x]));return m.size===rows.length?m:null;};
 const actions=index(shared.actions,'edgeId'),threats=index(legacy.threatReview,'candidateId'),targets=index(target.reviews,'candidateId'),rescues=index(legacy.reviews,'candidateId');
 if(!actions||!threats||!targets||!rescues||threats.size!==targets.size||rescues.size!==targets.size)return invalid('candidate-parity');
 const reviews=[];
 for(const [id,t] of threats){
  const r=rescues.get(id),ctx=targets.get(id);
  if(!r||!ctx||!Array.isArray(t.threats)||!Array.isArray(r.rescues))return invalid('candidate-inventory');
  const ts=index(t.threats,'id'),rs=index(r.rescues,'id');
  if(!ts||!rs||t.threats.some(x=>x.candidateId!==id)||r.rescues.some(x=>x.candidateId!==id||!ts.has(x.threatId)))return invalid('binding');
  const bind=(edge)=>{const a=actions.get(edge?.id);return a&&a.from===edge.from&&a.to===edge.to&&a.kind===edge.kind&&a.effective===null?{ref:edge.id,status:'bound',observation:a}:{ref:edge?.id??null,status:'unmapped'};};
  const root=(position)=>({position,observations:ctx.targetRoots.filter(x=>x.position===position)});
  const threatBindings=t.threats.map(x=>{
   const f=x.facts;
   let paths=[],roots=[];
   if(x.kind==='direct-control')paths=[bind(f.edge)];
   if(x.kind==='supply-interruption')paths=[bind(f.controller),bind(f.supply)];
   if(x.kind==='root-clash')roots=[root(f.position)];
   if(x.kind==='element-root-clash')roots=[root(f.root.position)];
   return {threatId:x.id,kind:x.kind,paths,roots,scope:x.scope,injuryConfirmed:null};
  });
  const rescueBindings=r.rescues.map(x=>{
   const f=x.facts;
   let paths=[],roots=[];
   if(x.kind==='protection')paths=[bind(f.helper),bind(f.threat)];
   if(x.kind==='mediation')paths=[bind(f.first),bind(f.second),bind(f.threat)];
   if(x.kind==='alternative-supply')paths=[bind(f.alternative),bind(f.original)];
   if(x.kind==='alternative-root')roots=[root(f.root.position)];
   return {rescueId:x.id,threatId:x.threatId,kind:x.kind,paths,roots,resources:x.resources,effective:null};
  });
  reviews.push({candidateId:id,threatBindings,rescueBindings,unmappedPathCount:[...threatBindings,...rescueBindings].flatMap(x=>x.paths).filter(p=>p.status==='unmapped').length,coverageComplete:false,maintenanceStatus:'unresolved'});
 }
 return {version:'shared-threat-context-v1',status:shared.status,reviews,decisionAuthority:false};
}
export function reviewSharedThreatContext({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const legacy=reviewTransformationRescues({saju,request:observation});
 const shared=observeSharedActionContext({saju,request:observation});
 const competition=legacy.context.competition;
 const retention=composeRetentionContext({competition,shared});
 const target=composeTargetContext({competition,shared,retention});
 return {...bindSharedThreatContext({legacy,shared,target}),legacy,shared,retention,target};
}
