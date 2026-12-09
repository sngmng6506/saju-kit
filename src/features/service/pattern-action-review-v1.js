import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from './pattern-transit-conditions-v1.js';
import {analyzeTransitActionConditions,TRANSIT_ACTION_CONDITIONS_VERSION} from './transit-action-conditions-v1.js';
import {elementRelation} from '../../core/elements.js';
import {stemCombination} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';

export const PATTERN_ACTION_REVIEW_VERSION='pattern-action-review-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const subset=(a,b)=>a.every(x=>b.includes(x));
export function analyzePatternActionReview(input){
 if(!input||input.policy!==PATTERN_ACTION_REVIEW_VERSION||input.target!==undefined)throw new SajuError('pattern-action-review-input','격국 작용 검토 정책과 시점을 확인해 주세요.');
 const {birth,birthBasis,targets,gender,transitLayers}=input;
 const args={birth,birthBasis,targets,gender,transitLayers};
 const pattern=analyzePatternTransitConditions({...args,policy:PATTERN_TRANSIT_CONDITIONS_VERSION});
 const action=analyzeTransitActionConditions({...args,policy:TRANSIT_ACTION_CONDITIONS_VERSION});
 if(pattern.status!==action.status||pattern.completeHour!==action.completeHour||key(pattern.transitLayers)!==key(action.transitLayers)||pattern.frames.length!==action.frames.length)throw Error('pattern action scope mismatch');
 const nativeEdges=new Map((action.natal.relative?.edges??[]).map(e=>[key([e.from,e.to,e.kind]),e]));
 const frames=pattern.frames.map((p,index)=>{
 const a=action.frames[index];
 if(key(a.target)!==key(p.target)||a.status!==p.status)throw Error('pattern action frame mismatch');
 const empty={index,target:p.target,status:p.status,scenarios:[],actualOutcome:null};
 if(pattern.status==='restricted'||p.status==='unavailable')return empty;
 const actors=new Map([...pattern.natalActors,...p.arrivals].map(x=>[x.id,x]));
 const slots=new Map(a.actors.map(x=>[x.id,x]));
 for(const x of actors.values())if(x.layer==='visible'){
 const y=slots.get(x.id);if(!y||x.stem!==y.stem||x.element!==y.element||x.scope!==y.scope||y.slot!==(x.scope==='natal'?x.position:x.transitLayer))throw Error('pattern action actor mismatch');
 }
 const rootIndex=new Map(a.rootReviews.map(r=>[r.actorId,r]));
 const transitEdges=new Map(a.edges.map(e=>[e.id,e]));
 const complete=pattern.completeHour&&!p.missingLayers.length;
 const scenarios=a.scenarios.map(s=>{
 const active=s.activeLayers,roots=new Map(s.rows.map(r=>[r.actorId,r]));
 const contacts=a.contacts.filter(c=>subset(c.requiredTransitLayers,active));
 const activeActors=a.actors.filter(x=>subset(x.requiredTransitLayers,active));
 const pressure=id=>activeActors.filter(x=>x.id!==id&&elementRelation(x.element,actors.get(id).element).type==='control'&&elementRelation(x.element,actors.get(id).element).direction==='left-to-right').map(x=>x.id);
 const activeEdges=new Map();
 const projectEdge=e=>{
 const id=key([e.from,e.to,e.kind]);if(activeEdges.has(id))return activeEdges.get(id);
 const from=actors.get(e.from),to=actors.get(e.to);
 if(!from||!to)throw Error('pattern action edge actor missing');
 const rel=elementRelation(from.element,to.element);
 if(e.kind==='combine'?!stemCombination(from.stem,to.stem):rel.type!==e.kind||rel.direction!=='left-to-right')throw Error('pattern action edge direction mismatch');
 const src=roots.get(e.from),dst=roots.get(e.to);
 const participatingSlots=[slots.get(e.from)?.slot,slots.get(e.to)?.slot].filter(Boolean);
 const combinationContacts=contacts.filter(c=>c.type==='stem.combine'&&c.slots.some(x=>participatingSlots.includes(x)));
 const exactPair=c=>participatingSlots.length===2&&participatingSlots.every(x=>c.slots.includes(x));
 const competingCombinationIds=combinationContacts.filter(c=>e.kind!=='combine'||!exactPair(c)).map(c=>c.id);
 const otherSourcePressureIds=from.layer==='visible'?pressure(e.from).filter(x=>x!==e.to):[];
 const concerns=[];
 if(!complete)concerns.push('scope-incomplete');
 if(!src||!dst)concerns.push('hidden-actor-access-unresolved');
 if(src?.unclashedRootObserved!==true)concerns.push('source-unclashed-root-not-established');
 if(dst?.unclashedRootObserved!==true)concerns.push('target-unclashed-root-not-established');
 if(competingCombinationIds.length)concerns.push('participant-combination-contact');
 if(otherSourcePressureIds.length)concerns.push('other-source-control-contact');
 if(e.kind==='combine')concerns.push('combination-outcome-unresolved');
 const native=nativeEdges.get(id),transit=transitEdges.get(id);
 if(native&&native.relative?.relation==='right-evidence-dominates'&&e.kind==='control')concerns.push('natal-target-evidence-dominates');
 if(native?.relative?.relation==='mixed-evidence'&&e.kind==='control')concerns.push('natal-control-evidence-mixed');
 // A natal comparison is context only after arrivals; it is not a recomputed force ratio.
 const row={id,fromActorId:e.from,toActorId:e.to,kind:e.kind,sourceRootObserved:src?.unclashedRootObserved??null,targetRootObserved:dst?.unclashedRootObserved??null,sourceRootIds:src?.unclashedSubstantialRootIds??[],targetRootIds:dst?.unclashedSubstantialRootIds??[],combinationContactIds:combinationContacts.map(c=>c.id),competingCombinationIds,otherSourcePressureIds,natalEdgeId:native?.id??null,natalRelativeRelation:native?.relative?.relation??null,transitEdgeId:transit?.id??null,concerns,screen:!concerns.length?'root-contact-screen-met':'requires-review',actualEffect:null};
 activeEdges.set(id,row);return row;
 };
 const candidates=p.candidates.map(c=>{
 const witnesses=c.rules.flatMap(r=>r.witnesses.filter(w=>subset(w.requiredTransitLayers,active)).map(w=>{
 const edgeRows=w.edges.map(projectEdge);
 const actorIds=unique(Object.values(w.roles));
 const concerns=unique([...edgeRows.flatMap(e=>e.concerns),...(!complete?['scope-incomplete']:[]),...(!edgeRows.length?['co-presence-only']:[])]);
 const day=roots.get('visible:day');
 return {ruleId:r.ruleId,witnessId:w.id,kind:r.kind,threatRuleId:r.threatRuleId,threatWitnessId:w.threatWitnessId,actorIds,edgeIds:edgeRows.map(e=>e.id),requiredTransitLayers:w.requiredTransitLayers,concerns,unresolvedClassicalConditions:r.unresolvedConditions,dayContext:actorIds.includes('visible:day')?{unclashedRootObserved:day?.unclashedRootObserved??null,controlActorIds:pressure('visible:day'),actualCapacity:null}:null,screen:!concerns.length?'root-contact-screen-met':'requires-review',actualEffect:null};
 }));
 const supports=witnesses.filter(w=>w.kind==='support'),damage=witnesses.filter(w=>w.kind==='damage'),rescue=witnesses.filter(w=>w.kind==='rescue');
 const ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
 const met=w=>w.screen==='root-contact-screen-met';
 const threats=damage.map(t=>{
 const matching=rescue.filter(w=>w.threatRuleId===t.ruleId&&w.threatWitnessId===t.witnessId);
 return {threat:ref(t),threatScreen:t.screen,rescueRefs:matching.map(ref),screenMetRescueRefs:matching.filter(met).map(ref),reviewState:!matching.length?'no-structural-rescue-observed':matching.some(met)?'rescue-root-contact-screen-met':'rescue-conditions-require-review',actualResolution:null};
 });
 return {candidateId:c.candidateId,witnesses,supportRefs:supports.map(ref),screenMetSupportRefs:supports.filter(met).map(ref),threats,screenMetDamageRefs:damage.filter(met).map(ref),actualFormation:null,actualDamage:null,actualRescue:null};
 });
 // Each root ID is resolved in the original frame; a screen never creates a new root.
 for(const e of activeEdges.values())for(const [actorId,ids] of [[e.fromActorId,e.sourceRootIds],[e.toActorId,e.targetRootIds]])if(ids.some(id=>!rootIndex.get(actorId)?.roots.some(r=>r.id===id)))throw Error('pattern action root reference missing');
 return {activeLayers:active,completeScope:complete,edges:[...activeEdges.values()],candidates,actualOutcome:null};
 });
 return {...empty,scenarios};
 });
 return {version:PATTERN_ACTION_REVIEW_VERSION,status:pattern.status,completeHour:pattern.completeHour,pattern,action,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['fixed-natal-pattern-candidate','structural-screen-not-effective-judgment','classical-conditions-unresolved','hidden-anchor-access-unresolved','natal-relative-force-not-recomputed','other-pressure-contact-not-effective-injury','no-rescue-effect-or-threat-cancellation','selected-layer-subsets-not-counterfactual-luck','no-final-formation-or-fortune-prediction']};
}
