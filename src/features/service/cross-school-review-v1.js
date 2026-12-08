import {analyzeCrossSchoolAction,CROSS_SCHOOL_ACTION_VERSION} from './cross-school-action-v1.js';
import {analyzeCrossSchoolSymbolic,CROSS_SCHOOL_SYMBOLIC_VERSION} from './cross-school-symbolic-v1.js';
import {reviewMangpaiWorkSelection,MANGPAI_WORK_VERSION} from './mangpai-work-v1.js';
import {SajuError} from '../../core/error.js';
export const CROSS_SCHOOL_REVIEW_VERSION='cross-school-review-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const bad=()=>new SajuError('cross-school-review-input','학파 간 검토 정책과 후보를 확인해 주세요.');
export function analyzeCrossSchoolReview(input){
 if(!input||input.policy!==CROSS_SCHOOL_REVIEW_VERSION||input.target!==undefined||input.targets!==undefined)throw bad();
 const action=analyzeCrossSchoolAction({...input,policy:CROSS_SCHOOL_ACTION_VERSION});
 const symbolic=analyzeCrossSchoolSymbolic({...input,policy:CROSS_SCHOOL_SYMBOLIC_VERSION});
 if(key(action.identity)!==key(symbolic.identity))throw Error('cross-school identity mismatch');
 const {identity}=action, {identity:duplicate,...symbolicRest}=symbolic;
 const edges=action.edges.filter(e=>e.refs.length>1).map(e=>({
 edgeId:e.id,sourceModules:unique(e.refs.map(r=>r.module)),recordModules:e.recordModules,
 screenVariants:unique(e.refs.map(r=>r.screen)),blockerVariants:unique(e.refs.map(r=>key([...r.blockers].sort()))).map(JSON.parse),
 screenDifference:e.refs.some(r=>r.screen!==e.refs[0].screen),
 independentEvidence:false,judgmentConflict:null}));
 const actorReviews=identity.actors.map(a=>{
 const ar=action.rows.filter(r=>r.actorIds.includes(a.id)),sr=symbolic.rows.filter(r=>r.actorIds.includes(a.id));
 const roles=ar.flatMap(r=>r.roles.filter(x=>x.actorId===a.id).map(x=>({module:r.module,recordId:r.id,role:x.role})));
 const m=roles.filter(x=>x.module==='mangpai'),b=roles.filter(x=>x.module==='bodyUse');
 const differences=['body','use'].flatMap(role=>{
 const left=m.filter(x=>x.role===role),right=b.filter(x=>x.role!==role);
 return left.length&&right.length?[{mangpaiRole:role,bodyUseRole:role==='body'?'use':'body',mangpaiRecordIds:left.map(x=>x.recordId),bodyUseRecordIds:right.map(x=>x.recordId),scope:'different-role-models',conflictConfirmed:null}]:[];
 });
 return {actorId:a.id,actionRecordIds:ar.map(r=>r.id),symbolicRecordIds:sr.map(r=>r.id),roles,roleDifferences:differences,independentEvidence:false,actualConflict:null};
 });
 const branchReviews=identity.branches.map(b=>({branchId:b.id,directRecordIds:symbolic.rows.filter(r=>r.branchIds.includes(b.id)).map(r=>r.id),contextRecordIds:symbolic.rows.filter(r=>r.contextBranchIds.includes(b.id)).map(r=>r.id),hiddenActorIds:b.hiddenActorIds,independentEvidence:false}));
 return {version:CROSS_SCHOOL_REVIEW_VERSION,status:identity.status,completeHour:identity.completeHour,action,symbolic:symbolicRest,edges,actorReviews,branchReviews,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-edge-not-independent-confirmation','screen-difference-not-contradictory-judgment','cross-school-role-difference-not-logical-conflict','same-school-role-conflict-only-under-explicit-selection','symbolic-context-not-effective-action']};
}
export function reviewCrossSchoolSelection(result,input){
 if(result?.version!==CROSS_SCHOOL_REVIEW_VERSION||input?.policy!==CROSS_SCHOOL_REVIEW_VERSION||!Array.isArray(input.mangpaiCandidateIds)||!input.mangpaiCandidateIds.length)throw bad();
 const native=reviewMangpaiWorkSelection(result.action.modules.mangpai,{policy:MANGPAI_WORK_VERSION,candidateIds:input.mangpaiCandidateIds});
 return {version:CROSS_SCHOOL_REVIEW_VERSION,status:native.status,native,conflicts:native.conflicts,scope:'mangpai-fixed-role-model-only',crossSchoolConflict:null,selectionAuthority:false,actualOutcome:null,limitations:['conditional-selection-not-selected-by-engine','incompatibility-not-actual-effect','no-cross-school-role-equivalence']};
}
