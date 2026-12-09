import {analyzeHiddenTransitChanges,HIDDEN_TRANSIT_CHANGE_VERSION} from './hidden-transit-change-v1.js';
import {elementRelation} from '../../core/elements.js';
import {stemCombination} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';
export const HIDDEN_PATTERN_ROUTE_VERSION='hidden-pattern-route-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),subset=(a,b)=>a.every(x=>b.includes(x));
const ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
// Enumerate simultaneous exact projection assignments, not independently
// feasible roles. A visible actor may occupy only one role in a witness.
export function enumerateHiddenProjectionAssignments(roles,hiddenRoles,profiles){
 const byRole=new Map(hiddenRoles.map(r=>[r.role,r]));
 let assignments=[{roles:{},bridges:[]}];
 for(const [role,id] of Object.entries(roles)){
 const hidden=byRole.get(role);
 const options=hidden?hidden.projected.map(b=>({actorId:b.actorId,bridge:{role,hiddenId:hidden.hiddenId,...b}})):[{actorId:id,bridge:null}];
 assignments=assignments.flatMap(a=>options.flatMap(o=>{
 const p=profiles.get(o.actorId);if(!p)throw Error('hidden projected profile missing');
 if(Object.values(a.roles).some(id=>id===o.actorId||profiles.get(id)?.slot===p.slot))return [];
 return [{roles:{...a.roles,[role]:o.actorId},bridges:o.bridge?[...a.bridges,o.bridge]:a.bridges}];
 }));
 }
 return assignments;
}
function projectRoute(original,assignment,profiles,contacts,complete,activeLayers){
 const inverse=new Map(Object.entries(original.roles).map(([role,id])=>[id,role]));
 const edges=original.edges.map(e=>{
 const from=assignment.roles[inverse.get(e.from)],to=assignment.roles[inverse.get(e.to)],a=profiles.get(from),b=profiles.get(to);
 const rel=elementRelation(a.element,b.element);
 const exactCombinationContactIds=contacts.filter(c=>c.type==='stem.combine'&&c.slots.includes(a.slot)&&c.slots.includes(b.slot)).map(c=>c.id);
 const observed=e.kind==='combine'?Boolean(stemCombination(a.stem,b.stem))&&exactCombinationContactIds.length>0:rel.type===e.kind&&rel.direction==='left-to-right';
 const pressure=Array.from(profiles.values()).filter(p=>p.actorId!==from&&p.actorId!==to&&elementRelation(p.element,a.element).type==='control'&&elementRelation(p.element,a.element).direction==='left-to-right').map(p=>({actorId:p.actorId,basis:p.basis,rootIds:p.rootIds}));
 return {originalFromActorId:e.from,originalToActorId:e.to,fromActorId:from,toActorId:to,kind:e.kind,observed,sourceBasis:a.basis,targetBasis:b.basis,sourceRootIds:a.rootIds,targetRootIds:b.rootIds,sourceGenerationIds:a.rootedGenerationIds,exactCombinationContactIds,participantCombinationContactIds:[...new Set([...a.combinationContactIds,...b.combinationContactIds])],sourcePressure:pressure,actualEffect:null};
 });
 const allClear=assignment.bridges.every(b=>b.unclashedSubstantial&&!b.combinationContactIds.length);
 const supply=edges.every(e=>e.kind==='combine'||['direct-root-observed','rooted-generation-observed'].includes(e.sourceBasis));
 const state=!complete?'scope-incomplete':edges.some(e=>!e.observed)?'relation-not-observed':!edges.length?'co-presence-only':!allClear?'projection-context-review':edges.some(e=>e.kind==='combine')?'combination-review':!supply?'supply-unresolved':'projected-route-grounded';
 const used=new Set(Object.values(assignment.roles));
 const requiredTransitLayers=activeLayers.filter(l=>used.has('transit:'+l+':visible'));
 return {id:key(Object.entries(assignment.roles)),roles:assignment.roles,bridges:assignment.bridges,edges,requiredTransitLayers,state,actualEffect:null};
}
export function analyzeHiddenPatternRoutes(input){
 if(!input||input.policy!==HIDDEN_PATTERN_ROUTE_VERSION||input.target!==undefined)throw new SajuError('hidden-pattern-route-input','지장간 격국 경로 정책과 시점을 확인해 주세요.');
 const transit=analyzeHiddenTransitChanges({...input,policy:HIDDEN_TRANSIT_CHANGE_VERSION});
 const access=transit.access,review=access.capacity.v2.review;
 const frames=access.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const cap=access.capacity.frames[f.index].scenarios[j],pattern=review.pattern.frames[f.index],action=review.action.frames[f.index];
 if(key(s.activeLayers)!==key(cap.activeLayers))throw Error('hidden route scenario mismatch');
 const profiles=new Map(cap.profiles.map(p=>[p.actorId,p]));
 const contacts=action.contacts.filter(c=>subset(c.requiredTransitLayers,s.activeLayers));
 const candidates=s.candidates.map(c=>{
 const raw=pattern.candidates.find(x=>x.candidateId===c.candidateId);
 if(!raw)throw Error('hidden route candidate missing');
 const originals=new Map(raw.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),{...w,conditions:r.unresolvedConditions}])));
 const witnesses=c.witnesses.map(w=>{
 const original=originals.get(wk(w));if(!original)throw Error('hidden route original missing');
 const assignments=enumerateHiddenProjectionAssignments(original.roles,w.roles,profiles);
 const alternatives=assignments.map(a=>projectRoute(original,a,profiles,contacts,s.completeScope,s.activeLayers));
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,hiddenRoles:w.roles,previousState:w.previousState,unresolvedClassicalConditions:original.conditions,alternatives,actualEffect:null};
 });
 const byWitness=new Map(witnesses.map(w=>[wk(w),w]));
 // Rescue witnesses inherit the precise original threat roles. A projected
 // helper is never matched against a threat with a different assignment.
 for(const w of witnesses.filter(w=>w.kind==='rescue')){
 const threat=byWitness.get(key([w.threatRuleId,w.threatWitnessId]));
 if(!threat)throw Error('hidden route threat missing');
 for(const a of w.alternatives){
 const matches=threat.alternatives.filter(t=>Object.entries(t.roles).every(([role,id])=>a.roles[role]===id));
 a.projectedThreatRefs=matches.map(t=>({ruleId:threat.ruleId,witnessId:threat.witnessId,alternativeId:t.id,state:t.state}));
 if(matches.length!==1)throw Error('hidden route exact projected threat mismatch');
 }
 }
 const changes=(pattern.changeReview?.candidates??[]).filter(x=>x.kind==='month-hidden-arrival').flatMap(x=>{
 const linked=witnesses.flatMap(w=>w.alternatives.flatMap(a=>{
 const bridges=a.bridges.filter(b=>w.hiddenRoles.some(r=>r.hiddenId===b.hiddenId&&s.hidden.some(h=>h.id===r.hiddenId&&h.monthAnchorPosition&&x.stems.includes(h.stem)))&&x.arrivalLayers.some(l=>b.actorId==='transit:'+l+':visible'));
 return bridges.length?[{ruleId:w.ruleId,witnessId:w.witnessId,alternativeId:a.id,state:a.state,hiddenIds:bridges.map(b=>b.hiddenId),actorIds:bridges.map(b=>b.actorId),actualPatternChange:null}]:[];
 }));
 return linked.length?[{changeId:x.id,kind:x.kind,links:linked,actualPatternChange:null}]:[];
 });
 return {candidateId:c.candidateId,witnesses,monthArrivalContexts:changes,actualFormation:null,actualDamage:null,actualRescue:null,actualPatternChange:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:HIDDEN_PATTERN_ROUTE_VERSION,status:access.status,completeHour:access.completeHour,transit,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['exact-projection-alternative-not-role-substitution','distinct-visible-actor-and-slot-required','all-original-roles-preserved','exact-threat-assignment-rescue-link','source-basis-not-effective-supply','grounded-projection-not-effective-route','month-arrival-link-not-pattern-change','no-new-anchors-or-hidden-free-actors','no-final-judgment']};
}
