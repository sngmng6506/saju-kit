import {analyzePatternActionReview,PATTERN_ACTION_REVIEW_VERSION} from './pattern-action-review-v1.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_ACTION_CONDITIONS_V2_VERSION='pattern-action-conditions-v2-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],subset=(a,b)=>a.every(x=>b.includes(x));
const ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
// "Required" means required for this diagnostic screen, not a universal
// necessary condition for real classical action. All original concerns remain.
function projectEdge(e,w,edgeMap,rows,contacts,actors,complete){
 const routeControls=new Set(w.edgeIds.map(id=>edgeMap.get(id)).filter(x=>x.kind==='control').map(x=>key([x.fromActorId,x.toActorId])));
 const pressure=e.otherSourcePressureIds.map(actorId=>{
 const root=rows.get(actorId);
 if(!root)throw Error('action v2 pressure root missing');
 const intrinsic=routeControls.has(key([actorId,e.fromActorId]));
 return {actorId,kind:intrinsic?'required-route-control':'external-control-contact',unclashedRootObserved:root.unclashedRootObserved,rootIds:root.unclashedSubstantialRootIds,actualRestriction:null};
 });
 const source=actors.get(e.fromActorId),target=actors.get(e.toActorId);
 const combination=e.combinationContactIds.map(id=>{
 const c=contacts.get(id);if(!c)throw Error('action v2 contact missing');
 const sourceContact=Boolean(source&&c.slots.includes(source.slot)),targetContact=Boolean(target&&c.slots.includes(target.slot));
 return {contactId:id,sourceContact,targetContact,kind:e.kind==='combine'&&sourceContact&&targetContact?'required-pair':'other-participant-contact',actualRestriction:null};
 });
 const prerequisites=[],context=[];
 const add=(list,id,state,evidence)=>list.push({id,state,evidence});
 add(prerequisites,'complete-scope',complete?'observed':'unresolved',null);
 add(prerequisites,'visible-participants',source&&target?'observed':'unresolved',[e.fromActorId,e.toActorId]);
 if(e.kind==='combine'){
 // Combination is symmetric contact, not directional supply. Do not use
 // source/target root as a universal combination prerequisite.
 add(prerequisites,'exact-combination-contact',combination.some(c=>c.kind==='required-pair')?'observed':'unresolved',combination.filter(c=>c.kind==='required-pair').map(c=>c.contactId));
 add(context,'combination-outcome','unresolved',null);
 add(context,'participant-root-context','contextual',{sourceRootIds:e.sourceRootIds,targetRootIds:e.targetRootIds});
 }else{
 add(prerequisites,'source-root-evidence',e.sourceRootObserved===true?'observed':'unresolved',e.sourceRootIds);
 // Target root matters differently for generation/reception and control.
 // Neither absence proves that a target cannot be generated or controlled.
 add(context,e.kind==='generate'?'target-receptive-root-context':'target-resistance-root-context',e.targetRootObserved===true?'observed':'unresolved',e.targetRootIds);
 if(e.kind==='control')add(context,'natal-relative-evidence','contextual',e.natalRelativeRelation);
 }
 const external=pressure.filter(p=>p.kind==='external-control-contact');
 const intrinsic=pressure.filter(p=>p.kind==='required-route-control');
 add(context,'required-route-control',intrinsic.length?'contact-observed':'not-observed',intrinsic.map(p=>p.actorId));
 add(context,'external-control',external.length?'contact-observed':complete?'not-observed':'unresolved',external.map(p=>p.actorId));
 const competing=combination.filter(c=>c.kind==='other-participant-contact');
 add(context,'other-combination-contact',competing.length?'contact-observed':complete?'not-observed':'unresolved',competing.map(c=>c.contactId));
 const ready=prerequisites.every(c=>c.state==='observed');
 const contested=external.length>0||competing.length>0||e.targetRootObserved!==true||e.kind==='control'&&['right-evidence-dominates','mixed-evidence','unresolved','not-comparable'].includes(e.natalRelativeRelation);
 const state=!ready?'basis-unresolved':e.kind==='combine'?'combination-contact-observed':contested?'grounded-direction-with-review':'grounded-direction';
 return {edgeId:e.id,kind:e.kind,prerequisites,context,pressure,combination,originalConcerns:e.concerns,originalScreen:e.screen,state,actualEffect:null};
}
export function projectPatternActionConditionsV2(review){
 const frames=review.frames.map(f=>{
 const a=review.action.frames[f.index];
 return {index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map(s=>{
 const raw=a.scenarios.find(x=>key(x.activeLayers)===key(s.activeLayers));
 if(!raw)throw Error('action v2 scenario missing');
 const rows=new Map(raw.rows.map(r=>[r.actorId,r])),actors=new Map(a.actors.filter(x=>subset(x.requiredTransitLayers,s.activeLayers)).map(x=>[x.id,x])),contacts=new Map(a.contacts.filter(x=>subset(x.requiredTransitLayers,s.activeLayers)).map(x=>[x.id,x])),edgeMap=new Map(s.edges.map(e=>[e.id,e]));
 const candidates=s.candidates.map(c=>{
 const witnesses=c.witnesses.map(w=>{
 const edges=w.edgeIds.map(id=>{const e=edgeMap.get(id);if(!e)throw Error('action v2 edge missing');return projectEdge(e,w,edgeMap,rows,contacts,actors,s.completeScope);});
 const unresolved=edges.some(e=>e.state==='basis-unresolved');
 const combined=edges.some(e=>e.kind==='combine');
 const state=!s.completeScope?'scope-incomplete':!edges.length?'co-presence-only':unresolved?'basis-unresolved':combined?'combination-review':edges.some(e=>e.state==='grounded-direction-with-review')?'grounded-route-with-review':'grounded-route';
 return {...ref(w),kind:w.kind,threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,edges,state,originalScreen:w.screen,originalConcerns:w.concerns,unresolvedClassicalConditions:w.unresolvedClassicalConditions,actualEffect:null};
 });
 return {candidateId:c.candidateId,witnesses,actualFormation:null,actualDamage:null,actualRescue:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null};
 });
 return {version:PATTERN_ACTION_CONDITIONS_V2_VERSION,status:review.status,completeHour:review.completeHour,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['required-for-diagnostic-screen-not-classical-necessity','target-root-context-not-universal-veto','required-route-control-not-external-pressure','other-contact-not-confirmed-injury','natal-relative-evidence-not-transit-force','hidden-actor-access-unresolved','combination-contact-not-effective-combination','grounded-route-not-effective-route','no-final-selection']};
}
export function analyzePatternActionConditionsV2(input){
 if(!input||input.policy!==PATTERN_ACTION_CONDITIONS_V2_VERSION||input.target!==undefined)throw new SajuError('pattern-action-conditions-v2-input','작용 조건 분리 정책과 시점을 확인해 주세요.');
 const review=analyzePatternActionReview({...input,policy:PATTERN_ACTION_REVIEW_VERSION});
 return {...projectPatternActionConditionsV2(review),review};
}
