import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {SajuError} from '../../core/error.js';
import {tenGodForStem} from '../../core/natal.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectReferenceTransitNetwork} from '../reference/reference-transit-network-v1.js';
import {projectReferenceTransitPaths} from '../reference/reference-transit-paths-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {listFunctionalPatterns} from '../auxiliary/functional-patterns-v1.js';

export const STEM_PERSPECTIVE_TIMELINE_VERSION='stem-perspective-timeline-v1-preview';
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('stem-perspective-timeline-input','기준 천간과 시간축 분석 정책 및 시점을 확인해 주세요.');
const key=JSON.stringify;
const sorted=xs=>[...new Set(xs)].sort();
const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
function makeIndex(actors,nodes,edges){
 const nodeByActor=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n])));
 const byEdge=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 return {actors,nodeByActor,edge:(a,b,kind)=>byEdge.get(key([nodeByActor.get(a).id,nodeByActor.get(b).id,kind]))};
}
// Group by the exact set of arriving layers used by each participant
// tuple. Retain all edge/actor unions and an example, never assert effect.
function review(anchor,m,index,complete){
 const roles=m.roles.map((g,i)=>({role:i,tenGods:g,actorIds:index.actors.filter(a=>a.id!==anchor.id&&g.includes(tenGodForStem(anchor.stem,a.stem))).map(a=>a.id)}));
 const groups=new Map();
 function visit(ids){
  const i=ids.length;
  if(i===roles.length){
   const edges=m.edges.map(([j,k,t])=>index.edge(ids[j],ids[k],t));
   if(edges.some(e=>!e))return;
   const nodes=ids.map(id=>index.nodeByActor.get(id));
   const layers=sorted(nodes.map(n=>n.transitLayer).filter(Boolean));
   const sharedPhysicalSlot=new Set(nodes.map(n=>n.physicalSlot)).size<ids.length;
   const k=key([layers,sharedPhysicalSlot]);
   if(!groups.has(k))groups.set(k,{requiredTransitLayers:layers,sharedPhysicalSlot,witnessCount:0,actorIds:new Set(),edgeIds:new Set(),example:{participantIds:[...ids],edgeIds:edges.map(e=>e.id)},effective:null});
   const g=groups.get(k);g.witnessCount++;ids.forEach(id=>g.actorIds.add(id));edges.forEach(e=>g.edgeIds.add(e.id));return;
  }
  for(const id of roles[i].actorIds){
   if(ids.includes(id))continue;
   const next=[...ids,id];
   if(m.edges.some(([j,k,t])=>j<next.length&&k<next.length&&!index.edge(next[j],next[k],t)))continue;
   visit(next);
  }
 }
 visit([]);
 const evidenceGroups=[...groups.values()].map(g=>({...g,actorIds:sorted(g.actorIds),edgeIds:sorted(g.edgeIds)}));
 const natalWitnessCount=evidenceGroups.filter(g=>!g.requiredTransitLayers.length).reduce((n,g)=>n+g.witnessCount,0);
 const transitGroups=evidenceGroups.filter(g=>g.requiredTransitLayers.length),transitWitnessCount=transitGroups.reduce((n,g)=>n+g.witnessCount,0);
 const minimalTransitLayerSets=minimalLayerSets(transitGroups.map(g=>g.requiredTransitLayers));
 const status=natalWitnessCount||transitWitnessCount?'directed-structure-observed':roles.every(r=>r.actorIds.length)?'coexistence-only':complete?'not-observed':'undetermined';
 return {id:m.id,analogueLabel:m.name,scope:'relative-role-analogue',roles,requiredEdges:m.edges,status,natalWitnessCount,transitWitnessCount,
  observedOnlyWithArrivals:natalWitnessCount===0&&transitWitnessCount>0,minimalTransitLayerSets,
  necessaryTransitLayers:minimalTransitLayerSets[0]?.filter(l=>minimalTransitLayerSets.every(s=>s.includes(l)))??[],
  multiLayerOnly:minimalTransitLayerSets.length>0&&minimalTransitLayerSets.every(s=>s.length>1),evidenceGroups,actualFormation:null};
}
function frame(r,natal,selected,catalog){
 const {calendar,daeun,status}=r;
 const base={target:calendar.target,calendar,daeun,status,availableLayers:[],arrivals:[],transitNodes:[],newEdges:[],newPaths:[],pairs:[],branchGroups:null,views:[],actualImpact:null};
 if(!r.network)return base;
 const g=r.network;
 const index=makeIndex([...r.actors,...r.arrivals],[...g.natal.nodes,...g.transitNodes],[...g.natal.edges,...g.newEdges]);
 const availableLayers=sorted(r.arrivals.map(a=>a.transitLayer));
 const views=r.references.filter(v=>selected.includes(v.position)).map(v=>{
  const baseline=natal.views.find(x=>x.position===v.position);
  if(!v.available)return {...v,motifs:[],change:null};
  const a=r.actors.find(a=>a.id===v.anchorId);
  const motifs=catalog.map(m=>review(a,m,index,r.completeHour&&daeun.status!=='unavailable'));
  if(motifs.some((m,i)=>m.natalWitnessCount!==baseline.motifs[i].natalWitnessCount))throw Error('natal motif invariance');
  const change=g.anchorChanges.find(x=>x.anchorId===v.anchorId);
  const paths=r.pathChanges.anchorChanges.find(x=>x.anchorId===v.anchorId);
  const incoming=g.newEdges.filter(e=>change.newIncomingEdgeIds.includes(e.id)),outgoing=g.newEdges.filter(e=>change.newOutgoingEdgeIds.includes(e.id));
  return {...v,motifs,change:{supportEdgeIds:incoming.filter(e=>e.type==='generate').map(e=>e.id),pressureEdgeIds:incoming.filter(e=>e.type==='control').map(e=>e.id),
   outputEdgeIds:outgoing.filter(e=>e.type==='generate').map(e=>e.id),controlEdgeIds:outgoing.filter(e=>e.type==='control').map(e=>e.id),
   ...paths,effectiveChange:null}};
 });
 const pathIds=new Set(views.flatMap(v=>v.change?[...v.change.newPathsForExistingThreatIds,...v.change.newPathsForNewThreatIds]:[]));
 const pairIds=new Set(views.flatMap(v=>v.pairIds));
 return {...base,availableLayers,arrivals:r.arrivals,transitNodes:g.transitNodes,newEdges:g.newEdges,newPaths:r.pathChanges.newPaths.filter(p=>pathIds.has(p.id)),pairs:r.pairs.filter(p=>pairIds.has(p.id)),branchGroups:r.groups,views};
}
const layerPillar=(f,l)=>l==='daeun'?(f.daeun.band?f.daeun.band.stem+f.daeun.band.branch:null):f.calendar[l]?.pillar?.text??null;
function transition(a,b){
 const base={from:a.target,to:b.target,status:a.status==='unavailable'||b.status==='unavailable'?'unavailable':a.status==='partial'||b.status==='partial'?'partial':'diagnostic',layerChanges:[],motifChanges:[],effectiveChange:null};
 if(base.status==='unavailable')return base;
 const layerChanges=['daeun','seun','wolun','ilun'].map(layer=>({layer,before:layerPillar(a,layer),after:layerPillar(b,layer)})).filter(r=>r.before!==r.after);
 const motifChanges=[];
 for(const v of b.views.filter(v=>v.available)){
  const prior=a.views.find(x=>x.position===v.position);
  if(!prior?.available)continue;
  const signature=m=>({status:m.status,natalWitnessCount:m.natalWitnessCount,transitWitnessCount:m.transitWitnessCount,minimalTransitLayerSets:m.minimalTransitLayerSets,groupCounts:m.evidenceGroups.map(g=>({requiredTransitLayers:g.requiredTransitLayers,sharedPhysicalSlot:g.sharedPhysicalSlot,witnessCount:g.witnessCount})).sort((a,b)=>key(a).localeCompare(key(b)))});
  for(const m of v.motifs){
   const before=signature(prior.motifs.find(x=>x.id===m.id)),after=signature(m);
   if(key(before)!==key(after))motifChanges.push({position:v.position,motifId:m.id,before,after,effectiveChange:null});
  }
 }
 return {...base,layerChanges,motifChanges};
}
export function analyzeStemPerspectiveTimeline(input){
 if(!input||input.policy!==STEM_PERSPECTIVE_TIMELINE_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||
 !Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined||
 input.gender!=null&&!['남','여'].includes(input.gender))throw bad();
 const selected=input.referencePositions??positions;
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(p=>!positions.includes(p)))throw bad();
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i>0&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('stem-perspective-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const chart=getSaju(input.birth),completeHour=chart.pillars.hour!==null,restricted=input.birthBasis==='provisional-chart';
 const n=restricted?null:analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION});
 const catalog=listFunctionalPatterns();
 const natalIndex=n?makeIndex(n.actors,n.network.nodes,n.network.edges):null;
 const natal=n?{actors:n.actors,graph:n.network,views:n.references.filter(v=>selected.includes(v.position)).map(v=>({position:v.position,available:v.available,anchorId:v.anchorId,motifs:v.available?catalog.map(m=>review(n.actors.find(a=>a.id===v.anchorId),m,natalIndex,completeHour)):[]}))}:null;
 const frames=targets.map(target=>frame(projectReferenceTransitPaths(projectReferenceTransitNetwork(chart,{birth:input.birth,birthBasis:input.birthBasis,gender:input.gender,target},n?.network)),natal,selected,catalog));
 return {version:STEM_PERSPECTIVE_TIMELINE_VERSION,canonicalReference:'day',scope:'sampled-relative-structure',status:restricted?'restricted':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',completeHour,referencePositions:[...selected],natal,frames,
 transitions:frames.slice(1).map((f,i)=>transition(frames[i],f)),selectionAuthority:false,empiricallyValidated:false,actualImpact:null,
 limitations:['non-day-relative-analogue-not-classical-formation','natal-graph-preserved-not-effective-persistence','transit-locality-and-effective-strength-unresolved','minimal-layer-sets-not-causal-counterfactual','tuple-count-not-independent-supply','group-example-not-complete-tuple-list','transition-compares-count-and-layer-sets-not-tuple-identity','frame-local-transit-ids-use-frame-pillar-context','sampled-targets-not-continuous-change','no-event-prediction']};
}
