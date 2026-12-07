import {analyzeHourComparison,HOUR_COMPARISON_VERSION} from './hour-comparison-v1.js';
import {projectHourQuestionnaire} from './hour-questionnaire-v1.js';
import {projectHourFit} from './hour-fit-v1.js';
import {SajuError} from '../../core/error.js';
export const HOUR_EXPLORATION_VERSION='hour-exploration-v1-preview';
// A request owns all candidate evidence. No external candidate or score input.
export function analyzeHourExploration(input){
 if(!input||input.policy!==HOUR_EXPLORATION_VERSION)throw new SajuError('hour-exploration-policy','시주 탐색 정책을 명시해야 합니다.');
 const comparison=analyzeHourComparison({birth:input.birth,policy:HOUR_COMPARISON_VERSION});
 const questionnaire=projectHourQuestionnaire(comparison,{maxQuestions:input.maxQuestions});
 const fit=projectHourFit(comparison,questionnaire,input.answers);
 const byId=new Map(fit.candidates.map(c=>[c.candidateId,c]));
 const remaining=new Set(fit.undominatedCandidateIds);
 const candidates=comparison.candidates.map(c=>{
  const f=byId.get(c.id);
  return {id:c.id,hourBranch:c.hourBranch,pillars:c.pillars,intervals:c.intervals,coveredMinutes:c.coveredMinutes,hypothetical:true,birthTimeVerified:false,
   profile:c.profile,fit:f,comparisonStatus:fit.status!=='symbolic-comparison'?'not-evaluated':remaining.has(c.id)?'not-dominated':'dominated-under-symbolic-policy',
   distinguishingFeatures:comparison.contrasts.flatMap(r=>r.values.filter(g=>g.candidateIds.includes(c.id)).map(g=>({featureId:r.id,value:g.value,kind:r.kind,sharedCandidateCount:g.candidateIds.length,basis:r.basis})))};
 });
 const nextQuestions=questionnaire.questions.filter(q=>!(input.answers??[]).some(a=>a.questionId===q.id)).map(q=>q.id);
 return {version:HOUR_EXPLORATION_VERSION,status:fit.status,calendarCoverage:{status:comparison.status,coveredMinutes:comparison.coveredMinutes,excludedMinutes:comparison.excludedMinutes,excluded:comparison.excluded},types:comparison.types,candidates,questionnaire,fit:{status:fit.status,answeredCount:fit.answeredCount,skippedCount:fit.skippedCount,undominatedCandidateIds:fit.undominatedCandidateIds,selectedCandidateId:null},nextQuestionIds:nextQuestions,commonFeatures:comparison.common,contrasts:comparison.contrasts,insufficientFeatures:comparison.insufficient,birthTimeVerified:false,empiricallyValidated:false,limitations:[...new Set([...comparison.limitations.filter(x=>x!=='no-survey-fit-or-birth-time-inference'),...questionnaire.limitations,...fit.limitations,'candidate-profile-hypothetical-not-user-natal-chart','excluded-clock-intervals-not-ranked'])]};
}
