import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {SajuError} from '../../core/error.js';
import {elementRelation} from '../../core/elements.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectReferenceTransitNetwork} from '../reference/reference-transit-network-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {projectBodyUseReview,BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';

export const BODY_USE_TIMELINE_VERSION='body-use-timeline-v1-preview';
const layers=['daeun','seun','wolun','ilun'];
const bad=()=>new SajuError('body-use-timeline-input','체용 시간축 정책, 운의 범위 및 분석 시점을 확인해 주세요.');
const uniq=xs=>[...new Set(xs)];
const sort=xs=>uniq(xs).sort();
const key=JSON.stringify;
const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
const pillarText=(f,l)=>l==='daeun'?(f.daeun.band?f.daeun.band.stem+f.daeun.band.branch:null):f.calendar[l]?.pillar?.text??null;
const support=['비견','겁재','편인','정인'];
const burden=['식신','상관','편재','정재','편관','정관'];
function observedFrame(r,natal,selected){
 const base={target:r.calendar.target,calendar:r.calendar,daeun:r.daeun,status:r.status,availableLayers:[],missingLayers:[...selected],arrivals:[],transitNodes:[],newEdges:[],newPaths:[],actorChanges:[],contexts:[],actualImpact:null};
 if(!r.network)return base;
 const g=r.network;
 const arrivals=r.arrivals.filter(a=>selected.includes(a.transitLayer));
 const transitNodes=g.transitNodes.filter(n=>selected.includes(n.transitLayer));
 const availableLayers=selected.filter(l=>arrivals.some(a=>a.transitLayer===l));
 const missingLayers=selected.filter(l=>!availableLayers.includes(l));
 const newEdges=g.newEdges.filter(e=>e.requiredTransitLayers.every(l=>selected.includes(l)));
 const nodes=[...g.natal.nodes,...transitNodes],edges=[...g.natal.edges,...newEdges];
 const byNode=new Map(nodes.map(n=>[n.id,n]));
 const byActor=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const incoming=new Map(nodes.map(n=>[n.id,edges.filter(e=>e.to===n.id)]));
 const edgeBy=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 const find=(a,b,t)=>edgeBy.get(key([a,b,t]));
 const targetActors=new Set(natal.contexts.flatMap(c=>c.scenarios.flatMap(s=>[...s.bodyActorIds,...s.useActorIds])));
 if(natal.contexts.some(c=>c.id==='chart-transit'))for(const a of natal.body.actors)targetActors.add(a.id);
 // Target each native graph node once, including hidden nodes. This is
 // a graph-level extension, not new occurrence-level effective force.
 const targetNodes=uniq([...targetActors].map(id=>byActor.get(id))).filter(Boolean);
 const newPaths=[];
 for(const target of targetNodes){
  const add=(kind,helper,threat,es)=>{
   if(new Set([helper,threat,target].map(id=>byNode.get(id).physicalSlot)).size!==3)return;
   const requiredTransitLayers=sort([helper,threat,target].map(id=>byNode.get(id).transitLayer).filter(Boolean));
   if(!requiredTransitLayers.length)return;
   newPaths.push({id:key([kind,helper,threat,target]),kind,helper,threat,target,edgeIds:es.map(e=>e.id),requiredTransitLayers,threatOrigin:byNode.get(threat).transitLayer?'transit':'natal',local:null,effective:null});
  };
  for(const e of incoming.get(target).filter(e=>e.type==='control')){
   for(const p of incoming.get(e.from).filter(x=>x.type==='control'))add('protection',p.from,e.from,[p,e]);
   for(const b of incoming.get(target).filter(x=>x.type==='generate')){
    const a=find(e.from,b.from,'generate');if(a)add('mediation',b.from,e.from,[a,b,e]);
   }
  }
 }
 const actorChanges=targetNodes.map(nodeId=>{
  const incomingEdges=newEdges.filter(e=>e.to===nodeId),outgoingEdges=newEdges.filter(e=>e.from===nodeId);
  const paths=newPaths.filter(p=>p.target===nodeId);
  const supportEdgeIds=incomingEdges.filter(e=>e.type==='generate').map(e=>e.id);
  const pressureEdgeIds=incomingEdges.filter(e=>e.type==='control').map(e=>e.id);
  return {nodeId,actorIds:byNode.get(nodeId).actorIds,supportEdgeIds,pressureEdgeIds,
   outputEdgeIds:outgoingEdges.filter(e=>e.type==='generate').map(e=>e.id),
   controlEdgeIds:outgoingEdges.filter(e=>e.type==='control').map(e=>e.id),
   existingThreatPathIds:paths.filter(p=>p.threatOrigin==='natal').map(p=>p.id),
   newThreatPathIds:paths.filter(p=>p.threatOrigin==='transit').map(p=>p.id),
   minimalArrivalPathLayerSets:minimalLayerSets(paths.map(p=>p.requiredTransitLayers)),effectiveChange:null};
 });
 const changesByNode=new Map(actorChanges.map(x=>[x.nodeId,x]));
 const arrivalLinks=(actorIds)=>uniq(actorIds.map(id=>byActor.get(id))).filter(id=>changesByNode.has(id));
 const favored=natal.body.native.judgment.favorableElements??[];
 const contexts=natal.contexts.map(c=>{
  const scenarios=c.scenarios.map(s=>{
   const bodyNodeIds=arrivalLinks(s.bodyActorIds),useNodeIds=arrivalLinks(s.useActorIds);
   const helperArrivalIds=c.id==='favorable-helper'?arrivals.filter(a=>bodyNodeIds.some(id=>find(byActor.get(a.id),id,'generate'))).map(a=>a.id):[];
   return {scenarioId:s.id,bodyNodeIds,useNodeIds,helperArrivalIds,conditionSatisfied:null,actualEffect:null};
  });
  const virtualCandidates=c.virtualCandidates.map(v=>({formationId:v.formationId,virtualRole:v.virtualRole,targetElement:v.targetElement,
   relations:arrivals.map(a=>({arrivalId:a.id,bodyToUseRelation:v.virtualRole==='use'?elementRelation(a.element,v.targetElement):elementRelation(v.targetElement,a.element)})),actualTransformation:null,actualEffect:null}));
  return {contextId:c.id,scenarios,virtualCandidates,
   transitUse:c.id==='chart-transit'?{scope:'conditional-arrival-inventory',bodyNodeIds:targetNodes,
    candidates:arrivals.map(a=>({arrivalId:a.id,canonicalTenGod:a.canonicalTenGod,matchesNativeFavorableHint:favored.includes(a.element),
     conditionalRole:support.includes(a.canonicalTenGod)?'support-if-needed':burden.includes(a.canonicalTenGod)?'output-wealth-control-if-capacity':null,actualUse:null})),actualCorrection:null}:null,
   actualApplicability:null};
 });
 return {...base,status:r.status==='partial'||missingLayers.length?'partial':'diagnostic',availableLayers,missingLayers,arrivals,transitNodes,newEdges,newPaths,actorChanges,contexts};
}
// Frame IDs identify slots, not persistent actors. Include the actual
// arriving pillar and node element/occupants in comparison identity.
function signatures(f,natal){
 const byArrival=new Map(f.arrivals.map(a=>[a.id,a]));
 const nodes=new Map(natal.nodes.map(n=>[n.id,key(['natal',n.id])]));
 for(const n of f.transitNodes)nodes.set(n.id,key([n.id,pillarText(f,n.transitLayer),n.element,n.actorIds.map(id=>[id,byArrival.get(id).stem])]));
 return {
  edges:new Map(f.newEdges.map(e=>[key([nodes.get(e.from),nodes.get(e.to),e.type]),e.id])),
  paths:new Map(f.newPaths.map(p=>[key([p.kind,nodes.get(p.helper),nodes.get(p.threat),nodes.get(p.target)]),p.id]))
 };
}
function transition(a,b,natal,selected){
 const base={from:a.target,to:b.target,status:a.status==='unavailable'||b.status==='unavailable'?'unavailable':a.status==='partial'||b.status==='partial'?'partial':'diagnostic',layerChanges:[],removedEdgeIds:[],addedEdgeIds:[],removedPathIds:[],addedPathIds:[],effectiveChange:null};
 if(!natal||base.status==='unavailable')return base;
 const x=signatures(a,natal),y=signatures(b,natal);
 const diff=(l,r)=>[...l].filter(([k])=>!r.has(k)).map(([,id])=>id);
 return {...base,layerChanges:selected.map(l=>({layer:l,before:pillarText(a,l),after:pillarText(b,l)})).filter(q=>q.before!==q.after),
  removedEdgeIds:diff(x.edges,y.edges),addedEdgeIds:diff(y.edges,x.edges),removedPathIds:diff(x.paths,y.paths),addedPathIds:diff(y.paths,x.paths)};
}
export function analyzeBodyUseTimeline(input){
 if(!input||input.policy!==BODY_USE_TIMELINE_VERSION||input.convention!==BODY_USE_CONVENTION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||
 !Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined||input.gender!=null&&!['남','여'].includes(input.gender))throw bad();
 const selected=input.transitLayers===undefined?['daeun','seun']:input.transitLayers;
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(l=>!layers.includes(l)))throw bad();
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i>0&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('body-use-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const c=analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const natal=projectBodyUseReview(c,{policy:BODY_USE_REVIEW_VERSION,convention:input.convention,contextIds:input.contextIds});
 // Native temporal API requires chart.solar. Derive it from the same
 // request birth; never accept a caller-supplied chart or solar metadata.
 const chart=getSaju(input.birth);
 const graph=input.birthBasis==='provisional-chart'?null:analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION}).network;
 const frames=targets.map(target=>observedFrame(projectReferenceTransitNetwork(chart,{birth:input.birth,birthBasis:input.birthBasis,gender:input.gender,target},graph),natal,selected));
 return {version:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,scope:'sampled-conditional-body-use',status:graph?frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic':'restricted',completeHour:natal.completeHour,transitLayers:[...selected],natal,natalGraph:graph,frames,transitions:frames.slice(1).map((f,i)=>transition(frames[i],f,graph,selected)),
 selectionAuthority:false,selectedUse:null,empiricallyValidated:false,actualImpact:null,
 limitations:['natal-scenarios-preserved-not-temporally-resolved','native-approximate-daeun-bands','unavailable-selected-layer-not-negative-evidence','transit-edges-no-locality-or-effective-force','graph-node-paths-not-occurrence-effects','hidden-node-actors-not-independent-supply','conditional-favorable-hints-not-selected-use','no-new-transformation-or-dark-spirit-activation','frame-local-identities-with-pillar-context','sampled-differences-not-continuous-change','no-event-prediction']};
}
