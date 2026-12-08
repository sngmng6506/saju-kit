import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectReferenceTransitNetwork} from '../reference/reference-transit-network-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {BODY_USE_CONVENTION,listBodyUseContexts} from './body-use-v1.js';
import {projectBodyUseReview,BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';

export const BODY_USE_TIMELINE_VERSION='body-use-timeline-v1-preview';
const bad=()=>new SajuError('body-use-timeline-input','체용 시간축 정책과 분석 범위를 확인해 주세요.');
const key=JSON.stringify,unique=xs=>[...new Set(xs)],sorted=xs=>unique(xs).sort();
const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
const layers=['daeun','seun','wolun','ilun'];
const sourceLayers=['daeun','seun'];
const sourceLayer=l=>sourceLayers.includes(l);
const ids=xs=>xs.map(x=>x.id);
function validate(input){
 if(!input||input.policy!==BODY_USE_TIMELINE_VERSION||input.convention!==BODY_USE_CONVENTION||
 !input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||
 !Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.gender!=null&&!['남','여'].includes(input.gender)||
 (input.contextIds!==undefined&&(!Array.isArray(input.contextIds)||!input.contextIds.length||new Set(input.contextIds).size!==input.contextIds.length||input.contextIds.some(id=>!listBodyUseContexts().some(c=>c.id===id)))))throw bad();
}
function makeFrame(r,review){
 const base={target:r.calendar.target,status:r.status,calendar:r.calendar,daeun:r.daeun,availableLayers:[],arrivals:[],transitNodes:[],newEdges:[],pairs:[],branchGroups:null,paths:[],actorChanges:[],contexts:[],actualImpact:null};
 if(!r.network)return base;
 const g=r.network,nodes=[...g.natal.nodes,...g.transitNodes],edges=[...g.natal.edges,...g.newEdges];
 const byNode=new Map(nodes.map(n=>[n.id,n])),nodeByActor=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n])));
 const incoming=new Map(nodes.map(n=>[n.id,edges.filter(e=>e.to===n.id)]));
 const edgeBy=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 const find=(a,b,t)=>edgeBy.get(key([a,b,t]));
 // Extend the existing graph path template to *all observed natal nodes*,
 // including branch element nodes. These are not native occurrence paths.
 const paths=[];
 for(const target of g.natal.nodes){
  const add=(kind,helper,threat,es)=>{
   const ns=[byNode.get(helper),byNode.get(threat),target];
   if(new Set(ns.map(n=>n.physicalSlot)).size!==3)return;
   const requiredTransitLayers=sorted(ns.map(n=>n.transitLayer).filter(Boolean));
   if(!requiredTransitLayers.length)return;
   paths.push({id:key([kind,helper,threat,target.id]),kind,helper,threat,target:target.id,edgeIds:ids(es),
    requiredTransitLayers,threatOrigin:byNode.get(threat).transitLayer?'transit':'natal',scope:'extended-graph-node-path',effective:null});
  };
  for(const e of incoming.get(target.id).filter(e=>e.type==='control')){
   for(const p of incoming.get(e.from).filter(e=>e.type==='control'))add('protection',p.from,e.from,[p,e]);
   for(const m of incoming.get(target.id).filter(e=>e.type==='generate')){
    const p=find(e.from,m.from,'generate');if(p)add('mediation',m.from,e.from,[p,m,e]);
   }
  }
 }
 const actorChanges=review.body.actors.map(a=>{
  const n=nodeByActor.get(a.id);
  const inc=g.newEdges.filter(e=>e.to===n.id),out=g.newEdges.filter(e=>e.from===n.id);
  const ps=paths.filter(p=>p.target===n.id);
  return {actorId:a.id,nodeId:n.id,supportEdgeIds:ids(inc.filter(e=>e.type==='generate')),pressureEdgeIds:ids(inc.filter(e=>e.type==='control')),outputEdgeIds:ids(out.filter(e=>e.type==='generate')),controlEdgeIds:ids(out.filter(e=>e.type==='control')),
   pathsForNatalThreatIds:ids(ps.filter(p=>p.threatOrigin==='natal')),pathsForTransitThreatIds:ids(ps.filter(p=>p.threatOrigin==='transit')),effectiveChange:null};
 });
 const changes=new Map(actorChanges.map(a=>[a.actorId,a]));
 const arrivalCandidates=r.arrivals.map(a=>{
  const n=nodeByActor.get(a.id),support=g.newEdges.filter(e=>e.from===n.id&&e.type==='generate'&&g.natal.nodes.some(x=>x.id===e.to));
  const control=g.newEdges.filter(e=>e.from===n.id&&e.type==='control'&&g.natal.nodes.some(x=>x.id===e.to));
  const protection=paths.filter(p=>p.helper===n.id);
  return {actorId:a.id,layer:a.transitLayer,scope:sourceLayer(a.transitLayer)?'source-context-layer':'short-cycle-extension',canonicalTenGod:a.canonicalTenGod,
   supportEdgeIds:ids(support),controlEdgeIds:ids(control),helperPathIds:ids(protection),actualUse:null};
 });
 const contexts=review.contexts.map(c=>{
  const original=review.body.contexts.find(x=>x.id===c.id);
  const scenarios=c.scenarios.map(s=>{
   const members=unique([...s.bodyActorIds,...s.useActorIds]);
   const nodeIds=new Set(members.map(id=>changes.get(id).nodeId));
   const linked=paths.filter(p=>nodeIds.has(p.target));
   const arrivingHelpers=arrivalCandidates.filter(a=>a.supportEdgeIds.some(id=>nodeIds.has(g.newEdges.find(e=>e.id===id).to))||a.helperPathIds.some(id=>linked.some(p=>p.id===id)));
   return {scenarioId:s.id,bodyActorIds:s.bodyActorIds,useActorIds:s.useActorIds,affectedActorIds:members,pathIds:ids(linked),
    minimalArrivalPathLayerSets:minimalLayerSets(linked.map(p=>p.requiredTransitLayers)),arrivingHelperActorIds:arrivingHelpers.map(a=>a.actorId),conditionSatisfied:null,actualEffect:null};
  });
  const virtualCandidates=c.virtualCandidates.map(v=>({formationId:v.formationId,virtualRole:v.virtualRole,targetElement:v.targetElement,relations:r.arrivals.map(a=>({arrivalId:a.id,bodyToUseRelation:v.virtualRole==='use'?elementRelation(a.element,v.targetElement):elementRelation(v.targetElement,a.element)})),actualTransformation:null,actualEffect:null}));
  // No incoming actor is promoted to an existing natal scenario role.
  // Source chart/transit explicitly refers to years and great luck.
  return {contextId:c.id,natalStatus:c.status,status:c.id==='chart-transit'?'temporal-evidence-available':c.status,
   bodyActorIds:original.bodyActorIds,useActorIds:original.useActorIds,scenarios,virtualCandidates,
   arrivalCandidates:c.id==='chart-transit'?arrivalCandidates:[],
   obligations:c.obligations,actualApplicability:null,actualUse:null};
 });
 const sourceExampleContext={wealthOfficerArrivalIds:ids(r.arrivals.filter(a=>['편재','정재','편관','정관'].includes(a.canonicalTenGod))),
  metalEarthArrivalIds:ids(r.arrivals.filter(a=>['metal','earth'].includes(a.element))),
  horseArrivalLayers:layers.filter(l=>l==='daeun'?r.daeun.band?.branch==='오':r.calendar[l].pillar.branch==='오'),actualCorrection:null};
 return {...base,availableLayers:sorted(r.arrivals.map(a=>a.transitLayer)),arrivals:r.arrivals,transitNodes:g.transitNodes,newEdges:g.newEdges,pairs:r.pairs,branchGroups:r.groups,paths,actorChanges,contexts,sourceExampleContext};
}
function layerPillar(f,l){return l==='daeun'?f.daeun.band?.text??null:f.calendar[l].pillar.text;}
function transition(a,b){
 const base={from:a.target,to:b.target,status:a.status==='unavailable'||b.status==='unavailable'?'unavailable':a.status==='partial'||b.status==='partial'?'partial':'diagnostic',layerChanges:[],actorChanges:[],actualImpact:null};
 if(base.status==='unavailable')return base;
 const layerChanges=layers.map(layer=>({layer,before:layerPillar(a,layer),after:layerPillar(b,layer)})).filter(x=>x.before!==x.after);
 // IDs are frame-local; include involved layer pillar text so that the
 // same structural ID with a different arriving pillar is not unchanged.
 function signature(f,row){
  const edgeBy=new Map(f.newEdges.map(e=>[e.id,e])),pathBy=new Map(f.paths.map(p=>[p.id,p]));
  const decorate=(id,x)=>key([id,x.requiredTransitLayers.map(l=>[l,layerPillar(f,l)])]);
  return sorted([...row.supportEdgeIds,...row.pressureEdgeIds,...row.outputEdgeIds,...row.controlEdgeIds].map(id=>decorate(id,edgeBy.get(id))).concat([...row.pathsForNatalThreatIds,...row.pathsForTransitThreatIds].map(id=>decorate(id,pathBy.get(id)))));
 }
 const actorChanges=b.actorChanges.flatMap(row=>{
  const before=signature(a,a.actorChanges.find(x=>x.actorId===row.actorId)),after=signature(b,row);
  const bs=new Set(before),as=new Set(after),added=after.filter(x=>!bs.has(x)),removed=before.filter(x=>!as.has(x));
  return added.length||removed.length?[{actorId:row.actorId,added,removed,actualChange:null}]:[];
 });
 return {...base,layerChanges,actorChanges};
}
export function analyzeBodyUseTimeline(input){
 validate(input);
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i&&stamp(t)<=stamp(targets[i-1])))throw new SajuError('body-use-timeline-order','분석 시점은 중복 없이 시간순으로 지정해 주세요.');
 const chart=getSaju(input.birth),restricted=input.birthBasis==='provisional-chart';
 const c=analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const natal=projectBodyUseReview(c,{policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION,contextIds:input.contextIds});
 const network=restricted?null:analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION}).network;
 const frames=targets.map(target=>makeFrame(projectReferenceTransitNetwork(chart,{birth:input.birth,birthBasis:input.birthBasis,gender:input.gender,target},network),natal));
 return {version:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,status:restricted?'restricted':frames.some(f=>f.status==='partial')?'partial':'diagnostic',completeHour:natal.completeHour,natal,natalGraph:network,frames,transitions:frames.slice(1).map((f,i)=>transition(frames[i],f)),selectionAuthority:false,selectedUse:null,empiricallyValidated:false,actualImpact:null,
 limitations:['natal-review-invariant-not-effective-persistence','source-year-great-luck-short-cycle-extension','graph-node-not-occurrence-path','shared-hidden-slot-not-independent-supply','arrival-not-effective-use','new-path-not-confirmed-recovery','minimal-path-layer-sets-not-causality','no-virtual-transformation-or-dark-spirit-activation','frame-local-ids-with-layer-pillar-context','sampled-not-continuous','no-fortune-or-event-prediction']};
}
