import {analyzePatternRouteSynthesis,PATTERN_ROUTE_SYNTHESIS_VERSION} from './pattern-route-synthesis-v1.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_ROUTE_INTERACTION_VERSION='pattern-route-interaction-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),unique=xs=>[...new Set(xs)];
const intersection=(a,b)=>a.filter(x=>b.includes(x));
const edgeKey=e=>key([e.fromActorId,e.toActorId,e.kind]);
export function compareRouteFootprints(a,b){
 const impacts=(x,y)=>x.edges.filter(e=>e.kind==='control'||e.kind==='combine').flatMap(e=>{
 // A combine has two participants; its direction is not effective control.
 const targets=e.kind==='combine'?[e.fromActorId,e.toActorId]:[e.toActorId];
 return targets.flatMap(actorId=>{
 const uses=y.supplies.filter(s=>s.actorId===actorId||s.donorActorIds.includes(actorId));
 return uses.length?[{edgeId:e.id,kind:e.kind,actorId,affectedSourceActorIds:unique(uses.map(s=>s.actorId)),affectsDonor:uses.some(s=>s.donorActorIds.includes(actorId)),actualRestriction:null}]:[];
 });
 });
 const sharedActorIds=intersection(a.actorIds,b.actorIds);
 const sharedEdgeIds=intersection(a.edges.map(e=>e.id),b.edges.map(e=>e.id));
 const sharedPhysicalRootIds=intersection(a.physicalRootIds,b.physicalRootIds);
 const sharedDonorActorIds=intersection(a.donorActorIds,b.donorActorIds);
 const leftContacts=impacts(a,b),rightContacts=impacts(b,a);
 const exactRescue=a.threatRouteIds.includes(b.routeId)||b.threatRouteIds.includes(a.routeId);
 if(!sharedActorIds.length&&!sharedEdgeIds.length&&!sharedPhysicalRootIds.length&&!sharedDonorActorIds.length&&!leftContacts.length&&!rightContacts.length&&!exactRescue)return null;
 return {leftRouteId:a.routeId,rightRouteId:b.routeId,leftKind:a.kind,rightKind:b.kind,sharedActorIds,sharedEdgeIds,sharedPhysicalRootIds,sharedDonorActorIds,leftContacts,rightContacts,exactRescue,actualConflict:null,actualResolution:null};
}
function footprint(route,original,projected,profiles,rootToPhysical){
 const edges=new Map();
 // Only use sources passing their own declared screen. Retain alternatives
 // in the original canonical record. Do not combine pending-source evidence.
 for(const s of route.sources.filter(x=>x.grounded)){
 const w=(s.type==='original'?original:projected).get(wk(s));
 const e=s.type==='original'?w?.edges:w?.alternatives.find(x=>x.id===s.alternativeId)?.edges;
 if(!e)throw Error('route interaction source missing');
 for(const x of e){
 const id=edgeKey(x);edges.set(id,{id,fromActorId:x.fromActorId,toActorId:x.toActorId,kind:x.kind});
 }
 }
 const actorIds=unique(Object.values(route.roles));
 const supplies=unique([...edges.values()].filter(e=>e.kind!=='combine').map(e=>e.fromActorId)).map(id=>{
 const p=profiles.get(id);if(!p)throw Error('route interaction profile missing');
 // Direct and indirect bases are distinct. Extra optional donors of a
 // directly rooted stem are not asserted as required dependencies.
 const donorActorIds=p.basis==='rooted-generation-observed'?p.rootedGenerationIds:[];
 const rootIds=unique([...p.rootIds,...donorActorIds.flatMap(id=>{
 const d=profiles.get(id);if(!d)throw Error('route interaction donor missing');return d.rootIds;
 })]);
 const physicalRootIds=unique(rootIds.map(id=>{const h=rootToPhysical.get(id);if(!h)throw Error('route interaction physical root missing');return h;}));
 return {actorId:id,basis:p.basis,rootIds,physicalRootIds,donorActorIds,actualSupply:null};
 });
 return {routeId:route.id,kind:route.kind,actorIds,edges:[...edges.values()],supplies,physicalRootIds:unique(supplies.flatMap(s=>s.physicalRootIds)),donorActorIds:unique(supplies.flatMap(s=>s.donorActorIds)),threatRouteIds:route.threatRouteIds,actualEffect:null};
}
export function analyzePatternRouteInteractions(input){
 if(!input||input.policy!==PATTERN_ROUTE_INTERACTION_VERSION||input.target!==undefined)throw new SajuError('pattern-route-interaction-input','격국 경로 상호작용 정책과 시점을 확인해 주세요.');
 const synthesis=analyzePatternRouteSynthesis({...input,policy:PATTERN_ROUTE_SYNTHESIS_VERSION});
 const access=synthesis.base.hidden.transit.access,capacity=access.capacity;
 const frames=synthesis.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const a=access.frames[f.index].scenarios[j],cap=capacity.frames[f.index].scenarios[j],p=synthesis.base.hidden.frames[f.index].scenarios[j];
 if(key(s.activeLayers)!==key(a.activeLayers)||key(s.activeLayers)!==key(cap.activeLayers)||key(s.activeLayers)!==key(p.activeLayers))throw Error('route interaction scope mismatch');
 const profiles=new Map(cap.profiles.map(x=>[x.actorId,x]));
 const rootToPhysical=new Map(a.hidden.flatMap(h=>h.bridges.map(b=>[b.rootId,h.id])));
 const candidates=s.candidates.map(c=>{
 const original=cap.candidates.find(x=>x.candidateId===c.candidateId),projected=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!original||!projected)throw Error('route interaction candidate missing');
 const om=new Map(original.witnesses.map(w=>[wk(w),w])),pm=new Map(projected.witnesses.map(w=>[wk(w),w]));
 const footprints=c.routes.filter(r=>r.grounded).map(r=>footprint(r,om,pm,profiles,rootToPhysical));
 const interactions=[];
 for(let i=0;i<footprints.length;i++)for(let k=i+1;k<footprints.length;k++){
 const left=footprints[i],right=footprints[k],row=compareRouteFootprints(left,right);
 if(row)interactions.push(row);
 }
 const positiveDamage=interactions.filter(x=>(x.leftKind==='damage')!==(x.rightKind==='damage'));
 const contacts=positiveDamage.filter(x=>x.leftContacts.length||x.rightContacts.length);
 return {candidateId:c.candidateId,footprints,interactions,positiveDamageInteractions:positiveDamage.map(x=>[x.leftRouteId,x.rightRouteId]),contactReviewPairs:contacts.map(x=>[x.leftRouteId,x.rightRouteId]),state:!s.completeScope?'scope-incomplete':contacts.length?'cross-role-contact-review':positiveDamage.length?'shared-cross-role-context':c.state,actualOutcome:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:PATTERN_ROUTE_INTERACTION_VERSION,status:synthesis.status,completeHour:synthesis.completeHour,synthesis,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['grounded-source-footprints-only','physical-root-overlap-not-independent-force','donor-overlap-not-exhaustion','control-or-combination-contact-not-effective-restriction','same-direction-edge-not-independent-action','rescue-link-not-neutralization','no-strength-budget-or-priority','no-final-selection']};
}
