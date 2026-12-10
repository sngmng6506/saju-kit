// V57-2: evaluate explicit observation predicates, not the efficacy
// of their classical parent conditions. Unknown and absence are distinct.
import {elementRelation} from '../../src/core/elements.js';
const unique=xs=>[...new Set(xs)], key=JSON.stringify;
const disruptions=new Set(['branch.clash','branch.harm','branch.break','branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment']);
const supportedRules={
 'resource-rooted':new Set(['hurting-resource']),
 'month-disruption-absence':new Set(['officer-wealth','officer-resource']),
 'killing-uncontrolled':new Set(['wealth-killing','killing-wealth','peer-wealth-killing'])
};
const rootedBasis=new Set(['direct-root-observed','rooted-generation-observed']);
const exists=(xs,complete)=>xs.length?true:complete?false:null;
const absent=(xs,complete)=>xs.length?false:complete?true:null;
function result(condition,ruleId,actorId,predicate,truth,refs,extra={}){
 return {condition,ruleId,actorId,predicate,truth,refs,...extra,classicalConditionState:'unresolved',actualEffect:null};
}
export function observeClassicalCondition(condition,ruleId,roles,scope){
 if(!supportedRules[condition]?.has(ruleId))return null;
 const {complete,profiles,rootRows,contacts}=scope;
 if(condition==='month-disruption-absence'){
 const refs=contacts.filter(c=>c.slots.includes('month')&&disruptions.has(c.type)).map(c=>c.id);
 return result(condition,ruleId,null,'no-covered-month-disruption-contact',absent(refs,complete),refs);
 }
 const actorId=condition==='resource-rooted'?roles.helper:ruleId==='killing-wealth'?roles.target:roles.obstacle;
 if(!actorId)throw Error('condition actor missing');
 const p=profiles.find(x=>x.actorId===actorId),row=rootRows.find(x=>x.actorId===actorId);
 // Native hidden anchors do not become visible capacity profiles. A
 // projection is evaluated as its own role assignment, never substituted.
 if(!p||!row)return result(condition,ruleId,actorId,condition==='resource-rooted'?'substantial-root-observed':'no-covered-visible-control-or-combination-contact',null,[],{reason:'visible-profile-unavailable'});
 if(condition==='resource-rooted'){
 const substantial=unique(row.substantialRootIds),unclashed=unique(row.unclashedSubstantialRootIds);
 if(unclashed.some(id=>!substantial.includes(id)))throw Error('condition root scope mismatch');
 return result(condition,ruleId,actorId,'substantial-root-observed',exists(substantial,complete),substantial,{unclashedTruth:exists(unclashed,complete),unclashedRootIds:unclashed,clashExposedRootIds:row.clashExposedSubstantialRootIds,combinationContactIds:p.combinationContactIds});
 }
 const controllers=profiles.filter(q=>q.actorId!==actorId&&(()=>{const r=elementRelation(q.element,p.element);return r.type==='control'&&r.direction==='left-to-right';})()).map(q=>({actorId:q.actorId,edgeId:key([q.actorId,actorId,'control']),basis:q.basis,rootIds:q.rootIds,combinationContactIds:q.combinationContactIds}));
 const combinations=contacts.filter(c=>c.type==='stem.combine'&&c.slots.includes(p.slot)).map(c=>c.id);
 return result(condition,ruleId,actorId,'no-covered-visible-control-or-combination-contact',absent([...controllers,...combinations],complete),[...controllers.map(c=>c.edgeId),...combinations],{controllers,groundedControllerActorIds:controllers.filter(c=>rootedBasis.has(c.basis)).map(c=>c.actorId),combinationContactIds:combinations});
}
const inc=(o,k)=>o[k]=(o[k]??0)+1;
const bucket=()=>({rows:0,byCondition:{},byRule:{},distinctSourceConditions:0});
function add(b,r){
 b.rows++;
 const state=r.truth===null?'unresolved':r.truth?'supported-observation':'opposed-observation';
 const x=b.byCondition[r.condition]??={rows:0,states:{},unclashedStates:{},groundedControlObserved:0};x.rows++;inc(x.states,state);
 if(Object.hasOwn(r,'unclashedTruth'))inc(x.unclashedStates,r.unclashedTruth===null?'unresolved':r.unclashedTruth?'observed':'not-observed');
 if(r.groundedControllerActorIds?.length)x.groundedControlObserved++;
 const k=key([r.ruleId,r.condition]),y=b.byRule[k]??={rows:0,states:{}};y.rows++;inc(y.states,state);
}
export function createClassicalConditionAudit(){
 const original=bucket(),projected=bucket(),currentOriginal=bucket(),currentProjected=bucket(),chartPresence={};let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,can=classical.resource.base.synthesis.comparison.interaction.synthesis,v3=can.base,cap=v3.hidden.transit.access.capacity;
 const seen=new Set(),origKeys=new Set(),projKeys=new Set();
 for(const f of cap.frames){
 const raw=cap.v2.review.pattern.frames[f.index],action=cap.v2.review.action.frames[f.index];
 for(const [j,s] of f.scenarios.entries()){
 const hidden=v3.hidden.frames[f.index].scenarios[j],as=action.scenarios[j];
 if(key(as.activeLayers)!==key(s.activeLayers)||key(hidden.activeLayers)!==key(s.activeLayers))throw Error('condition audit scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,rootRows:as.rows,contacts:action.contacts.filter(c=>c.requiredTransitLayers.every(l=>s.activeLayers.includes(l)))};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=hidden.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('condition audit candidate missing');
 const rawIndex=new Map(rc.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),w]))),prIndex=new Map(pc.witnesses.map(w=>[key([w.ruleId,w.witnessId]),w]));
 for(const w of c.witnesses){
 const id=key([w.ruleId,w.witnessId]),rw=rawIndex.get(id),pw=prIndex.get(id);
 if(!rw||!pw)throw Error('condition audit witness missing');
 for(const condition of unique(w.unresolvedClassicalConditions)){
 const r=observeClassicalCondition(condition,w.ruleId,rw.roles,scope);
 if(!r)continue;
 add(original,r);if(j===f.scenarios.length-1)add(currentOriginal,r);
 origKeys.add(key([f.index,c.candidateId,id,condition]));seen.add(condition);
 for(const a of pw.alternatives){
 const p=observeClassicalCondition(condition,w.ruleId,a.roles,scope);
 if(!p)throw Error('condition audit projected mapping missing');
 add(projected,p);if(j===f.scenarios.length-1)add(currentProjected,p);
 projKeys.add(key([f.index,c.candidateId,id,a.id,condition]));
 }
 }
 }
 }
 }
 }
 original.distinctSourceConditions+=origKeys.size;projected.distinctSourceConditions+=projKeys.size;
 for(const s of seen)inc(chartPresence,s);charts++;
 },summary(){return {charts,original,projected,currentOriginal,currentProjected,chartPresence,scope:'three-explicit-observation-predicates-not-classical-effect-resolution',actualSelection:null};}};
}
