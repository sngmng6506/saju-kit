import {analyzeHourComparison,HOUR_COMPARISON_VERSION} from './hour-comparison-v1.js';
import {projectHourQuestionnaire} from './hour-questionnaire-v1.js';
import {SajuError} from '../../core/error.js';
export const HOUR_FIT_VERSION='hour-fit-v1-preview';
// Explicit editorial correspondence, NOT a learned or calibrated model.
// Scores describe agreement with symbolic descriptions, not actual birth time.
const expected={'support-roles':'ease','pressure-roles':'difficulty','mixed-roles':'both'};
const validAnswers=new Set(['ease','difficulty','both','unknown']);
export function projectHourFit(comparison,questionnaire,answers=[]){
 if(!Array.isArray(answers))throw new SajuError('hour-answers','응답 목록이 필요합니다.');
 const questions=new Map(questionnaire.questions.map(q=>[q.id,q]));
 const byId=new Map();
 for(const a of answers){
  if(!a||!questions.has(a.questionId)||!validAnswers.has(a.answerId)||byId.has(a.questionId))throw new SajuError('hour-answer','문항 및 응답을 확인해 주세요.');
  byId.set(a.questionId,a.answerId);
 }
 const answered=questionnaire.questions.filter(q=>byId.has(q.id)&&byId.get(q.id)!=='unknown');
 const n=answered.length;
 const candidates=comparison.candidates.map(c=>{
  const evidence=answered.map(q=>{
   const state=c.features[q.featureId]?.value??null;
   const prediction=typeof state==='string'&&Object.hasOwn(expected,state)?expected[state]:null;
   const answerId=byId.get(q.id);
   return {questionId:q.id,featureId:q.featureId,theme:q.theme,answerId,chartState:state,expectedAnswer:prediction,comparison:prediction===null?'unresolved':prediction===answerId?'match':'different',basis:c.features[q.featureId]?.basis??null};
  });
  const matches=evidence.filter(e=>e.comparison==='match').length;
  const differences=evidence.filter(e=>e.comparison==='different').length;
  const unresolved=n-matches-differences,compared=matches+differences;
  // Bounds describe possible completion of unknown symbolic labels.
  // They are not statistical confidence intervals or probabilities.
  return {candidateId:c.id,hourBranch:c.hourBranch,matches,differences,unresolved,compared,agreement:compared?matches/compared:null,coverage:n?compared/n:null,agreementBounds:n?{lower:matches/n,upper:(matches+unresolved)/n}:null,evidence,birthTimeVerified:false};
 });
 // Strict interval dominance: a candidate is excluded from the undominated
 // set only if another's worst completion exceeds its best completion.
 const undominated=n?candidates.filter(a=>!candidates.some(b=>b.candidateId!==a.candidateId&&b.matches>a.matches+a.unresolved)).map(c=>c.candidateId):[];
 const status=!candidates.length?'unavailable':!n?'insufficient-responses':!candidates.some(c=>c.compared)?'insufficient-comparisons':'symbolic-comparison';
 return {version:HOUR_FIT_VERSION,status,questionCount:questions.size,answeredCount:n,skippedCount:questions.size-n,candidates,undominatedCandidateIds:status==='symbolic-comparison'?undominated:[],selectedCandidateId:null,birthTimeVerified:false,empiricallyValidated:false,limitations:['editorial-correspondence-not-validated-personality-model','agreement-not-birth-time-probability','bounds-not-confidence-interval','unknown-not-negative','no-automatic-selection']};
}
export function analyzeHourFit(input){
 if(!input||input.policy!==HOUR_FIT_VERSION)throw new SajuError('hour-fit-policy','시주 적합도 정책을 명시해야 합니다.');
 const comparison=analyzeHourComparison({birth:input.birth,policy:HOUR_COMPARISON_VERSION});
 const questionnaire=projectHourQuestionnaire(comparison,{maxQuestions:input.maxQuestions});
 return projectHourFit(comparison,questionnaire,input.answers);
}
