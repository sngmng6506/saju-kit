import {getSaju} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceTransitJoint,REFERENCE_TRANSIT_JOINT_VERSION} from './reference-transit-joint-v1.js';
import {projectReferenceTransitKinship} from './reference-transit-kinship-v1.js';
export const REFERENCE_TRANSIT_TIMELINE_VERSION='reference-transit-timeline-v1-preview';
const key=x=>JSON.stringify(x);
const stamp=t=>[t.y,t.m,t.d,t.hh,t.mm].reduce((a,b)=>a*100+b,0);
const positions=['year','month','day','hour'];
// A transit slot ID alone is not stable across target dates. Include the
// actual pillar and represented actors; no claim of continuous identity.
function snapshot(r,selected,kinship){
 const selectedSet=new Set(selected), anchors=r.references.filter(x=>selectedSet.has(x.position));
 const graph=r.network;
 if(!graph)return {target:r.calendar.target,status:r.status,daeun:r.daeun,calendar:r.calendar,anchors:[],features:[],kinship:null};
 const nodeBy=new Map([...graph.natal.nodes,...graph.transitNodes].map(n=>[n.id,n]));
 const arrivals=new Map(r.arrivals.map(a=>[a.id,a]));
 const pillars=Object.fromEntries(r.joint.availableLayers.map(l=>[l,l==='daeun'?r.daeun.band:r.calendar[l].pillar]));
 const nodeKey=id=>{
  const n=nodeBy.get(id);
  return n.transitLayer?key([id,pillars[n.transitLayer].text,n.actorIds.map(a=>arrivals.get(a).stem).sort()]):id;
 };
 const features=new Map();
 const put=(kind,identity,data)=>{
  const id=key([kind,identity]);
  features.set(id,{id,kind,...data});
 };
 for(const a of anchors.filter(x=>x.available)){
  const c=graph.anchorChanges.find(x=>x.anchorId===a.anchorId);
  const ids=new Set([...c.newIncomingEdgeIds,...c.newOutgoingEdgeIds]);
  for(const e of graph.newEdges.filter(e=>ids.has(e.id))){
   put('edge',[nodeKey(e.from),nodeKey(e.to),e.type],{from:nodeKey(e.from),to:nodeKey(e.to),type:e.type,requiredTransitLayers:e.requiredTransitLayers});
  }
  for(const p of r.pathChanges.newPaths.filter(p=>p.target===c.nodeId)){
   put('path',[p.kind,nodeKey(p.helper),nodeKey(p.threat),nodeKey(p.target)],{pathKind:p.kind,helper:nodeKey(p.helper),threat:nodeKey(p.threat),target:nodeKey(p.target),requiredTransitLayers:p.requiredTransitLayers});
  }
 }
 for(const g of r.joint.groups.filter(g=>g.newMembership)){
  // Membership identity is independent of its interchangeable witnesses.
  const witnesses=g.occurrenceWitnesses.map(w=>w.map(l=>pillars[l]?key([l,pillars[l].text]):l)).map(w=>w.sort()).sort((a,b)=>key(a).localeCompare(key(b)));
  put('group',[g.type,g.members],{groupType:g.type,members:g.members,witnesses,minimalLayerSets:g.minimalLayerSets});
 }
 if(kinship)for(const v of kinship.views)for(const row of v.primary)for(const id of row.arrivalIds??[]){
  const a=arrivals.get(id);
  put('kinship-arrival',[v.sourceId,row.id,id,pillars[a.transitLayer].text],{sourceId:v.sourceId,role:row.role,arrivalId:id,stem:a.stem,transitLayer:a.transitLayer});
 }
 return {target:r.calendar.target,status:r.status,daeun:r.daeun,calendar:r.calendar,anchors:anchors.map(a=>({position:a.position,available:a.available,anchorId:a.anchorId})),features:[...features.values()].sort((a,b)=>a.id.localeCompare(b.id)),kinship:kinship?{status:kinship.status,convention:kinship.convention,sources:kinship.sources}:null};
}
export function compareReferenceSnapshots(before,after){
 if(before.status==='unavailable'||after.status==='unavailable')return {status:'unavailable',appeared:[],disappeared:[],retained:[],modified:[],effectiveChange:null};
 const a=new Map(before.features.map(f=>[f.id,f])),b=new Map(after.features.map(f=>[f.id,f]));
 return {status:before.status==='partial'||after.status==='partial'?'partial':'diagnostic',appeared:[...b.keys()].filter(id=>!a.has(id)),disappeared:[...a.keys()].filter(id=>!b.has(id)),retained:[...b.keys()].filter(id=>a.has(id)),modified:[...b.keys()].filter(id=>a.has(id)&&key(a.get(id))!==key(b.get(id))),effectiveChange:null};
}
export function analyzeReferenceTransitTimeline(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_TIMELINE_VERSION||!input.birth||!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>120)throw new SajuError('reference-transit-timeline-input','1~120개의 분석 시점을 지정해 주세요.');
 const selected=input.referencePositions??positions;
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(p=>!positions.includes(p)))throw new SajuError('reference-positions','기준 천간 위치를 확인해 주세요.');
 if(input.convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(input.convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i>0&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('reference-transit-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const saju=getSaju(input.birth),frames=targets.map(target=>{
  const r=analyzeReferenceTransitJoint({...input,target,policy:REFERENCE_TRANSIT_JOINT_VERSION});
  const kinship=input.convention===undefined?null:projectReferenceTransitKinship(r,{saju,birthBasis:input.birthBasis,convention:input.convention});
  return snapshot(r,selected,kinship);
 });
 const transitions=frames.slice(1).map((frame,i)=>({from:frames[i].target,to:frame.target,...compareReferenceSnapshots(frames[i],frame)}));
 return {version:REFERENCE_TRANSIT_TIMELINE_VERSION,scope:'sampled-observation-difference',referencePositions:[...selected],frames,transitions,selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:['snapshot-presence-not-effective-change','no-exact-transition-or-continuous-persistence','transit-identity-includes-pillar-and-actors','group-membership-witness-change-not-transformation','daily-layer-may-vary-between-monthly-samples','kinship-arrival-not-person-or-event']};
}
