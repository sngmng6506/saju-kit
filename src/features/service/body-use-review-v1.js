import {SajuError} from '../../core/error.js';
import {elementRelation} from '../../core/elements.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce,compareForceProfiles} from '../../core/relative-force.js';
import {projectBodyUse,BODY_USE_VERSION,BODY_USE_CONVENTION} from './body-use-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const BODY_USE_REVIEW_VERSION='body-use-review-v1-preview';
const source='https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93/10';
const darkSource='https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93/03';
const bad=()=>new SajuError('body-use-review-input','체용 기능 검토 정책 및 범위를 확인해 주세요.');
const uniq=xs=>[...new Set(xs)];
const slot=a=>a.position+':'+a.layer;
const state=(yes,complete)=>yes?'observed':complete?'not-observed':'undetermined';
function validate(input){
 if(!input||input.policy!==BODY_USE_REVIEW_VERSION||input.convention!==BODY_USE_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
}
export function analyzeBodyUseReview(input){
 validate(input);
 if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return projectBodyUseReview(analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION}),input);
}
// Limited to the explicitly illustrated absent 午, 子冲 and 寅戌会
// context. Do not generalize to all six clashes or assert virtual roots.
export function reviewDarkSpiritExample(pillars){
 const complete=pillars.hour!==null;
 const pos=b=>Object.keys(pillars).filter(k=>pillars[k]?.branch===b);
 const target=pos('오'),clash=pos('자'),tiger=pos('인'),dog=pos('술');
 return {source:darkSource,section:'地支',scope:'literal-source-example-only',targetBranch:'오',
  targetPresence:state(target.length,complete),targetPositions:target,clashPositions:clash,assemblyPositions:{tiger,dog},
  clashClue:target.length?'blocked-by-observed-target':clash.length?complete?'example-clue-observed':'undetermined':'not-observed-in-known-positions',
  assemblyClue:target.length?'blocked-by-observed-target':tiger.length&&dog.length?complete?'example-clue-observed':'undetermined':'not-observed-in-known-positions',
  multiplicity:clash.length,noUsableNatalRole:null,darkSpiritActivated:null,actualUse:null};
}
export function projectBodyUseReview(result,input){
 validate(input);
 const body=projectBodyUse(result,{policy:BODY_USE_VERSION,convention:input.convention,contextIds:input.contextIds});
 const base={version:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION,status:body.status,completeHour:body.completeHour,selectedContextIds:body.selectedContextIds,
 selectionAuthority:false,selectedContextId:null,selectedBody:null,selectedUse:null,empiricallyValidated:false,actualOutcome:null,
 limitations:[...body.limitations,'actor-pair-not-whole-body-strength','relative-evidence-not-force-ranking','protection-path-not-effective-recovery','source-example-predicates-not-generalized-doctrine','no-computed-virtual-dark-spirit','no-temporal-angle-confirmation']};
 if(body.status==='restricted')return {...base,body,profiles:{},pressureReviews:[],pairs:[],contexts:[],darkSpirit:null};
 const chart={pillars:result.modules.unified.chart.pillars},p=result.modules.unified.natal.packet;
 const f=analyzeStemForceEvidence({saju:chart}),r=observeRelativeForce(f);
 const actors=body.actors,byId=new Map(actors.map(a=>[a.id,a])),profiles=r.profiles,edges=body.edges;
 const edgeIndex=new Map(edges.map(e=>[e.from+'>'+e.to,e]));
 const find=(a,b,kind)=>{const e=edgeIndex.get(a+'>'+b);return e?.kind===kind?e:null;};
 const complete=body.completeHour;
 // Exact occurrence triples: a possible protection path cannot delete a
 // pressure edge. All three must occupy distinct physical slots.
 const pressureReviews=edges.filter(e=>e.kind==='control').map(e=>{
  const paths=[];
  for(const h of actors){
   if(new Set([slot(h),slot(byId.get(e.from)),slot(byId.get(e.to))]).size!==3)continue;
   const protector=find(h.id,e.from,'control');
   if(protector)paths.push({kind:'protection',helperActorId:h.id,edgeIds:[protector.id,e.id],effective:null});
   const a=find(e.from,h.id,'generate'),b=find(h.id,e.to,'generate');
   if(a&&b)paths.push({kind:'mediation',helperActorId:h.id,edgeIds:[a.id,b.id,e.id],effective:null});
  }
  return {pressureEdgeId:e.id,paths,pathState:state(paths.length,complete),effectiveRecovery:null};
 });
 const pressureById=new Map(pressureReviews.map(q=>[q.pressureEdgeId,q]));
 const foodFollow=actors.filter(a=>['편재','정재','편관','정관'].includes(a.tenGod));
 const metalEarth=actors.filter(a=>['metal','earth'].includes(a.element));
 const pairMap=new Map();
 function pair(bid,uid){
  const b=byId.get(bid),u=byId.get(uid);
  if(!b||!u||bid===uid)return null;
  const id=JSON.stringify([bid,uid]);if(pairMap.has(id))return id;
  const bp=profiles[bid],up=profiles[uid],relation=elementRelation(b.element,u.element);
  const direct=edgeIndex.get(bid+'>'+uid)??edgeIndex.get(uid+'>'+bid)??null;
  const pressure=edges.filter(e=>e.kind==='control'&&(e.to===bid||e.to===uid));
  const review={
   id,bodyActorId:bid,useActorId:uid,relation,sharedPhysicalSlot:slot(b)===slot(u),directEdgeId:direct?.id??null,
   comparison:compareForceProfiles(bp,up,{completeHour:complete,comparable:b.layer==='visible'&&u.layer==='visible'&&slot(b)!==slot(u)}),
   bodySupportEdgeIds:edges.filter(e=>e.kind==='generate'&&e.to===bid).map(e=>e.id),
   useSupportEdgeIds:edges.filter(e=>e.kind==='generate'&&e.to===uid).map(e=>e.id),
   pressureEdgeIds:pressure.map(e=>e.id),
   pressureWithPathIds:pressure.filter(e=>pressureById.get(e.id).paths.length).map(e=>e.id),
   pressureWithoutObservedPathIds:pressure.filter(e=>!pressureById.get(e.id).paths.length).map(e=>e.id),
   sourceCases:[
    {id:'use-exceeds-body',source,exampleScope:'food-use-with-concealed-wealth-officer',predicates:{dayIsBody:bid==='visible:day',foodUse:u.tenGod==='식신'&&u.layer==='visible',visibleWealthOfficerIds:foodFollow.filter(a=>a.layer==='visible').map(a=>a.id),hiddenWealthOfficerIds:foodFollow.filter(a=>a.layer==='hidden').map(a=>a.id),completeHour:complete},actualState:null},
    {id:'body-use-opposition',source,exampleScope:'both-prosperous-and-unresolved-order',predicates:{bodySubstantialRoot:bp.axes.anySubstantial,useSubstantialRoot:up.axes.anySubstantial,bodySeasonSupport:bp.axes.seasonSupport,useSeasonSupport:up.axes.seasonSupport,relation,temporalOrdering:null},actualState:null},
    {id:'body-use-stagnation',source,exampleScope:'wood-fire-without-metal-earth',predicates:{woodFirePair:[b.element,u.element].includes('wood')&&[b.element,u.element].includes('fire'),visibleMetalEarthIds:metalEarth.filter(a=>a.layer==='visible').map(a=>a.id),hiddenMetalEarthIds:metalEarth.filter(a=>a.layer==='hidden').map(a=>a.id),completeHour:complete,usableMetalEarth:null},actualState:null}
   ],actualEffect:null};
  pairMap.set(id,review);return id;
 }
 function scenario(id,bodies,uses,assumption){
  const bodyActorIds=uniq(bodies),useActorIds=uniq(uses);
  const pairIds=bodyActorIds.flatMap(b=>useActorIds.map(u=>pair(b,u))).filter(Boolean);
  return {id,assumption,bodyActorIds,useActorIds,pairIds,conditionSatisfied:null,actualEffect:null};
 }
 const contexts=body.contexts.map(c=>{
  let scenarios=[],virtualCandidates=[];
  const d=c.details;
  if(c.id==='day-month'){
   scenarios=d.branches.map(x=>scenario(x.assumption,c.bodyActorIds,x.actorIds,x.assumption));
   // Weak-day clause also allows controlling a strong god: preserve every
   // month actor protecting the day against an observed controller.
   const protective=uniq(pressureReviews.filter(q=>edgeIndex.get(q.pressureEdgeId)?.to==='visible:day').flatMap(q=>q.paths.filter(x=>x.kind==='protection'&&c.useActorIds.includes(x.helperActorId)).map(x=>x.helperActorId)));
   scenarios.push(scenario('day-needs-protection',c.bodyActorIds,protective,'day-weak-and-threat-effective'));
  }else if(c.id==='month-favorable'){
   scenarios=d.corrections.map(x=>scenario(x.assumption,[d.principalActorId],x.actorIds,x.assumption));
  }else if(c.id==='favorable-helper'){
   scenarios=d.helpers.map(h=>scenario(h.bodyActorId,[h.bodyActorId],h.helperActorIds,'favorable-role-established-and-helper-needed'));
  }else if(c.id==='pattern-day'){
   scenarios=p.units.map(x=>scenario(x.candidateId,x.anchors.map(a=>a.id).filter(id=>byId.has(id)),['visible:day'],'ordinary-configuration-established'));
   if(p.judgment.formation?.family)for(const [i,x] of p.judgment.formation.candidates.entries())if(x.family===p.judgment.formation.family)scenarios.push(scenario('special:'+i,(x.anchorIds??[]).filter(id=>byId.has(id)),['visible:day'],'special-configuration-established'));
  }else if(['chart-transformation','transformation-chart'].includes(c.id)){
   virtualCandidates=d.transformationCandidates.map(x=>({formationId:x.formationId,participantIds:x.participantIds,targetElement:x.targetElement,virtualRole:c.id==='chart-transformation'?'use':'body',relations:x.relations.map(a=>({...a,bodyToUseRelation:c.id==='chart-transformation'?elementRelation(byId.get(a.actorId).element,x.targetElement):a.relation})),nativeHypothesis:x.nativeHypothesis,actualTransformation:null,actualEffect:null}));
  }
  return {id:c.id,status:c.status,scenarios,virtualCandidates,obligations:c.obligations,actualApplicability:null};
 });
 return structuredClone({...base,body,profiles,pressureReviews,pairs:[...pairMap.values()],contexts,
  darkSpirit:contexts.some(c=>c.id==='chart-hidden')?reviewDarkSpiritExample(chart.pillars):null});
}
