import {projectFormationReadingEvidence,FORMATION_READING_EVIDENCE_VERSION} from './formation-reading-evidence-v1.js';
import {compareFormationLayerCandidates} from '../pattern/formation-layer-comparison.js';
import {SajuError} from '../../core/error.js';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION} from './conditional-judgment-v4.js';
import {analyzeBodyUseReview,BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {analyzeMangpaiWork,MANGPAI_WORK_VERSION} from './mangpai-work-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {projectFormationDecisionEvidence,projectFormationBalanceReview,FORMATION_BALANCE_REVIEW_VERSION,projectFormationClimateReview,FORMATION_CLIMATE_REVIEW_VERSION,projectFormationBodyUseReview,FORMATION_BODY_USE_REVIEW_VERSION,projectFormationMangpaiReview,FORMATION_MANGPAI_REVIEW_VERSION,projectFormationExplanationBundle,FORMATION_EXPLANATION_BUNDLE_VERSION,projectFormationExplanationBrief,FORMATION_EXPLANATION_BRIEF_VERSION,validateFormationExplanationBriefResponse,validateFormationStatementResponse,renderFormationStatementResponseKo} from './formation-decision-evidence-v1.js';
export const FORMATION_EXPLANATION_SESSION_VERSION='formation-explanation-session-v1-preview';
const bad=()=>new SajuError('formation-explanation-session-input','해설 세션의 명식, 시점, 후보 및 명시 선택을 확인해 주세요.');
const shape=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const scopeKeys=['frameIndex','activeLayers'];
const candidateKeys=[...scopeKeys,'candidateId'];
// The result and native contexts are owned by this closure, never accepted
// from a client. No module-level cache, persistence or automatic selection.
export function createFormationExplanationSession(input){
 if(!shape(input,['policy','analysis','includeBodyUse','mangpaiPartition'])||input.policy!==FORMATION_EXPLANATION_SESSION_VERSION||!input.analysis||typeof input.analysis!=='object'||Array.isArray(input.analysis)||Object.hasOwn(input.analysis,'policy')||input.includeBodyUse!==undefined&&typeof input.includeBodyUse!=='boolean'||input.mangpaiPartition!==undefined&&!['day-only','day-hour'].includes(input.mangpaiPartition))throw bad();
 const a=structuredClone(input.analysis),result=analyzeConditionalJudgmentV4({...a,policy:CONDITIONAL_JUDGMENT_V4_VERSION}),contexts={};
 const natal={birth:a.birth,birthBasis:a.birthBasis};
 if(input.includeBodyUse)contexts.bodyReview=analyzeBodyUseReview({...natal,policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION});
 if(input.mangpaiPartition!==undefined)contexts.work=analyzeMangpaiWork({...natal,policy:MANGPAI_WORK_VERSION,convention:MANGPAI_CONVENTION,partition:input.mangpaiPartition});
 const frameCount=a.targets.length,contextCoverage={bodyUse:contexts.bodyReview?'requested':'not-requested',mangpai:contexts.work?'requested':'not-requested',mangpaiPartition:input.mangpaiPartition??null};
 const selectScope=q=>{
 if(!Number.isInteger(q.frameIndex)||q.frameIndex<0||q.frameIndex>=frameCount)throw bad();
 return {frameIndex:q.frameIndex,...(q.activeLayers===undefined?{}:{activeLayers:q.activeLayers})};
 };
 const candidates=q=>{
 const p=selectConditionalJudgmentEvidenceV4(result,selectScope(q));
 const rows=p.candidateReviews.map(c=>({candidateId:c.candidateId,kind:c.kind,family:c.family,stems:c.stems,nativePreferred:c.nativePreferred,graphCovered:c.graphCovered,routeCount:p.canonicalCandidates.find(x=>x.candidateId===c.candidateId)?.routes.length??0,actualPreference:null}));
 return structuredClone({status:p.status,frameIndex:q.frameIndex,target:p.target,activeLayers:p.activeLayers,missingLayers:p.missingLayers,completeHour:p.completeHour,candidates:rows,limitationOnlyAvailable:p.status==='restricted'&&rows.length===0,selectionAuthority:false});
 };
 const selectCandidate=q=>{
 const scope=selectScope(q),index=candidates(q);
 if(index.limitationOnlyAvailable&&q.candidateId==='unavailable')return selectConditionalJudgmentEvidenceV4(result,scope);
 if(!index.candidates.some(x=>x.candidateId===q.candidateId))throw bad();
 return selectConditionalJudgmentEvidenceV4(result,{...scope,candidateId:q.candidateId});
 };
 function listCandidates(query){
 if(!shape(query,scopeKeys))throw bad();
 return candidates(query);
 }
 function listObjectives(query){
 if(!shape(query,candidateKeys))throw bad();
 const p=selectCandidate(query),d=projectFormationDecisionEvidence(p,{candidateId:query.candidateId}),base={state:d.state,candidateId:d.candidateId,activeLayers:d.activeLayers,contextCoverage,assumptions:[],selectionAuthority:false,actualUsefulElement:null};
 if(!d.certificate?.scopeComplete)return structuredClone({...base,options:null});
 const q={candidateId:d.candidateId},b=projectFormationBalanceReview(p,{...q,policy:FORMATION_BALANCE_REVIEW_VERSION}),cl=projectFormationClimateReview(p,{...q,policy:FORMATION_CLIMATE_REVIEW_VERSION});
 const bu=contexts.bodyReview?projectFormationBodyUseReview(p,contexts.bodyReview,{...q,policy:FORMATION_BODY_USE_REVIEW_VERSION}):null,mp=contexts.work?projectFormationMangpaiReview(p,contexts.work,{...q,policy:FORMATION_MANGPAI_REVIEW_VERSION}):null;
 const balance=b.review.branches.map(x=>({direction:x.assumedDirection,positiveRouteCount:x.partition.positiveIds.length,damageRouteCount:x.partition.damageIds.length}));
 const climate=cl.review.branches.flatMap(x=>x.sources.flatMap(s=>s.groups.map(g=>({direction:x.assumedDirection,sourceId:s.sourceId,groupIndex:g.groupIndex,memberIndex:g.memberIndex,kind:s.kind,when:s.when,initialScreenReady:g.partition.initialScreenReady,conditionResolved:false}))));
 const bodyUse=bu?.review?.contexts.flatMap(c=>c.scenarios.filter(s=>s.partition).map(s=>({contextId:c.contextId,scenarioId:s.scenarioId,assumption:s.assumption,positiveRouteCount:s.partition.positiveIds.length,damageRouteCount:s.partition.damageIds.length})))??null;
 const mangpai=mp?.review?.rows.map(w=>({workId:w.workId,templateId:w.templateId,coverageState:w.coverageState,screen:w.screen}))??null;
 return structuredClone({...base,options:{balance,climate,bodyUse,mangpai,routeIds:d.formula.variables}});
 }
 function compareLayers(query){
 if(!shape(query,['frameIndex','candidateId','fromLayers','toLayers'])||!Array.isArray(query.fromLayers)||!Array.isArray(query.toLayers)||query.fromLayers.some(l=>!query.toLayers.includes(l)))throw bad();
 const from=selectCandidate({frameIndex:query.frameIndex,candidateId:query.candidateId,activeLayers:query.fromLayers}),to=selectCandidate({frameIndex:query.frameIndex,candidateId:query.candidateId,activeLayers:query.toLayers});
 const a=from.canonicalCandidates.find(c=>c.candidateId===query.candidateId),b=to.canonicalCandidates.find(c=>c.candidateId===query.candidateId);
 const complete=from.completeHour&&to.completeHour&&!from.missingLayers.length&&!to.missingLayers.length;
 return structuredClone({candidateId:query.candidateId,target:to.target,fromLayers:from.activeLayers,toLayers:to.activeLayers,missingLayers:to.missingLayers,completeScope:complete&&Boolean(a&&b),review:a&&b?compareFormationLayerCandidates(a,b,{complete}):null,limitations:['same-frame-layer-addition-not-cross-date-identity','shared-route-assignments-are-hypothetical','logical-counts-not-probabilities','grounding-change-not-effect-change','missing-support-not-failure','no-actual-formation-transition'],actualFormation:null,actualFavorability:null});
 }
 function prepare(query){
 if(!shape(query,[...candidateKeys,'selection','assumptions','maxDetailRoutes','language']))throw bad();
 const p=selectCandidate(query),{frameIndex,activeLayers,...q}=query;
 const bundle=projectFormationExplanationBundle(p,contexts,{...q,policy:FORMATION_EXPLANATION_BUNDLE_VERSION});
 const brief=structuredClone(bundle.brief),contract=structuredClone(bundle.statementContract);
 // Keep the trusted validation inputs separate from mutable return data.
 return {bundle,validateClaims:response=>validateFormationExplanationBriefResponse(brief,response),validateStatements:response=>validateFormationStatementResponse(contract,response),renderKo:response=>renderFormationStatementResponseKo(contract,response)};
 }
 function prepareReading(query){
 if(!shape(query,[...candidateKeys,'selection','assumptions','maxDetailRoutes','language','includeLatent'])||query.includeLatent!==undefined&&typeof query.includeLatent!=='boolean')throw bad();
 const p=selectCandidate(query),{frameIndex,activeLayers,includeLatent,...q}=query;
 const brief=projectFormationExplanationBrief(p,contexts,{...q,maxDetailRoutes:q.maxDetailRoutes??0,policy:FORMATION_EXPLANATION_BRIEF_VERSION});
 const evidence=projectFormationReadingEvidence(brief,{policy:FORMATION_READING_EVIDENCE_VERSION,includeLatent:includeLatent??false});
 const contract=structuredClone(evidence.statementContract);
 return {evidence,validateStatements:response=>validateFormationStatementResponse(contract,response),renderKo:response=>renderFormationStatementResponseKo(contract,response)};
 }
 return Object.freeze({version:FORMATION_EXPLANATION_SESSION_VERSION,status:result.status,completeHour:result.completeHour,frameCount,contextCoverage:structuredClone(contextCoverage),selectionAuthority:false,actualOutcome:null,listCandidates,listObjectives,compareLayers,prepare,prepareReading});
}
