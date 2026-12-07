import {analyzeHourComparison,HOUR_COMPARISON_VERSION} from './hour-comparison-v1.js';
import {SajuError} from '../../core/error.js';
export const HOUR_QUESTIONNAIRE_VERSION='hour-questionnaire-v1-preview';
// Self-reported experience of a theme, not a personality prediction.
// A structural support/pressure label has no validated response likelihood.
const topics={
 'disposition.autonomy-and-coordination':['자율성과 조율','혼자 결정하거나 다른 사람과 조율하는 상황'],
 'disposition.expression':['표현과 발산','생각을 말이나 행동으로 표현하는 상황'],
 'disposition.practical-exchange':['실용적 교환','시간과 자원을 실제 결과로 연결하는 상황'],
 'disposition.structure-and-responsibility':['구조와 책임','규칙이나 맡은 책임에 대응하는 상황'],
 'disposition.reflection-and-learning':['성찰과 학습','정보를 받아들이고 생각을 정리하는 상황'],
 'relationships.reciprocity-and-boundaries':['상호성과 경계','다른 사람과 협력하며 자신의 경계를 유지하는 상황'],
 'relationships.expectations-and-obligations':['기대와 책임','관계에서 서로의 기대와 약속을 조율하는 상황'],
 'relationships.care-and-support':['돌봄과 지원','다른 사람의 도움을 받거나 제공하는 상황'],
 'relationships.communication':['의사 표현','의견 차이를 말로 풀어가는 상황'],
 'learning.knowledge-and-support':['지식 수용','새로운 지식이나 설명을 이해하는 상황'],
 'learning.application-and-expression':['지식 적용','배운 것을 실제 문제에 적용하는 상황'],
 'social.responsibility-and-constraints':['사회적 책임','공동의 규칙과 역할에 맞춰 활동하는 상황'],
 'social.coordination-and-competition':['협력과 경쟁','집단에서 협력하거나 경쟁하는 상황'],
 'social.contribution-and-expression':['기여와 표현','집단에 자신의 생각과 결과물을 제공하는 상황'],
 'career.responsibility-and-constraints':['업무 책임','업무의 요구와 책임에 대응하는 상황'],
 'career.production-and-expression':['업무 표현','업무에서 아이디어를 결과물로 만드는 상황'],
 'career.knowledge-and-support':['업무 학습','업무에 필요한 지식이나 지원을 활용하는 상황'],
 'career.resource-management':['업무 자원','업무의 시간과 자원을 배분하는 상황'],
 'wealth.resource-management':['자원 관리','일상에서 돈이나 물건을 계획적으로 관리하는 상황'],
 'wealth.production-and-exchange':['생산과 교환','노력과 결과를 실질적인 교환으로 연결하는 상황'],
 'wealth.sharing-and-competition':['공유와 경쟁','한정된 자원을 다른 사람과 나누는 상황']
};
const options=[
 {id:'ease',label:'대체로 수월하다'},
 {id:'difficulty',label:'대체로 어렵다'},
 {id:'both',label:'수월한 경우와 어려운 경우가 모두 있다'},
 {id:'unknown',label:'판단하기 어렵거나 해당 경험이 없다'}
];
const pairKey=(a,b)=>JSON.stringify([a,b].sort());
function separatedPairs(row){
 const set=new Set();
 for(let i=0;i<row.values.length;i++)for(let j=i+1;j<row.values.length;j++)
  for(const a of row.values[i].candidateIds)for(const b of row.values[j].candidateIds)set.add(pairKey(a,b));
 return set;
}
// Greedy marginal coverage avoids repeatedly choosing identical partitions.
// This is structural coverage only, not expected information from responses.
export function projectHourQuestionnaire(comparison,{maxQuestions=12}={}){
 if(!Number.isInteger(maxQuestions)||maxQuestions<1||maxQuestions>21)throw new SajuError('question-limit','문항 수는 1~21 사이 정수여야 합니다.');
 const pool=comparison.contrasts.filter(r=>r.questionnaireTopicEligible&&Object.hasOwn(topics,r.id.slice(6))).map(row=>({row,pairs:separatedPairs(row)}));
 const covered=new Set(),questions=[];
 while(pool.length&&questions.length<maxQuestions){
  const gain=p=>[...p.pairs].filter(x=>!covered.has(x)).length;
  pool.sort((a,b)=>gain(b)-gain(a)||b.row.knownCandidates-a.row.knownCandidates||a.row.id.localeCompare(b.row.id));
  const best=pool.shift(),marginal=gain(best);
  if(!marginal)break;
  for(const pair of best.pairs)covered.add(pair);
  const [label,situation]=topics[best.row.id.slice(6)];
  questions.push({id:best.row.id,theme:label,prompt:situation+'에서 자신의 경험은 대체로 어떠했나요?',options:structuredClone(options),featureId:best.row.id,structuralCoverage:{marginalPairs:marginal,totalPairs:best.pairs.size,knownCandidates:best.row.knownCandidates},responseModel:'unvalidated-symbolic-review'});
 }
 const n=comparison.candidates.length;
 return {version:HOUR_QUESTIONNAIRE_VERSION,status:questions.length?'available':'insufficient-contrasts',questions,coverage:{candidateCount:n,separatedPairs:covered.size,totalPairs:n*(n-1)/2},birthTimeVerified:false,empiricallyValidated:false,limitations:['structural-pair-coverage-not-response-information','self-report-not-birth-time-evidence','no-response-likelihood-or-calibrated-fit','no-forced-answer']};
}
export function analyzeHourQuestionnaire(input){
 if(!input||input.policy!==HOUR_QUESTIONNAIRE_VERSION)throw new SajuError('questionnaire-policy','설문 정책을 명시해야 합니다.');
 return projectHourQuestionnaire(analyzeHourComparison({birth:input.birth,policy:HOUR_COMPARISON_VERSION}),{maxQuestions:input.maxQuestions});
}
