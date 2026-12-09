import {analyzePatternActionCapacity,PATTERN_ACTION_CAPACITY_VERSION} from './pattern-action-capacity-v1.js';
import {projectUsefulObjectivePriority} from './useful-objective-priority-v1.js';
import {SajuError} from '../../core/error.js';
export const USEFUL_ACTION_JUDGMENT_VERSION='useful-action-judgment-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
const grounded=w=>['direct-root-route','route-with-indirect-supply'].includes(w.state);
const summary=w=>({...ref(w),state:w.state,previousState:w.previousState,actualEffect:null});
function compareObjective(o,ws,profiles,damage,complete){
 const options=o.options.map(a=>{
 const p=profiles.get(a.actorId);if(!p)throw Error('action judgment option profile missing');
 const witnesses=a.witnessRefs.map(r=>{const w=ws.get(wk(r));if(!w)throw Error('action judgment option witness missing');return summary(w);});
 const directRefs=witnesses.filter(w=>w.state==='direct-root-route').map(ref);
 const indirectRefs=witnesses.filter(w=>w.state==='route-with-indirect-supply').map(ref);
 const combinationRefs=witnesses.filter(w=>w.state==='combination-review').map(ref);
 const groundedRefs=witnesses.filter(grounded).map(ref);
 const pendingRefs=witnesses.filter(w=>!grounded(w)).map(ref);
 const competingDamageRefs=damage.filter(d=>d.actorId===a.actorId).map(d=>({...d}));
 return {actorId:a.actorId,stem:a.stem,element:a.element,basis:p.basis,rootIds:p.rootIds,rootedGenerationIds:p.rootedGenerationIds,witnesses,directRefs,indirectRefs,combinationRefs,groundedRefs,pendingRefs,competingDamageRefs,groundedDamageObserved:competingDamageRefs.some(grounded),originalScreenMet:a.screenMet,actualPriority:null};
 });
 const ready=options.filter(x=>x.groundedRefs.length).map(x=>x.actorId),pending=options.filter(x=>!x.groundedRefs.length).map(x=>x.actorId);
 // This is a review queue within one purpose, not an efficacy ranking.
 // In particular direct and indirect evidence are not ranked against one another.
 const reason=!complete?'scope-incomplete':!options.length?'no-candidate':options.length===1?'single-candidate':!ready.length?'multiple-all-pending':!pending.length?'multiple-all-grounded':'multiple-differentiated';
 const conflictingActorIds=options.filter(x=>x.groundedRefs.length&&x.groundedDamageObserved).map(x=>x.actorId);
 return {options,groundedActorIds:ready,pendingActorIds:pending,conflictingActorIds,reason,reviewOrder:reason==='multiple-differentiated'&&!conflictingActorIds.length?[ready,pending]:null,orderWithheldForConflict:reason==='multiple-differentiated'&&conflictingActorIds.length>0,originalReviewOrder:o.reviewOrder,actualPriority:null};
}
export function analyzeUsefulActionJudgment(input){
 if(!input||input.policy!==USEFUL_ACTION_JUDGMENT_VERSION||input.target!==undefined)throw new SajuError('useful-action-judgment-input','작용 기반 용신 검토 정책과 시점을 확인해 주세요.');
 const {birth,birthBasis}=input;
 const capacity=analyzePatternActionCapacity({...input,policy:PATTERN_ACTION_CAPACITY_VERSION});
 return projectUsefulActionJudgment({birth,birthBasis},capacity);
}
// Internal projection shares the request-owned capacity result.
export function projectUsefulActionJudgment({birth,birthBasis},capacity){
 const {review:duplicate,...priorities}=projectUsefulObjectivePriority({birth,birthBasis},capacity.v2.review);
 const frames=capacity.frames.map((f,i)=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const o=priorities.frames[i].scenarios[j];if(!o||key(o.activeLayers)!==key(s.activeLayers))throw Error('action judgment scope mismatch');
 const profiles=new Map(s.profiles.map(p=>[p.actorId,p]));
 const climate=o.climate.map(c=>{
 const group=g=>({members:g.members.map(m=>({...m,options:m.options.map(a=>{
 const p=profiles.get(a.actorId);if(!p||p.stem!==m.stem)throw Error('climate exact actor mismatch');
 return {...a,basis:p.basis,rootedGenerationIds:p.rootedGenerationIds,exactRootContext:a.exactRootIds.length?'exact-root-observed':a.rootIds.length?'same-element-root-only':p.basis,actualAdequacy:null};
 })})),allExactStemsObserved:g.allExactStemsObserved,actualAdequacy:null});
 return {...c,groups:c.groups===null?null:c.groups.map(group),ungrouped:c.ungrouped===null?null:group(c.ungrouped)};
 });
 const candidates=s.candidates.map(c=>{
 const prior=o.candidates.find(q=>q.candidateId===c.candidateId);if(!prior)throw Error('action judgment candidate mismatch');
 const ws=new Map(c.witnesses.map(w=>[wk(w),w]));
 const damage=prior.damageContexts.map(d=>{const w=ws.get(wk(d));if(!w||w.kind!=='damage')throw Error('action judgment damage witness mismatch');return {...d,state:w.state};});
 const supportObjectives=prior.supportObjectives.map(x=>({ruleId:x.ruleId,...compareObjective(x,ws,profiles,damage,s.completeScope)}));
 const rescueObjectives=prior.rescueObjectives.map(x=>{
 const threat=ws.get(wk(x.threat));if(!threat||threat.kind!=='damage')throw Error('action judgment threat mismatch');
 const review=compareObjective(x,ws,profiles,damage,s.completeScope);
 for(const a of review.options)for(const r of a.witnesses){const w=ws.get(wk(r));if(w.threatRuleId!==threat.ruleId||w.threatWitnessId!==threat.witnessId)throw Error('action judgment rescue scope mismatch');}
 return {threat:x.threat,threatState:threat.state,...review,actualResolution:null};
 });
 const witnesses=c.witnesses.map(summary);
 return {candidateId:c.candidateId,witnesses,supportObjectives,rescueObjectives,damageContexts:damage,elementContexts:prior.elementContexts,selectedElement:null,actualFormation:null,actualDamage:null,actualRescue:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,climate,balance:o.balance,candidates,actualPriority:null};
 }),actualOutcome:null}));
 return {version:USEFUL_ACTION_JUDGMENT_VERSION,status:priorities.status,completeHour:capacity.completeHour,capacity,priorities,frames,selectionAuthority:false,empiricallyValidated:false,usefulElement:null,actualOutcome:null,limitations:['same-objective-review-not-effective-priority','direct-and-indirect-not-ranked','grounded-damage-context-withholds-review-order','exact-threat-rescue-not-neutralization','climate-exact-stem-not-element-substitution','natal-balance-premise-only','mediation-remedy-element-context-only','no-global-ranking-or-selection']};
}
