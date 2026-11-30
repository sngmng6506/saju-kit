import {transformationObservation} from './request-observation.mjs';
import {reviewTransformationSourceConditions} from './source-conditions.mjs';
import {reviewLiteralQualityPolicy} from './literal-quality-policy.mjs';
import {reviewRenExceptions} from './ren-exception-policy.mjs';

const match=v=>v===true?'matched':v===false?'not-matched':'unresolved';
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
export function reviewSourceFormationContract({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const months=reviewTransformationSourceConditions({saju,request:observation});
 const literal=reviewLiteralQualityPolicy({saju});
 const exceptions=reviewRenExceptions({saju});
 const empty=reason=>({version:'source-formation-contract-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 const candidates=months.context.candidates;
 const ids=new Set(candidates.map(c=>c.candidateId));
 if(ids.size!==candidates.length)return empty('candidate-identity');
 const clauses=[];
 const add=(candidateId,sourceId,sourceUrl,kind,predicateState,observations,open)=>{
  if(!ids.has(candidateId)||!nonempty(sourceId)||!nonempty(sourceUrl)||!['matched','not-matched','unresolved'].includes(predicateState))throw Error('clause-binding');
  clauses.push({id:JSON.stringify([candidateId,sourceId,kind]),candidateId,sourceId,sourceUrl,kind,predicateState,observations,
   necessity:'not-established',sufficiency:'not-established',formationStatus:'unresolved',open,decisionAuthority:false});
 };
 try{
  for(const r of months.reviews)add(r.candidateId,r.sourceId,r.sourceUrl,'literal-month',match(r.predicates.monthMatch),r.predicates,r.unresolved);
  for(const r of literal.reviews)add(r.candidateId,literal.sourceId,literal.sourceUrl,'literal-quality',r.literalStatus,r.predicates,literal.limitations);
  for(const r of exceptions.reviews)add(r.candidateId,r.sourceId,r.sourceUrl,'exception-motif',match(r.matched),{visibleFire:r.visibleFire??null,rivals:r.rivals??null},r.limitations);
 }catch(e){return empty(e.message);}
 if(new Set(clauses.map(c=>c.id)).size!==clauses.length)return empty('duplicate-clause');
 const reviews=candidates.map(c=>({candidateId:c.candidateId,target:c.target,clauses:clauses.filter(x=>x.candidateId===c.candidateId),
  outstanding:['source-specific-rule-completeness','effective-month-command','effective-original-retention','effective-target-support','effective-control','competition-resolution','exception-applicability'],
  formationStatus:'unresolved',necessityEstablished:false,sufficiencyEstablished:false,decisionAuthority:false}));
 return {version:'source-formation-contract-v1',status:observation.stemForce().completeHour?'diagnostic':'partial',reviews,
  limitations:['existing-source-readings-not-newly-verified','literal-match-not-formation-proof','literal-mismatch-not-universal-refutation','exception-motif-not-exception-verdict','no-cross-source-voting','no-counterfactual-formation-evidence'],decisionAuthority:false};
}
