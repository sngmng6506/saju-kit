import {reviewSourceExceptionArguments} from './source-exception-arguments.mjs';

const pair=(a,b)=>JSON.stringify([a.id,b.id]);
export function compareSourceClauses(clauses){
 const comparisons=[];
 const months=clauses.filter(c=>c.kind==='literal-month');
 for(let i=0;i<months.length;i++)for(let j=i+1;j<months.length;j++){
  const a=months[i],b=months[j];
  const relation=[a,b].some(x=>x.predicateState==='unresolved')?'unresolved':a.predicateState===b.predicateState?'same-observed-match':'different-observed-match';
  comparisons.push({id:pair(a,b),clauseIds:[a.id,b.id],sourceIds:[a.sourceId,b.sourceId],relation,scope:'literal-month-comparison',override:null});
 }
 for(const e of clauses.filter(c=>c.kind==='exception-motif')){
  for(const a of clauses.filter(c=>c.kind==='literal-quality'||c.kind==='literal-month')){
   // A visible-fire motif concerns seasonal conditions, not every condition
   // in the literal conjunction. Rival control concerns competition only.
   const field=e.sourceId==='ren-heavenly-stems-wugui-visible-fire-v1'?(a.kind==='literal-month'?'monthMatch':'seasonMatch'):
    e.sourceId==='ren-huaxiang-controlled-competition-v1'&&a.kind==='literal-quality'?'solitaryPair':null;
   if(!field||!Object.hasOwn(a.observations,field))continue;
   const v=a.observations[field];
   const relation=e.predicateState!=='matched'||v===null?'unresolved':v===false?'exception-motif-with-general-condition-mismatch':'exception-motif-with-general-condition-match';
   comparisons.push({id:pair(a,e),clauseIds:[a.id,e.id],sourceIds:[a.sourceId,e.sourceId],field,relation,scope:'observed-motif-not-defeater',override:null});
  }
 }
 return comparisons;
}
export function reviewSourceConflicts(input={}){
 const base=reviewSourceExceptionArguments(input);
 if(!['diagnostic','partial'].includes(base.status))return {version:'source-conflict-review-v1',status:'invalid-evidence',reason:base.reason??'upstream',reviews:[],decisionAuthority:false};
 const reviews=base.base.base.reviews.map(c=>({candidateId:c.candidateId,comparisons:compareSourceClauses(c.clauses),actualConflict:null,priority:null,formationStatus:'unresolved',decisionAuthority:false}));
 return {version:'source-conflict-review-v1',status:base.status,base,reviews,limitations:['different-predicates-not-contradictory-verdicts','no-source-priority','no-exception-override','no-formation-authority'],decisionAuthority:false};
}
