import {analyzePatternActionReview,PATTERN_ACTION_REVIEW_VERSION} from './pattern-action-review-v1.js';
import {SajuError} from '../../core/error.js';
export const TRANSIT_STRUCTURAL_DIRECTION_VERSION='transit-structural-direction-v1-preview';
const key=JSON.stringify, ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
const wkey=w=>key([w.ruleId,w.witnessId]);
const setKey=xs=>key([...xs].sort());
const met=w=>w.screen==='root-contact-screen-met';
const diff=(a,b)=>a.filter(x=>!b.includes(x));
const subset=(a,b)=>a.every(x=>b.includes(x));
const bad=()=>new SajuError('transit-structural-direction-input','행운 구조 비교 정책과 시점을 확인해 주세요.');
// Compare exact witnesses, never vote by count. Screen changes concern the
// declared observation model; even a lost damage screen is not proven relief.
function compareCandidate(before,after,complete){
 const old=new Map(before.witnesses.map(w=>[wkey(w),w])),next=new Map(after.witnesses.map(w=>[wkey(w),w]));
 if(old.size!==before.witnesses.length||next.size!==after.witnesses.length||[...old.keys()].some(k=>!next.has(k)))throw Error('structural direction witness mismatch');
 const changes=[];
 for(const w of after.witnesses){
 const b=old.get(wkey(w));
 const change=!b?'new-structure':!met(b)&&met(w)?'screen-gained':met(b)&&!met(w)?'screen-lost':null;
 if(!change)continue;
 // A structural candidate and a screen-qualified candidate are separate
 // concepts. Direction refers to a fixed pattern route, not personal luck.
 const polarity=w.kind==='damage'?(change==='screen-lost'?'damage-screen-weakened':'damage-context-added'):(change==='screen-lost'?'support-or-rescue-screen-weakened':'support-or-rescue-context-added');
 const direction=polarity==='damage-screen-weakened'||polarity==='support-or-rescue-context-added'?'support-side':'damage-side';
 changes.push({...ref(w),kind:w.kind,change,polarity,direction,previousScreen:b?.screen??null,currentScreen:w.screen,threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,addedConcerns:diff(w.concerns,b?.concerns??[]),removedConcerns:diff(b?.concerns??[],w.concerns),actualEffect:null});
 }
 const priorThreats=new Map(before.threats.map(t=>[wkey(t.threat),t]));
 const rescueCoverage=after.threats.map(t=>{
 const b=priorThreats.get(wkey(t.threat));
 const oldRefs=new Set((b?.rescueRefs??[]).map(wkey)),oldMet=new Set((b?.screenMetRescueRefs??[]).map(wkey)),newMet=new Set(t.screenMetRescueRefs.map(wkey));
 const addedRescueRefs=t.rescueRefs.filter(r=>!oldRefs.has(wkey(r)));
 const gainedScreenRefs=t.screenMetRescueRefs.filter(r=>!oldMet.has(wkey(r)));
 const lostScreenRefs=(b?.screenMetRescueRefs??[]).filter(r=>!newMet.has(wkey(r)));
 const state=!b?'new-threat':!b.rescueRefs.length&&t.rescueRefs.length?'first-observed-rescue':!b.screenMetRescueRefs.length&&t.screenMetRescueRefs.length?'first-screen-met-rescue':b.screenMetRescueRefs.length&&!t.screenMetRescueRefs.length?'all-rescue-screens-lost':'coverage-retained';
 return {threat:t.threat,state,previousReviewState:b?.reviewState??null,currentReviewState:t.reviewState,addedRescueRefs,gainedScreenRefs,lostScreenRefs,actualResolution:null};
 });
 const support=changes.some(w=>w.direction==='support-side'),damage=changes.some(w=>w.direction==='damage-side');
 // Rescue coverage is a linked explanation, not an additional vote.
 const structuralDirection=support&&damage?'mixed-observed-changes':support?'support-side-observed-changes':damage?'damage-side-observed-changes':complete?'no-classified-change':'unresolved';
 return {candidateId:after.candidateId,structuralDirection,changes,rescueCoverage,actualFavorability:null,actualOutcome:null};
}
function compareScenario(before,after,kind){
 if(!subset(before.activeLayers,after.activeLayers))throw Error('structural direction scope mismatch');
 const old=new Map(before.candidates.map(c=>[c.candidateId,c]));
 if(old.size!==before.candidates.length||old.size!==after.candidates.length||after.candidates.some(c=>!old.has(c.candidateId)))throw Error('structural direction candidate mismatch');
 const complete=before.completeScope&&after.completeScope;
 const edges=new Map(before.edges.map(e=>[e.id,e]));
 const edgeChanges=after.edges.flatMap(e=>{
 const b=edges.get(e.id);if(!b)return [];
 const delta={gainedSourceRootIds:diff(e.sourceRootIds,b.sourceRootIds),lostSourceRootIds:diff(b.sourceRootIds,e.sourceRootIds),gainedTargetRootIds:diff(e.targetRootIds,b.targetRootIds),lostTargetRootIds:diff(b.targetRootIds,e.targetRootIds),addedCombinationIds:diff(e.competingCombinationIds,b.competingCombinationIds),removedCombinationIds:diff(b.competingCombinationIds,e.competingCombinationIds),addedPressureIds:diff(e.otherSourcePressureIds,b.otherSourcePressureIds),removedPressureIds:diff(b.otherSourcePressureIds,e.otherSourcePressureIds),addedConcerns:diff(e.concerns,b.concerns),removedConcerns:diff(b.concerns,e.concerns)};
 return Object.values(delta).some(xs=>xs.length)||e.screen!==b.screen?[{edgeId:e.id,previousScreen:b.screen,currentScreen:e.screen,...delta,actualEffect:null}]:[];
 });
 return {kind,fromLayers:before.activeLayers,toLayers:after.activeLayers,addedLayers:diff(after.activeLayers,before.activeLayers),completeScope:complete,candidates:after.candidates.map(c=>compareCandidate(old.get(c.candidateId),c,complete)),edgeChanges,actualOutcome:null};
}
export function analyzeTransitStructuralDirection(input){
 if(!input||input.policy!==TRANSIT_STRUCTURAL_DIRECTION_VERSION||input.target!==undefined)throw bad();
 const review=analyzePatternActionReview({...input,policy:PATTERN_ACTION_REVIEW_VERSION});
 return projectTransitStructuralDirection(review);
}
// Internal request-local projection; not a public package entrypoint.
export function projectTransitStructuralDirection(review){
 const frames=review.frames.map(f=>{
 const empty={index:f.index,target:f.target,status:f.status,baselineToCurrent:null,layerComparisons:[],layerSensitivity:[],actualOutcome:null};
 if(!f.scenarios.length)return empty;
 const bySet=new Map(f.scenarios.map(s=>[setKey(s.activeLayers),s]));
 const baseline=bySet.get('[]'),layers=review.pattern.frames[f.index].layers.filter(l=>l.pillar).map(l=>l.id),current=bySet.get(setKey(layers));
 if(!baseline||!current||bySet.size!==2**layers.length)throw Error('structural direction scenario coverage mismatch');
 const comparisons=[];
 for(const s of f.scenarios)for(const l of layers.filter(l=>!s.activeLayers.includes(l))){
 const next=bySet.get(setKey([...s.activeLayers,l]));
 if(!next)throw Error('structural direction missing scenario');
 comparisons.push(compareScenario(s,next,'single-layer-addition'));
 }
 const layerSensitivity=layers.map(layer=>({layer,candidates:current.candidates.map(c=>{
 const contexts=comparisons.filter(x=>x.addedLayers[0]===layer).map(x=>({fromLayers:x.fromLayers,toLayers:x.toLayers,direction:x.candidates.find(y=>y.candidateId===c.candidateId).structuralDirection}));
 const directions=[...new Set(contexts.map(x=>x.direction))];
 return {candidateId:c.candidateId,contexts,directions,contextDependent:directions.length>1,actualFavorability:null};
 })}));
 return {...empty,baselineToCurrent:compareScenario(baseline,current,'baseline-to-current'),layerComparisons:comparisons,layerSensitivity};
 });
 return {version:TRANSIT_STRUCTURAL_DIRECTION_VERSION,status:review.status,completeHour:review.completeHour,review,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['fixed-natal-candidate-only','within-frame-layer-comparisons-only','structural-side-not-personal-fortune','screen-loss-not-effective-relief','mixed-evidence-not-net-score','unclassified-change-not-neutral-luck','rescue-coverage-not-independent-vote','partial-scope-not-exhaustive','layer-addition-not-real-world-counterfactual','no-final-selection']};
}
