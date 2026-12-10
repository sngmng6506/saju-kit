import {joinProjectionDomain} from './v57-projection-domain.mjs';
import {observeClassicalCondition} from '../../src/features/pattern/classical-condition-observations.js';
export {observeClassicalCondition};
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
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
 const hidden=v3.hidden.frames[f.index].scenarios[j],access=v3.hidden.transit.access.frames[f.index].scenarios[j],as=action.scenarios[j];
 if(key(as.activeLayers)!==key(s.activeLayers)||key(hidden.activeLayers)!==key(s.activeLayers)||key(access.activeLayers)!==key(s.activeLayers))throw Error('condition audit scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,rootRows:as.rows,contacts:action.contacts.filter(c=>c.requiredTransitLayers.every(l=>s.activeLayers.includes(l)))};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=hidden.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('condition audit candidate missing');
 for(const {original:w,raw:rw,projected:pw} of joinProjectionDomain(c,pc,rc,access.hidden)){
 const id=key([w.ruleId,w.witnessId]);
 for(const condition of unique(w.unresolvedClassicalConditions)){
 const r=observeClassicalCondition(condition,w.ruleId,rw.roles,scope);
 if(!r)continue;
 add(original,r);if(j===f.scenarios.length-1)add(currentOriginal,r);
 origKeys.add(key([f.index,c.candidateId,id,condition]));seen.add(condition);
 for(const a of pw?.alternatives??[]){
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
