import {analyzeUsefulObjectivePriority,USEFUL_OBJECTIVE_PRIORITY_VERSION} from './useful-objective-priority-v1.js';
import {projectTransitStructuralDirection} from './transit-structural-direction-v1.js';
import {SajuError} from '../../core/error.js';
export const CONDITIONAL_JUDGMENT_VERSION='conditional-judgment-v1-preview';
const bad=()=>new SajuError('conditional-judgment-input','조건부 판단 정책, 시점 또는 조회 범위를 확인해 주세요.');
const key=JSON.stringify, setKey=xs=>key([...xs].sort());
export function analyzeConditionalJudgment(input){
 if(!input||input.policy!==CONDITIONAL_JUDGMENT_VERSION||input.target!==undefined)throw bad();
 const objective=analyzeUsefulObjectivePriority({...input,policy:USEFUL_OBJECTIVE_PRIORITY_VERSION});
 const {review,...priorities}=objective;
 const {review:duplicate,...direction}=projectTransitStructuralDirection(review);
 return {version:CONDITIONAL_JUDGMENT_VERSION,status:objective.status,completeHour:objective.completeHour,review,priorities,direction,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-action-review-computed-once','fixed-natal-candidates','review-order-not-effective-priority','structural-direction-not-fortune','no-validated-effective-judgment']};
}
export function selectConditionalJudgmentEvidence(result,query){
 if(result?.version!==CONDITIONAL_JUDGMENT_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['frameIndex','activeLayers','candidateId'].includes(k)))throw bad();
 const {frameIndex,activeLayers,candidateId}=query;
 if(!Number.isInteger(frameIndex)||frameIndex<0||frameIndex>=result.review.frames.length||candidateId!==undefined&&(typeof candidateId!=='string'||!candidateId.length)||activeLayers!==undefined&&(!Array.isArray(activeLayers)||new Set(activeLayers).size!==activeLayers.length||activeLayers.some(x=>typeof x!=='string')))throw bad();
 const p=result.review.pattern.frames[frameIndex],a=result.review.action.frames[frameIndex],f=result.review.frames[frameIndex],o=result.priorities.frames[frameIndex],d=result.direction.frames[frameIndex];
 const available=p.layers.filter(x=>x.pillar).map(x=>x.id),selected=activeLayers??available;
 if(selected.some(x=>!available.includes(x)))throw bad();
 const base={version:CONDITIONAL_JUDGMENT_VERSION,status:result.status==='restricted'?'restricted':f.status,analysisStatus:result.status,completeHour:result.completeHour,target:f.target,activeLayers:selected,missingLayers:p.missingLayers,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'selected-scenario-only','absence-of-unselected-records-not-negative-evidence','natal-method-premises-preserved','other-scenarios-available-in-full-result']};
 if(!f.scenarios.length)return {...base,candidates:[],evidence:null,objectives:null,comparisons:[]};
 const lookup=xs=>xs.find(x=>setKey(x.activeLayers)===setKey(selected));
 const s=lookup(f.scenarios),as=lookup(a.scenarios),os=lookup(o.scenarios);
 if(!s||!as||!os)throw Error('conditional judgment scenario mismatch');
 const keep=x=>candidateId===undefined||x.candidateId===candidateId;
 const candidates=s.candidates.filter(keep);
 const raw=p.candidates.filter(keep).map(c=>({candidateId:c.candidateId,family:c.family,anchorIds:c.anchorIds,rules:c.rules.map(r=>({ruleId:r.ruleId,kind:r.kind,threatRuleId:r.threatRuleId,unresolvedConditions:r.unresolvedConditions,witnesses:r.witnesses.filter(w=>w.requiredTransitLayers.every(l=>selected.includes(l)))}))}));
 const ids=new Set(candidates.flatMap(c=>c.witnesses.flatMap(w=>w.edgeIds)));
 const edges=s.edges.filter(e=>ids.has(e.id));
 if(edges.length!==ids.size)throw Error('conditional judgment edge closure mismatch');
 const actors=a.actors.filter(x=>x.requiredTransitLayers.every(l=>selected.includes(l)));
 const contacts=a.contacts.filter(x=>x.requiredTransitLayers.every(l=>selected.includes(l)));
 const rootReviews=as.rows.map(row=>{
 const native=a.rootReviews.find(r=>r.actorId===row.actorId);
 const roots=native.roots.filter(r=>row.rootIds.includes(r.id)).map(r=>({...r,clashRefs:r.clashRefs.filter(id=>contacts.some(c=>c.id===id)),otherContactRefs:r.otherContactRefs.filter(id=>contacts.some(c=>c.id===id))}));
 if(roots.length!==row.rootIds.length)throw Error('conditional judgment root closure mismatch');
 return {actorId:row.actorId,row,roots};
 });
 // Keep both endpoints' witness rows when comparing a selected scenario.
 // A comparison's prior roots may be absent from the selected context:
 // full comparison source is retained in result.direction, not embedded here.
 const comparisons=[d.baselineToCurrent,...d.layerComparisons].filter(x=>x&&setKey(x.toLayers)===setKey(selected)).map(x=>({kind:x.kind,fromLayers:x.fromLayers,toLayers:x.toLayers,addedLayers:x.addedLayers,completeScope:x.completeScope,candidates:x.candidates.filter(keep),actualOutcome:null}));
 const strength=result.priorities.strengthUseful;
 const {authority,...premises}=strength;
 return structuredClone({...base,candidates,evidence:{patternCandidates:raw,actors,natalActors:result.review.pattern.natalActors,contacts,rootReviews,edges},objectives:{...os,candidates:os.candidates.filter(keep),strengthPremises:premises,climateSources:authority.sourceReview.candidates},comparisons});
}
