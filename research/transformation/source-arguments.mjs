import {reviewTransformationSourceConditions} from './source-conditions.mjs';
import {evaluateObservedTransformation} from './competition-argument.mjs';

// Each source clause concerns its own literal proposition, not actual transformation.
// Distinct sources are not votes and are never merged into a universal rule.
export function buildSourceArguments({saju,request}={}){
 const review=reviewTransformationSourceConditions({saju,request});
 const propositions=[],evidence=[];
 const candidateIdSet=new Set(review.context.candidates.map(c=>c.candidateId));
 const clauses=review.reviews.map(r=>{
  if(!candidateIdSet.has(r.candidateId))throw new Error('unknown source candidate');
  const id=JSON.stringify([r.candidateId,r.sourceId,'month-match']);
  return {id,candidateId:r.candidateId,sourceId:r.sourceId,sourceUrl:r.sourceUrl,
   proposition:'literal-month-clause-satisfied',
   status:r.predicates.monthMatch===true?'supported':r.predicates.monthMatch===false?'opposed':'unresolved',
   observation:{month:saju.pillars.month.branch,match:r.predicates.monthMatch},
   formationEffect:null,unresolved:[...r.unresolved]};
 });
 for(const c of review.context.candidates){
  const id=c.candidateId,observedId=id+'/candidate',formationId=id+'/formation';
  evidence.push({id:observedId,candidateId:id,source:'core-formation-observation',observation:c.formationRef});
  propositions.push({id:observedId,candidateId:id,kind:'candidate',dependencies:[],support:[observedId],opposition:[]},
   {id:formationId,candidateId:id,kind:'formation',dependencies:[observedId],support:[],opposition:[]});
 }
 const stems=['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null);
 const graph=evaluateObservedTransformation({stems,policy:'source-arguments-v1',propositions,evidence});
 const comparisons=review.context.candidates.map(c=>{
  const rows=clauses.filter(r=>r.candidateId===c.candidateId);
  const states=new Set(rows.map(r=>r.status));
  return {candidateId:c.candidateId,clauseIds:rows.map(r=>r.id),
   comparison:rows.length<2?'insufficient-source-coverage':states.has('supported')&&states.has('opposed')?'different-literal-conditions':states.size===1?'same-literal-result':'unresolved',
   formationStatus:'unresolved'};
 });
 return {version:'source-arguments-v1',context:review.context,clauses,comparisons,graph,decisionAuthority:false};
}
