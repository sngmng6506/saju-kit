import {SajuError} from '../../core/error.js';
import {reviewExplanationCoverage} from './explanation-coverage-v1.js';

export const EXPLANATION_REPAIR_VERSION='explanation-repair-v1-preview';

// Caller supplies the original trusted same-turn contract and actual attempt.
// This function neither calls a model nor owns the caller's retry budget.
export function planExplanationRepair(contract,response,{attempt=0}={}){
 if(!Number.isInteger(attempt)||attempt<0||attempt>1)throw new SajuError('explanation-repair-attempt','해설 시도 횟수는 0 또는 1이어야 합니다.');
 const review=reviewExplanationCoverage(contract,response);
 const base={version:EXPLANATION_REPAIR_VERSION,attempt,maxRepairs:1,review,semanticValidation:false,requiresSemanticReview:true};
 if(review.requiredGroupsReferenced)return {...base,status:'ready-for-semantic-review',request:null};
 if(attempt===1)return {...base,status:'incomplete',request:null};
 const groups=review.groups.filter(g=>review.missingRequired.includes(g.id)).map(g=>({id:g.id,evidenceIds:[...g.evidenceIds]}));
 const mode=review.structural.valid?'complete-missing-groups':'regenerate';
 const instructions=[
  'Generate a complete replacement response using the original trusted contract and original user question.',
  'Do not add new chart judgments, infer unavailable evidence, or turn candidates into confirmed outcomes.',
  'Explain the missing required groups in the matching claim category. Preserve relevant competing purposes, counterevidence, conditions and uncertainty.',
  'Do not merely attach reference IDs. Keep all still-relevant supported content; obey the original response shape and language.',
  'Return the complete replacement, not a patch. Do not reuse evidence from another turn.'
 ];
 // Do not copy untrusted response text or raw questions into retry guidance.
 return {...base,status:'repair-requested',request:{mode,nextAttempt:1,missingGroups:groups,structuralIssues:review.structural.issues.map(({code,index})=>({code,index})),instructions}};
}
