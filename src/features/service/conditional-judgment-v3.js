import {analyzeHiddenPatternRoutes,HIDDEN_PATTERN_ROUTE_VERSION} from './hidden-pattern-route-v1.js';
import {projectMonthHiddenAction} from './month-hidden-action-v1.js';
import {projectUsefulActionJudgment} from './useful-action-judgment-v1.js';
import {projectTransitStructuralDirection} from './transit-structural-direction-v1.js';
import {selectConditionalJudgmentEvidenceV2,CONDITIONAL_JUDGMENT_V2_VERSION} from './conditional-judgment-v2.js';
import {SajuError} from '../../core/error.js';
export const CONDITIONAL_JUDGMENT_V3_VERSION='conditional-judgment-v3-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),setKey=xs=>key([...xs].sort());
const bad=()=>new SajuError('conditional-judgment-v3-input','조건부 판단 V3 정책 및 조회 범위를 확인해 주세요.');
export function analyzeConditionalJudgmentV3(input){
 if(!input||input.policy!==CONDITIONAL_JUDGMENT_V3_VERSION||input.target!==undefined)throw bad();
 const hidden=analyzeHiddenPatternRoutes({...input,policy:HIDDEN_PATTERN_ROUTE_VERSION});
 const access=hidden.transit.access,capacity=access.capacity;
 const {access:duplicateAccess,...command}=projectMonthHiddenAction(input,access);
 const {capacity:duplicateCapacity,...judgment}=projectUsefulActionJudgment(input,capacity);
 const {review:duplicateReview,...direction}=projectTransitStructuralDirection(capacity.v2.review);
 return {version:CONDITIONAL_JUDGMENT_V3_VERSION,status:judgment.status,completeHour:hidden.completeHour,hidden,command,judgment,direction,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['one-request-owned-capacity-and-hidden-access','v52-priorities-unchanged','projected-alternatives-not-independent-evidence','source-command-hypotheses-not-actual-command','no-final-selection']};
}
export function selectConditionalJudgmentEvidenceV3(result,query){
 if(result?.version!==CONDITIONAL_JUDGMENT_V3_VERSION)throw bad();
 const access=result.hidden.transit.access,capacity=access.capacity;
 const legacy=selectConditionalJudgmentEvidenceV2({version:CONDITIONAL_JUDGMENT_V2_VERSION,status:result.status,completeHour:result.completeHour,judgment:{...result.judgment,capacity},direction:result.direction,limitations:['selected-v52-evidence']},query);
 const base={version:CONDITIONAL_JUDGMENT_V3_VERSION,status:legacy.status,analysisStatus:result.status,completeHour:result.completeHour,target:legacy.target,activeLayers:legacy.activeLayers,missingLayers:legacy.missingLayers,legacy,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'selected-scenario-only','prior-context-comparisons-not-full-prior-evidence','full-dependencies-in-analysis-result']};
 if(!legacy.legacy.evidence)return {...base,hidden:[],projectedCandidates:[],command:null,hiddenComparisons:[]};
 const i=query.frameIndex,selected=setKey(legacy.activeLayers),lookup=f=>f.scenarios.find(s=>setKey(s.activeLayers)===selected);
 const a=lookup(access.frames[i]),p=lookup(result.hidden.frames[i]),m=lookup(result.command.frames[i]),t=result.hidden.transit.frames[i];
 if(!a||!p||!m)throw Error('conditional v3 scope mismatch');
 const keep=c=>query.candidateId===undefined||c.candidateId===query.candidateId;
 const candidates=p.candidates.filter(keep);
 const roots=new Set(legacy.legacy.evidence.rootReviews.flatMap(r=>r.roots.map(x=>x.id)));
 const contacts=new Set(legacy.legacy.evidence.contacts.map(c=>c.id));
 const profiles=new Map(legacy.profiles.map(x=>[x.actorId,x]));
 const hiddens=new Map(a.hidden.map(h=>[h.id,h]));
 const oldCandidates=new Map(legacy.candidates.map(c=>[c.candidateId,c]));
 const checkRoots=ids=>{if(ids.some(id=>!roots.has(id)))throw Error('conditional v3 root reference missing');};
 const checkContacts=ids=>{if(ids.some(id=>!contacts.has(id)))throw Error('conditional v3 contact reference missing');};
 for(const h of a.hidden){
 checkContacts(h.branchContactIds);
 for(const b of h.bridges){
 if(!profiles.has(b.actorId))throw Error('conditional v3 bridge actor missing');
 checkRoots([b.rootId]);checkContacts(b.combinationContactIds);
 }
 }
 for(const c of candidates){
 const old=oldCandidates.get(c.candidateId);if(!old)throw Error('conditional v3 original candidate missing');
 const oldWitnesses=new Set(old.witnesses.map(wk)),ws=new Map(c.witnesses.map(w=>[wk(w),w]));
 for(const w of c.witnesses){
 if(!oldWitnesses.has(wk(w)))throw Error('conditional v3 original witness missing');
 for(const role of w.hiddenRoles)if(!hiddens.has(role.hiddenId))throw Error('conditional v3 hidden role missing');
 for(const x of w.alternatives){
 if(Object.values(x.roles).some(id=>!profiles.has(id)))throw Error('conditional v3 role profile missing');
 for(const b of x.bridges){
 if(!hiddens.get(b.hiddenId)?.bridges.some(q=>q.actorId===b.actorId&&q.rootId===b.rootId))throw Error('conditional v3 projected bridge missing');
 checkRoots([b.rootId]);checkContacts(b.combinationContactIds);
 }
 for(const e of x.edges){
 checkRoots([...e.sourceRootIds,...e.targetRootIds,...e.sourcePressure.flatMap(q=>q.rootIds)]);
 checkContacts([...e.exactCombinationContactIds,...e.participantCombinationContactIds]);
 if(!profiles.has(e.fromActorId)||!profiles.has(e.toActorId)||[...e.sourceGenerationIds,...e.sourcePressure.map(q=>q.actorId)].some(id=>!profiles.has(id)))throw Error('conditional v3 projected edge actor missing');
 }
 for(const r of x.projectedThreatRefs??[])if(!ws.get(wk(r))?.alternatives.some(y=>y.id===r.alternativeId))throw Error('conditional v3 projected threat missing');
 }
 }
 for(const ch of c.monthArrivalContexts)for(const l of ch.links){
 if(!ws.get(wk(l))?.alternatives.some(x=>x.id===l.alternativeId))throw Error('conditional v3 arrival link missing');
 }
 }
 const variants=m.variants.map(v=>({...v,candidates:v.candidates.filter(keep)}));
 const hiddenComparisons=[t.baselineToCurrent,...t.layerComparisons].filter(x=>x&&setKey(x.toLayers)===selected);
 return structuredClone({...base,hidden:a.hidden,projectedCandidates:candidates,command:{source:result.command.command,agreement:m.agreement,variants},hiddenComparisons});
}
