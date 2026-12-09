import {getSaju} from '../../core/calendar.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {tenGodForStem} from '../../core/natal.js';
import {analyzePatternActionCapacity,PATTERN_ACTION_CAPACITY_VERSION} from './pattern-action-capacity-v1.js';
import {SajuError} from '../../core/error.js';
export const HIDDEN_ACTION_ACCESS_VERSION='hidden-action-access-v1-preview';
const key=JSON.stringify,subset=(a,b)=>a.every(x=>b.includes(x));
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const physicalId=(slot,stem)=>key([slot,stem]);
export function analyzeHiddenActionAccess(input){
 if(!input||input.policy!==HIDDEN_ACTION_ACCESS_VERSION||input.target!==undefined)throw new SajuError('hidden-action-access-input','지장간 작용 접근 정책과 시점을 확인해 주세요.');
 const capacity=analyzePatternActionCapacity({...input,policy:PATTERN_ACTION_CAPACITY_VERSION});
 const review=capacity.v2.review,chart=getSaju(input.birth);
 const natalSlots=Object.entries(chart.pillars).filter(([,p])=>p).map(([slot,pillar])=>({slot,pillar,scope:'natal',requiredTransitLayers:[]}));
 const native=review.pattern.natalActors.filter(a=>a.layer==='hidden');
 const nativeByPhysical=new Map(native.map(a=>[physicalId(a.position,a.stem),a]));
 if(nativeByPhysical.size!==native.length)throw Error('hidden actor identity mismatch');
 const frames=capacity.frames.map(f=>{
 const action=review.action.frames[f.index],pattern=review.pattern.frames[f.index];
 const allSlots=[...natalSlots,...pattern.layers.filter(l=>l.pillar).map(l=>({slot:l.id,pillar:l.pillar,scope:'transit',requiredTransitLayers:[l.id]}))];
 const rawCandidates=new Map(pattern.candidates.map(c=>[c.candidateId,c]));
 const rootIndex=new Map(action.rootReviews.map(r=>[r.actorId,new Map(r.roots.map(x=>[x.id,x]))]));
 return {index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const raw=action.scenarios[j];
 if(key(s.activeLayers)!==key(raw.activeLayers))throw Error('hidden access scope mismatch');
 const active=allSlots.filter(x=>subset(x.requiredTransitLayers,s.activeLayers));
 const contacts=action.contacts.filter(c=>subset(c.requiredTransitLayers,s.activeLayers));
 const rows=new Map(raw.rows.map(r=>[r.actorId,r])),profiles=new Map(s.profiles.map(p=>[p.actorId,p]));
 const hidden=active.flatMap(x=>getHiddenStems(x.pillar.branch).map(h=>{
 const id=physicalId(x.slot,h.stem),actor=x.scope==='natal'?nativeByPhysical.get(id):null;
 if(actor&&(actor.element!==h.element||actor.stem!==h.stem))throw Error('hidden actor element mismatch');
 const branchContacts=contacts.filter(c=>c.layer==='branch'&&c.slots.includes(x.slot));
 const clashRefs=branchContacts.filter(c=>c.type==='branch.clash').map(c=>c.id);
 const bridges=s.profiles.filter(p=>p.element===h.element).map(p=>{
 const row=rows.get(p.actorId),rootId=key([p.actorId,x.slot,h.stem]);
 const root=rootIndex.get(p.actorId)?.get(rootId);
 if(!root||!row.rootIds.includes(rootId)||root.role!==h.role)throw Error('hidden root bridge mismatch');
 const exact=p.stem===h.stem,substantial=root.role!=='residual',unclashed=row.unclashedSubstantialRootIds.includes(rootId);
 return {actorId:p.actorId,stem:p.stem,scope:p.scope,slot:p.slot,match:exact?'exact-stem':'same-element',dayReference:p.actorId==='visible:day',rootId,substantial,unclashedSubstantial:unclashed,combinationContactIds:p.combinationContactIds,actualProjection:null};
 });
 const eligible=bridges.filter(b=>!b.dayReference),exact=eligible.filter(b=>b.match==='exact-stem'),same=eligible.filter(b=>b.match==='same-element');
 const clear=exact.filter(b=>b.unclashedSubstantial&&!b.combinationContactIds.length);
 const state=clear.length?'exact-substantial-projection-observed':exact.length?'exact-projection-with-review':same.length?'same-element-context-only':s.completeScope?'no-covered-projection-observed':'unresolved';
 return {id,nativeActorId:actor?.id??null,slot:x.slot,scope:x.scope,branch:x.pillar.branch,stem:h.stem,element:h.element,role:h.role,tenGod:tenGodForStem(chart.pillars.day.stem,h.stem),requiredTransitLayers:x.requiredTransitLayers,monthAnchorPosition:x.slot==='month',bridges,exactProjectionActorIds:exact.map(b=>b.actorId),sameElementActorIds:same.map(b=>b.actorId),dayReferenceActorIds:bridges.filter(b=>b.dayReference).map(b=>b.actorId),unclashedExactProjectionActorIds:clear.map(b=>b.actorId),exactProjectionObserved:observed(exact,s.completeScope),clashRefs,branchContactIds:branchContacts.map(c=>c.id),state,actualAccess:null,actualForce:null};
 }));
 const byNative=new Map(hidden.filter(h=>h.nativeActorId).map(h=>[h.nativeActorId,h]));
 const candidates=s.candidates.map(c=>{
 const prior=rawCandidates.get(c.candidateId);
 if(!prior)throw Error('hidden access candidate missing');
 const witnesses=new Map(prior.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),w])));
 const rows=c.witnesses.flatMap(w=>{
 const original=witnesses.get(key([w.ruleId,w.witnessId]));
 if(!original)throw Error('hidden access witness missing');
 const roles=Object.entries(original.roles).flatMap(([role,actorId])=>{
 const h=byNative.get(actorId);if(!h)return [];
 // Exact stem is not sufficient to substitute a witness role. The other
 // roles may already occupy the projected actor or its physical slot.
 const occupied=new Set(Object.values(original.roles).filter(id=>id!==actorId));
 const projected=h.bridges.filter(b=>!b.dayReference&&b.match==='exact-stem').map(b=>{
 const sameActor=occupied.has(b.actorId);
 const sameVisibleSlot=[...occupied].some(id=>profiles.get(id)?.slot===b.slot);
 return {actorId:b.actorId,rootId:b.rootId,unclashedSubstantial:b.unclashedSubstantial,combinationContactIds:b.combinationContactIds,occupiedActor:sameActor,occupiedVisibleSlot:sameVisibleSlot,substitutionConfirmed:null};
 });
 return [{role,actorId,hiddenId:h.id,accessState:h.state,projected,actualAccess:null}];
 });
 return roles.length?[{ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,previousState:w.state,roles,actualEffect:null}]:[];
 });
 return {candidateId:c.candidateId,hiddenAnchorIds:prior.anchorIds.filter(id=>byNative.has(id)),witnesses:rows,actualOutcome:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,hidden,candidates,actualOutcome:null};
 }),actualOutcome:null};
 });
 return {version:HIDDEN_ACTION_ACCESS_VERSION,hiddenStemsConvention:HIDDEN_STEMS_VERSION,status:capacity.status,completeHour:capacity.completeHour,capacity,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['physical-hidden-occurrence-not-free-visible-actor','exact-stem-projection-not-actual-access','same-element-not-exact-projection','day-reference-not-role-substitution','residual-root-not-substantial','branch-clash-not-root-destruction','no-automatic-witness-substitution','no-transit-hidden-role-enumeration','no-final-judgment']};
}
