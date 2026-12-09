import {analyzeUsefulActionJudgment,USEFUL_ACTION_JUDGMENT_VERSION} from './useful-action-judgment-v1.js';
import {projectTransitStructuralDirection} from './transit-structural-direction-v1.js';
import {selectConditionalJudgmentEvidence,CONDITIONAL_JUDGMENT_VERSION} from './conditional-judgment-v1.js';
import {SajuError} from '../../core/error.js';
export const CONDITIONAL_JUDGMENT_V2_VERSION='conditional-judgment-v2-preview';
const bad=()=>new SajuError('conditional-judgment-v2-input','조건부 판단 V2 정책 및 조회 범위를 확인해 주세요.');
const key=JSON.stringify,setKey=xs=>key([...xs].sort()),wk=w=>key([w.ruleId,w.witnessId]);
const grounded=w=>['direct-root-route','route-with-indirect-supply'].includes(w.state);
export function analyzeConditionalJudgmentV2(input){
 if(!input||input.policy!==CONDITIONAL_JUDGMENT_V2_VERSION||input.target!==undefined)throw bad();
 const judgment=analyzeUsefulActionJudgment({...input,policy:USEFUL_ACTION_JUDGMENT_VERSION});
 const {review:duplicate,...direction}=projectTransitStructuralDirection(judgment.capacity.v2.review);
 return {version:CONDITIONAL_JUDGMENT_V2_VERSION,status:judgment.status,completeHour:judgment.completeHour,judgment,direction,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['v51-and-v52-evidence-preserved','shared-review-computed-once','scope-specific-observations-not-efficacy','no-final-formation-or-useful-element-selection']};
}
export function selectConditionalJudgmentEvidenceV2(result,query){
 if(result?.version!==CONDITIONAL_JUDGMENT_V2_VERSION)throw bad();
 const j=result.judgment,review=j.capacity.v2.review;
 const legacy=selectConditionalJudgmentEvidence({version:CONDITIONAL_JUDGMENT_VERSION,status:j.status,completeHour:j.completeHour,review,priorities:j.priorities,direction:result.direction,limitations:['selected-v51-evidence']},query);
 const base={version:CONDITIONAL_JUDGMENT_V2_VERSION,status:legacy.status,analysisStatus:result.status,completeHour:result.completeHour,target:legacy.target,activeLayers:legacy.activeLayers,missingLayers:legacy.missingLayers,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'selected-scenario-only','comparison-baseline-summaries-not-full-prior-evidence']};
 if(!legacy.evidence)return {...base,legacy,month:j.capacity.month,profiles:[],candidates:[],objectives:null,comparisons:[]};
 const f=j.capacity.frames[query.frameIndex],o=j.frames[query.frameIndex],selected=setKey(legacy.activeLayers);
 const s=f.scenarios.find(x=>setKey(x.activeLayers)===selected),os=o.scenarios.find(x=>setKey(x.activeLayers)===selected);
 if(!s||!os)throw Error('conditional v2 scenario missing');
 const keep=c=>query.candidateId===undefined||c.candidateId===query.candidateId;
 const candidates=s.candidates.filter(keep);
 const profiles=new Map(s.profiles.map(p=>[p.actorId,p]));
 const roots=new Set(legacy.evidence.rootReviews.flatMap(r=>r.roots.map(x=>x.id)));
 const contacts=new Set(legacy.evidence.contacts.map(c=>c.id));
 const edges=new Set(legacy.evidence.edges.map(e=>e.id));
 const rawCandidates=new Map(legacy.candidates.map(c=>[c.candidateId,c]));
 for(const p of profiles.values()){
 if(p.rootIds.some(id=>!roots.has(id))||p.combinationContactIds.some(id=>!contacts.has(id)))throw Error('conditional v2 profile reference missing');
 for(const d of p.donors)if(!profiles.has(d.actorId)||d.rootIds.some(id=>!roots.has(id))||d.combinationContactIds.some(id=>!contacts.has(id)))throw Error('conditional v2 donor reference missing');
 }
 for(const c of candidates){
 const raw=rawCandidates.get(c.candidateId);
 if(!raw||key(c.witnesses.map(wk))!==key(raw.witnesses.map(wk)))throw Error('conditional v2 witness mismatch');
 for(const w of c.witnesses)for(const e of w.edges){
 if(!edges.has(e.edgeId))throw Error('conditional v2 edge reference missing');
 for(const p of e.original.pressure)if(!profiles.has(p.actorId)||p.rootIds.some(id=>!roots.has(id)))throw Error('conditional v2 pressure reference missing');
 for(const p of e.original.combination)if(!contacts.has(p.contactId))throw Error('conditional v2 combination reference missing');
 for(const t of e.protections){
 if(!profiles.has(t.threatActorId))throw Error('conditional v2 threat profile missing');
 for(const h of t.helpers)if(!profiles.has(h.actorId)||h.rootIds.some(id=>!roots.has(id))||h.combinationContactIds.some(id=>!contacts.has(id)))throw Error('conditional v2 protection reference missing');
 }
 }
 }
 const comparisons=legacy.comparisons.map(comp=>{
 const prev=f.scenarios.find(x=>setKey(x.activeLayers)===setKey(comp.fromLayers));
 if(!prev)throw Error('conditional v2 prior scenario missing');
 const rows=candidates.map(c=>{
 const prior=prev.candidates.find(x=>x.candidateId===c.candidateId);
 if(!prior)throw Error('conditional v2 prior candidate missing');
 const map=new Map(prior.witnesses.map(w=>[wk(w),w]));
 const changes=c.witnesses.flatMap(w=>{
 const p=map.get(wk(w));
 if(p?.state===w.state)return [];
 return [{ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,previousState:p?.state??null,currentState:w.state,previousGrounded:p?grounded(p):null,currentGrounded:grounded(w),threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,actualEffect:null}];
 });
 return {candidateId:c.candidateId,changes,actualOutcome:null};
 });
 return {kind:comp.kind,fromLayers:comp.fromLayers,toLayers:comp.toLayers,candidates:rows,actualOutcome:null};
 });
 return structuredClone({...base,legacy,month:j.capacity.month,profiles:s.profiles,candidates,objectives:{...os,candidates:os.candidates.filter(keep)},comparisons});
}
