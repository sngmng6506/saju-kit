import {describePatternFamily} from '../interpretation/pattern-knowledge-v1.js';
import {groupFormationHypotheses,compareNatalDirections,compareHypothesisDirections,compareJointHypotheses} from './hypothesis-comparison-v1.js';
import {projectSpecialTemporalObservations,projectSpecialCandidateTemporal} from './special-formation-temporal-v1.js';
export const HYPOTHESIS_SYNTHESIS_VERSION='multi-hypothesis-synthesis-v1-preview';
const copy=structuredClone,uniq=xs=>[...new Set(xs)],key=JSON.stringify;
const root='/modules/parallelFormationReview',natal='/modules/unified/natal',packet=natal+'/packet';
const native=root+'/nativeFormationEvidence';
const indexBy=(xs,id)=>new Map((xs??[]).map((x,i)=>[x[id],{row:x,i}]));
const roleKeys=e=>uniq((e.contexts??[]).map(c=>key([e.element,c.method,c.role])));
const memberships=s=>uniq((s.elements??[]).flatMap(roleKeys));
const contextRow=k=>{const [element,method,role]=JSON.parse(k);return {element,method,role};};
const scopeFor=(c,scope)=>c.kind==='ordinary'?(scope??'ordinary-method-context-unavailable'):'not-rebased-for-special-formation';

function ordinaryMethodScenarios(c,method){
 if(c.kind!=='ordinary')return [];
 return (method?.scenarios??[]).flatMap((s,i)=>s.candidateId===c.nativeCandidateId?[{
  assumedDirection:s.assumedDirection,sourcePointer:packet+'/methodReview/scenarios/'+i,scope:method.scope,
  memberships:memberships(s).map(contextRow),
  conditionalTensionElements:(s.elements??[]).filter(e=>e.reviewRequired||e.patternSupportRouteIds?.length&&e.patternAdverseRouteIds?.length).map(e=>e.element),
  reviewObligations:copy(s.reviewObligations??[]),selectedElement:null
 }]:[]);
}
function sharedOrdinaryMethodMemberships(groups,method){
 const ordinary=groups.filter(g=>g.kind==='ordinary');
 const variants=ordinary.flatMap(g=>g.candidates);
 if(ordinary.length<2||!method)return [];
 const rows=[];
 for(const assumedDirection of uniq((method.scenarios??[]).map(s=>s.assumedDirection))){
  const selected=variants.map(c=>(method.scenarios??[]).map((s,i)=>({s,i})).filter(x=>x.s.candidateId===c.nativeCandidateId&&x.s.assumedDirection===assumedDirection));
  if(selected.some(xs=>xs.length!==1))continue;
  const scenarios=selected.map(xs=>xs[0]);
  const all=memberships(scenarios[0].s).filter(k=>scenarios.every(x=>memberships(x.s).includes(k)));
  rows.push({assumedDirection,hypothesisIds:ordinary.map(g=>g.id),nativeCandidateIds:variants.map(c=>c.id),
   memberships:all.map(contextRow),sourcePointers:scenarios.map(x=>packet+'/methodReview/scenarios/'+x.i),
   scope:'ordinary-families-only-shared-method-membership-not-useful-element-agreement',actualAgreement:null});
 }
 return rows;
}
function allocationState(c,review){
 const evidence=review?.allocationEvidence?.find(a=>a.id===c.id);
 if(!evidence?.modeled)return {state:'not-modeled',reason:evidence?.reason??'native-allocation-unavailable'};
 const row=review?.allocationCoexistence?.subsets?.find(s=>s.candidateIds.length===1&&s.candidateIds[0]===c.id);
 return {state:row?.state==='compatible-in-model'?'conditional-model-witness':row?.state==='incompatible-in-model'?'conditional-model-obstruction':'unresolved',
  reason:row?.reason??null};
}
function summarizeVariant(c,i,conditions,allocations,method,domainContext,review){
 const condition=conditions.get(c.id),allocation=allocations.get(c.id),n=condition?.row;
 const d=c.kind==='ordinary'?(domainContext??[]).flatMap((r,i)=>r.candidateId===c.nativeCandidateId?[natal+'/domainContext/candidates/'+i]:[]):[];
 return {candidateId:c.id,sourcePointer:root+'/candidates/'+i,conditionPointer:condition?native+'/conditions/'+condition.i:null,
  allocationEvidencePointer:allocation?native+'/allocationEvidence/'+allocation.i:null,
  priority:c.ordinaryPriority??'special-review',assumptions:copy(c.assumptions??[]),nativeReading:c.nativeReading??null,
  formationAssessment:{status:'unresolved',conditionalPossibility:allocationState(c,review),scopeObligations:copy(n?.scopeObligations??[]),additionalRequirements:copy(n?.additionalRequirements??[]),h7Status:n?.h7Status??null,
   routeCoverage:c.kind==='ordinary'&&n?{supportWitnesses:n.support.length,damageWitnesses:n.damage.length,threatsWithRescue:n.rescue.filter(t=>t.alternatives.length>0).length,threatsWithoutEnumeratedRescue:n.rescue.filter(t=>!t.alternatives.length).length}:null,actualFormation:null},
  patternUse:{directions:copy(c.directions),sourcePointer:root+'/candidates/'+i+'/usefulRoleCandidates',conditionalPreferredElement:c.kind==='ordinary'?(c.usefulRoleCandidates?.preferredElement??null):(c.usefulRoleCandidates?.element??c.usefulRoleCandidates?.useful?.element??null),
   conditionalCandidateElements:copy(c.kind==='ordinary'?(c.usefulRoleCandidates?.priorityCandidates??[]):(c.usefulRoleCandidates?.useful?.candidateElements??(c.usefulRoleCandidates?.element?[c.usefulRoleCandidates.element]:[]))),
   conditionalPreferredRoles:copy(c.functionalReading?.preferredRoles??[]),actualUsefulElement:null},
  methodScope:scopeFor(c,method?.scope),methodScenarios:ordinaryMethodScenarios(c,method),
  natalDomainContextPointers:d,actualOutcome:null};
}
function temporalRoutes(c,frame,frameIndex){
 const source=frame?.temporalContext;
 if(!Array.isArray(source?.rows)||source.status==='out-of-scope'||source.status==='unavailable'||source.status==='restricted')return {status:'native-temporal-rows-unavailable',groups:[],actualTransition:null};
 const grouped=new Map();
 for(const [i,row] of source.rows.entries()){
  const e=row.evidence;if(e?.candidateId!==c.nativeCandidateId||!e.ruleId)continue;
  const layers=copy(row.layers??[]),required=copy(e.requiredTransitLayers??[]),k=key([e.ruleId,e.kind,[...layers].sort(),[...required].sort()]);
  if(!grouped.has(k))grouped.set(k,{ruleId:e.ruleId,kind:e.kind,label:e.knowledge?.label??null,layers,requiredTransitLayers:required,
   observedStates:[],domains:[],sourcePointers:[],actualEffect:null});
  const g=grouped.get(k);
  g.observedStates=uniq([...g.observedStates,...(e.status?[e.status]:[])]);g.domains=uniq([...g.domains,...(row.domains??[])]);
  g.sourcePointers.push('/modules/unified/temporal/frames/'+frameIndex+'/temporalContext/rows/'+i);
 }
 return {status:grouped.size?'candidate-local-temporal-witnesses':'no-candidate-local-temporal-witness-returned',groups:[...grouped.values()],actualTransition:null};
}
function framesFor(groups,parallel,unified,scope){
 const special=groups.some(g=>g.kind==='special');
 const candidateIndex=indexBy(parallel.candidates,'id'),conditionIndex=indexBy(parallel.nativeFormationEvidence?.conditions,'candidateId');
 return (parallel.frames??[]).map((f,i)=>{
  const variants=indexBy(f.candidates,'id'),arrivals=new Map();
  for(const {row} of variants.values())for(const a of row.arrivals){
   const existing=arrivals.get(a.id);
   if(existing&&(existing.element!==a.element||existing.transitLayer!==a.transitLayer))throw Error('temporal arrival identity mismatch');
   if(!existing)arrivals.set(a.id,{id:a.id,element:a.element,transitLayer:a.transitLayer});
  }
  const specialTemporalObservations=special?projectSpecialTemporalObservations(unified,i):null;
  return {target:copy(f.target),status:f.status,sourcePointer:root+'/frames/'+i,...(special?{specialTemporalObservations}:{}),
   arrivals:[...arrivals.values()].map(a=>({...a,...compareHypothesisDirections(groups,c=>variants.get(c.id)?.row.arrivals.find(x=>x.id===a.id)?.conditionalDirection??'unassigned')})),
   candidateRoutes:groups.flatMap(g=>g.candidates.map(c=>{
    if(c.kind==='ordinary')return {hypothesisId:g.id,candidateId:c.id,...temporalRoutes(c,unified.temporal?.frames[i],i)};
    const specialReview=projectSpecialCandidateTemporal(c,specialTemporalObservations,{scope,pillars:unified.chart.pillars,frameIndex:i,candidateIndex:candidateIndex.get(c.id).i,conditionIndex:conditionIndex.get(c.id)?.i});
    return {hypothesisId:g.id,candidateId:c.id,status:specialReview.status==='conditional-review'?'special-candidate-conditional-review':specialReview.status==='policy-unavailable'?'special-candidate-policy-unavailable':'special-candidate-temporal-unavailable',groups:[],specialReview,actualTransition:null};
   })),
   actualImpact:null,actualTransition:null};
 });
}
// Called only from the request-owned comprehensive projection. Native
// formation/role/path evidence is passed by reference, not replaced by a vote.
export function projectHypothesisSynthesis(result,{formationScope}={}){
 const p=result.modules.parallelFormationReview,u=result.modules.unified;
 const body=result.modules.bodyUseTransition;
 const base={version:HYPOTHESIS_SYNTHESIS_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,selectedHypothesisId:null,actualUsefulElement:null,
  limitations:['retained-native-hypotheses-not-all-doctrinal-possibilities','group-family-not-independent-reference-count','conditional-possibility-not-formation-probability','same-element-membership-not-method-agreement','joint-model-witness-not-effective-coformation','sampled-temporal-witness-not-event-prediction','body-use-context-not-candidate-rebased','no-special-method-rebasing']};
 const empty=status=>({...base,status,hypotheses:[],jointHypotheses:null,natalDirections:[],sharedOrdinaryMethodMemberships:[],frames:[],bodyUseContext:null,coverage:{nativeCandidateCount:0,hypothesisCount:0}});
 if(!p||p.status!=='diagnostic')return empty(p?.status==='partial'?'partial':'restricted');
 const method=u.natal.packet.methodReview,review=p.nativeFormationEvidence;
 const groups=groupFormationHypotheses(p.candidates),candidateIndex=indexBy(p.candidates,'id'),conditions=indexBy(review?.conditions,'candidateId'),allocations=indexBy(review?.allocationEvidence,'id');
 if(!groups.length)return empty('no-hypotheses');
 const hypotheses=groups.map(g=>{
  const description=describePatternFamily(g.family);
  // Expose reference aliases without silently collapsing distinct variant
  // routes, strength assumptions or variant-specific allocation models.
  const byAnchor=new Map();
  for(const c of g.candidates){
   const anchors=uniq((c.anchors??[]).map(a=>a.id)).sort(),k=key(anchors);
   if(!anchors.length)continue;
   if(!byAnchor.has(k))byAnchor.set(k,{anchorIds:anchors,candidateIds:[]});
   byAnchor.get(k).candidateIds.push(c.id);
  }
  return {id:g.id,kind:g.kind,family:g.family,label:description?.label??g.family,priority:g.priority,status:'conditional',
   candidateIds:g.candidates.map(c=>c.id),sharedAnchorReferences:[...byAnchor.values()].filter(a=>a.candidateIds.length>1),
   generalMeaning:description?.structuralMeaning??null,generalMaintenanceThemes:description?.maintenanceThemes??null,generalPressureThemes:description?.pressureThemes??null,generalContextScope:'general-doctrinal-context-not-chart-evidence',actualFormation:null,
   variants:g.candidates.map(c=>summarizeVariant(c,candidateIndex.get(c.id).i,conditions,allocations,method,u.natal.domainContext?.candidates,review))};
 });
 return {...base,status:'diagnostic',hypotheses,jointHypotheses:compareJointHypotheses(groups,p.directionalCoexistence,review?.allocationCoexistence),
  natalDirections:compareNatalDirections(groups),sharedOrdinaryMethodMemberships:sharedOrdinaryMethodMemberships(groups,method),
  frames:framesFor(groups,p,u,formationScope),
  bodyUseContext:body?{status:body.status,scope:'shared-relative-context-not-candidate-specific',natalPointers:[...(body.natal?.views?['/modules/bodyUseTransition/natal/views']:[]),...(body.outcomeReview?.natal?['/modules/bodyUseTransition/outcomeReview/natal']:[])],temporalPointer:body.frames?.length?'/modules/bodyUseTransition/frames':null,actualUse:null}:null,
  coverage:{nativeCandidateCount:p.candidates.length,hypothesisCount:groups.length,ordinaryHypothesisCount:groups.filter(g=>g.kind==='ordinary').length,specialHypothesisCount:groups.filter(g=>g.kind==='special').length,frameCount:p.frames.length,unmodeledCandidateIds:review?.allocationCoexistence?.unmodeled?.map(x=>x.candidateId)??[],scope:'retained-native-candidates-only'},
  interpretationGuidance:[
   '기본 격국 우선 분류와 실제 성격 여부를 분리하고 격국 계열별 가설과 근거 변형을 모두 유지한다.',
   'commonDirection은 반환된 모든 가설 및 변형의 동일한 명시적 조건부 방향만 의미한다.',
   'crossTensions는 서로 다른 가설의 조건부 작용 방향 차이이며 실제 양립 불가능이나 길흉 확정이 아니다.',
   '공통 방법론 소속과 조건부 방향을 구분하고, 체용은 별도의 공통 상대 관점으로만 검토한다.',
   '행운의 후보별 실제 구조 근거는 sourcePointers를 따라 조건과 참여자를 확인한다. 오행 방향만으로 성격·변격을 단정하지 않는다.',
   '외격 행운은 후보별 유지·반대 유입, 정확한 합 참여자 경쟁, 근 접근과 지지 조합의 최소 층위를 검토한다. 실제 합화·종격 변화 판단은 미확정이다.',
   '미모델링·미확정 및 모형 탐색 제한을 불성립 또는 확률로 변환하지 않는다.'
  ]};
}
