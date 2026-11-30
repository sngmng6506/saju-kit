// Single-slot synthetic perturbations. Not calendrically verified births.
import {reviewTransformationRouteReadiness} from './transformation-route-readiness.mjs';
import {reviewJointTransformation} from './joint-transformation.mjs';
import {auditRouteOrderSensitivity} from './route-order-sensitivity.mjs';
import {BRANCHES,STEMS} from '../../src/core/ganji.js';
import {chartFromText} from './transformation-source-audit.mjs';
const order=['year','month','day','hour'];
const key=(...xs)=>JSON.stringify(xs);
function build(pillars){
 const saju=chartFromText(pillars),r=reviewTransformationRouteReadiness(saju),j=reviewJointTransformation(saju);
 return {saju,r,nodes:new Map(j.nodes.map(n=>[n.id,n]))};
}
function sameLiteral(before,after,slot){
 const [layer,p]=slot.split(':');
 return before.pillars[p]?.[layer]===after.pillars[p]?.[layer];
}
function compare(a,b,editedSlot){
 const next=new Map(b.r.candidates.map(c=>[c.candidateId,c]));
 const rows=[];
 for(const x of a.r.candidates){
  const y=next.get(x.candidateId),n=a.nodes.get(x.candidateId);
  if(!y||y.target!==x.target||!n.slots.every(s=>sameLiteral(a.saju,b.saju,s)))continue;
  const ys=new Map(y.routes.map(r=>[r.id,r]));
  const changed=[],stable=[];
  for(const r of x.routes){
   const q=ys.get(r.id);
   if(!q||!r.actors.every(z=>sameLiteral(a.saju,b.saju,z.slot))||!sameLiteral(a.saju,b.saju,r.recipient.slot))continue;
   const axes=Object.keys(r.features).filter(k=>r.features[k]!==q.features[k]);
   const row={routeId:r.id,changedAxes:axes,before:r.readiness,after:q.readiness};
   (axes.length||r.readiness!==q.readiness?changed:stable).push(row);
  }
  rows.push({candidateId:x.candidateId,editedSlot,stableRouteCount:stable.length,changedRoutes:changed,
   matchedRouteCount:stable.length+changed.length,formationConfirmed:null});
 }
 return rows;
}
export function auditTransformationOrderChart(pillars,{perturb=true}={}){
 const a=build(pillars);
 const ablation=a.r.candidates.map(c=>auditRouteOrderSensitivity(c,a.r.completeHour));
 const interventions=[];
 if(perturb&&a.r.completeHour){
  // Deterministic nearest same-parity replacement. Each is a separate
  // synthetic experiment; no monotonic whole-chart assumption.
  for(let i=0;i<4;i++)for(const layer of ['stem','branch']){
   const p=order[i],old=pillars[i],chars=layer==='stem'?STEMS:BRANCHES;
   const idx=layer==='stem'?0:1,v=chars[(chars.indexOf(old[idx])+2)%chars.length];
   const next=pillars.slice();next[i]=idx===0?v+old[1]:old[0]+v;
   const b=build(next),editedSlot=layer+':'+p;
   interventions.push({editedSlot,from:old[idx],to:v,pillars:next,comparisons:compare(a,b,editedSlot)});
  }
 }
 return {version:'transformation-order-chart-audit-v1',status:a.r.status,pillars:pillars.slice(),ablation,interventions,
  interventionScope:'single-slot-same-parity-synthetic',selectionAuthority:false,accuracy:null};
}
