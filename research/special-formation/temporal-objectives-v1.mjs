import {getSaju} from '../../src/core/calendar.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../../src/features/transit/temporal-context.js';
import {layerArrivals} from '../../src/features/transit/arrivals.js';
import {observeConditionalArrivals} from '../../src/features/transit/conditional-arrivals.js';
import {observePatternTransit} from '../../src/features/transit/pattern-arrivals.js';
import {buildUsefulElementObjectivesBundle} from './useful-element-objectives-v1.mjs';

const id=(...parts)=>JSON.stringify(parts);
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const unique=xs=>[...new Set(xs)];
const base=()=>({version:'temporal-objectives-research-v1',decisionAuthority:false,actualForce:null,actualOutcome:null,usefulElement:null,favorableElements:null,unfavorableElements:null,score:null});
const interval=(t,layer)=>{
 const c=t.calendar;
 switch(layer){
  case 'daeun':return {kind:'civil-year-band',fromYear:t.daeun.band.fromYear,toYear:t.daeun.band.toYear,exactTransitionResolved:false};
  case 'seun':return {kind:'solar-year',year:c.seun.year,startsAt:c.seun.startsAt,endsBefore:c.seun.endsBefore};
  case 'wolun':return {kind:'solar-month',solarYear:c.wolun.solarYear,month:c.wolun.month,startsAt:c.wolun.startsAt,endsBefore:c.wolun.endsBefore};
  case 'ilun':return {kind:'civil-day',date:c.ilun.date,dayBoundary:c.ilun.dayBoundary};
  default:throw Error('unknown temporal layer');
 }
};
// A single chart owner; target data never enters natal inference.
export function analyzeTemporalObjectives(input){
 return buildTemporalObjectivesBundle(input).result;
}
export function buildTemporalObjectivesBundle({birth,birthBasis,target,gender}={}){
 return createRequest({birth,birthBasis,gender}).evaluate(target);
}
// Internal research composition only. The evaluator never leaves this
// module; the natal cache is local to one synchronous request. Validate
// each temporal endpoint before projecting it, in original call order.
function createRequest({birth,birthBasis,gender}){
 const saju=getSaju(birth);
 const normalized={...saju.solar,hh:birth.hh??null,mm:birth.mm??null,calendar:'solar',timezone:birth.timezone??'Asia/Seoul'};
 let fixed;
 function evaluate(target){
  const temporal=evaluateTemporalContext({chart:saju,birth:normalized,birthBasis,target,gender,policy:TEMPORAL_CONTEXT_VERSION});
  fixed??=buildUsefulElementObjectivesBundle({saju,birth:normalized,birthBasis});
  const {result:natal,pattern}=fixed;
  return {saju,pattern,result:{natal,temporal,review:project(natal,temporal)}};
 }
 return {saju,evaluate};
}
// Only internal read-only projectors may consume these request-owned
// bundles. No caller-provided natal evidence, global cache, or public export.
export function buildTemporalObjectivesPair({birth,birthBasis,gender,from,to}={},projectEndpoint=b=>b.result){
 const request=createRequest({birth,birthBasis,gender});
 const a=projectEndpoint(request.evaluate(from));
 const b=projectEndpoint(request.evaluate(to));
 return {saju:request.saju,a,b};
}
function project({synthesis:s,formation:f,objectiveReview:o},t){
 const out={...base(),status:t.status,natalStatus:o.status,completeHour:t.completeHour,decadeStatus:t.daeun.status,
  layers:[],arrivals:[],objectiveContexts:[],roleContacts:[],groupAnchorRefs:[],dayContext:null,
  limitations:['no-retroactive-natal-resolution','arrival-not-natal-actor','membership-not-effect','no-exact-decade-transition','no-expanded-chart','no-empirical-prediction']};
 need(o.decisionAuthority===false&&f.decisionAuthority===false&&t.selectionAuthority===false,'authority boundary');
 if(!t.observations)return out;
 need(o.status===t.status&&f.completeHour===t.completeHour,'natal/temporal scope mismatch');
 const obs=t.observations,layerIds=new Map(),arrivalIndex=new Map();
 for(const l of obs.layers){
  const window=interval(t,l.id),key=id('temporal-layer',l.id,window,l.pillar.text);
  layerIds.set(l.id,key);out.layers.push({id:key,layer:l.id,interval:window,pillar:l.pillar});
  for(const a of layerArrivals(l)){
   const aid=id(key,a.location,a.stem,a.role??null);
   need(!arrivalIndex.has(aid),'duplicate arrival');
   const tenGod=a.location==='stem'?l.stem.tenGod:l.branch.hiddenStems.find(x=>x.stem===a.stem&&x.role===a.role).tenGod;
   const row={id:aid,layerId:key,...a,tenGod,effective:null};
   arrivalIndex.set(aid,row);out.arrivals.push(row);
  }
 }
 const arrivalRef=(layer,a)=>{
  const key=id(layerIds.get(layer),a.location,a.stem,a.role??null);
  need(arrivalIndex.has(key),'unknown arrival');return key;
 };
 const elementRefs=element=>out.arrivals.filter(a=>a.element===element).map(a=>a.id);
 const actors=new Map(f.actors.map(a=>[a.id,a]));
 // Physical identity comes from D3 and the exact F3 candidate actor.
 // Branch group anchors are not individual stem actors.
 const roles=new Map();
 const add=(a,ref)=>{
  const actorId=a.occurrenceId??a.id;
  if(a.layer==='group'){out.groupAnchorRefs.push({objectiveId:ref.objectiveId,candidateId:ref.candidateId,groupId:actorId,element:a.element,role:ref.role,effective:null});return;}
  const n=actors.get(actorId);
  need(n&&['visible','hidden'].includes(n.layer)&&a.stem&&a.element,'unbound natal actor');
  if(!roles.has(actorId)){
   const rootIds=unique([...n.uncontestedRootIds,...n.contestedRootIds]);
   const rootPositions=unique(rootIds.map(k=>{need(actors.get(k)?.layer==='hidden','unbound root');return actors.get(k).position;}));
   // Hidden local constituent contact is not a claim of root supply.
   if(n.layer==='hidden')rootPositions.push(n.position);
   roles.set(actorId,{occurrenceId:actorId,position:n.position,layer:n.layer,stem:a.stem,element:a.element,rootPositions:unique(rootPositions),rootIds,refs:[]});
  }
  const row=roles.get(actorId);need(row.stem===a.stem&&row.element===a.element,'actor mismatch');row.refs.push(ref);
 };
 for(const obj of o.objectives.filter(x=>x.method==='pattern')){
  const c=s.candidates.find(c=>c.candidateId===obj.sourceRef.candidateId);
  need(c,'missing candidate');
  for(const a of c.anchors)add(a,{objectiveId:obj.id,candidateId:c.candidateId,role:a.meaning});
  for(const a of c.participants)for(const r of a.roles)add(a,{objectiveId:obj.id,candidateId:c.candidateId,role:r.role,kind:r.kind,ruleId:r.ruleId,witnessId:r.witnessId});
 }
 // Day reference is distinct from a candidate role; use the same owner.
 const day=actors.get(f.day.id),dayPillar=obs.pairs.find(p=>p.right==='day');
 need(day&&dayPillar,'missing day reference');
 // The day actor does not carry a stem in D3, so derive direct day
 // support/pressure contacts from the existing temporal pair owner.
 const dayRoots=unique([...f.day.uncontestedRootIds,...f.day.contestedRootIds]);
 out.dayContext={natalActorId:f.day.id,rootIds:dayRoots,layers:obs.pairs.filter(p=>p.right==='day').map(p=>({layerId:layerIds.get(p.left),stemRelation:p.stemRelation,stemCombination:p.stemCombination,branchSignals:p.branchSignals,
  rootContacts:obs.pairs.filter(q=>q.left===p.left&&q.branchSignals.length&&dayRoots.some(k=>actors.get(k).position===q.right)).map(q=>({position:q.right,signals:q.branchSignals,rootIds:dayRoots.filter(k=>actors.get(k).position===q.right),effective:null})),effective:null})),actualStrength:null};
 const roleRows=[...roles.values()],projected=observePatternTransit(roleRows,obs);
 for(const [i,x] of projected.entries()){
  const role=roleRows[i];need(x.occurrenceId===role.occurrenceId,'role projection identity');
  out.roleContacts.push({natalActorId:role.occurrenceId,natalRootIds:role.rootIds,refs:role.refs,
   layers:x.layers.map(l=>({layerId:layerIds.get(l.id),arrivals:l.arrivals.map(a=>({arrivalId:arrivalRef(l.id,a),exact:a.exact,sameElementOtherStem:a.sameElementOtherStem,relation:a.relation})),
    rootContacts:l.rootContacts.map(c=>({...c,rootIds:role.rootIds.filter(k=>actors.get(k).position===c.position)})),stemCombinationContacts:l.stemCombinationContacts,effectiveForce:null})),effective:null});
 }
 for(const obj of o.objectives){
  const ref=obj.sourceRef,context={objectiveId:obj.id,method:obj.method,prerequisites:[...obj.prerequisites],actualEffect:null,necessityConfirmed:null};
  if(obj.method==='climate'){
   const g=obj.observations,rows=observeConditionalArrivals([{when:g.condition,stems:g.requiredStems.map(x=>x.stem),calendarPredicate:null}],obs.layers)[0];
   // Keep original natal calendar/structural predicate separately, not
   // evaluated against the target clock.
   const timing=ref.alternative?s.climateTiming.alternatives.find(x=>x.id===ref.groupId):null;
   Object.assign(context,{kind:'exact-stem-arrivals',natalCondition:g.condition,natalTiming:timing??null,conditionResolved:false,
    layers:rows.layers.map(l=>({layerId:layerIds.get(l.id),requirements:l.requirements.map(q=>({stem:q.stem,exactIds:q.exact.map(a=>arrivalRef(l.id,a)),sameElementOtherStemIds:q.sameElementOtherStem.map(a=>arrivalRef(l.id,a)),effectiveSupply:null}))}))});
  }else if(obj.method==='pattern')Object.assign(context,{kind:'candidate-local-role-contacts',natalActorIds:out.roleContacts.filter(x=>x.refs.some(r=>r.objectiveId===obj.id)).map(x=>x.natalActorId),groupAnchorIds:out.groupAnchorRefs.filter(x=>x.objectiveId===obj.id).map(x=>x.groupId),actualFormation:null});
  else{
   const element=obj.method==='balance'?ref.element:obj.method==='mediation'?ref.via:obj.observations.remedyElement;
   Object.assign(context,{kind:'element-membership-only',element,arrivalIds:elementRefs(element),routeEffect:null});
  }
  out.objectiveContexts.push(context);
 }
 return out;
}
