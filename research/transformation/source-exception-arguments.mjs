import {reviewSourceSufficiency} from './source-sufficiency.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

const policies=Object.freeze({
 'ren-heavenly-stems-wugui-visible-fire-v1':{target:'fire',kind:'visible-fire-motif',open:['effective-fire-support','competition-resolution','source-exception-applicability']},
 'ren-huaxiang-controlled-competition-v1':{target:'earth',kind:'rival-control-motif',open:['effective-rival-control','remaining-competition-resolution','source-exception-applicability']}
});
export function reviewSourceExceptionArguments(input={}){
 const base=reviewSourceSufficiency(input);
 const empty=reason=>({version:'source-exception-arguments-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(!['diagnostic','partial'].includes(base.status))return empty(base.reason??'upstream');
 const reviews=[];
 for(const c of base.base.reviews){
  const exceptions=[];
  for(const clause of c.clauses.filter(x=>x.kind==='exception-motif')){
   const policy=policies[clause.sourceId];
   if(!policy||policy.target!==c.target||!['matched','not-matched','unresolved'].includes(clause.predicateState))return empty('exception-scope');
   const id=k=>JSON.stringify([c.candidateId,clause.sourceId,k]);
   const motif=id(policy.kind),applicability=id('conditional-exception-applicability');
   const propositions=[{id:motif,subject:c.candidateId,kind:policy.kind,level:'observation'},
    ...policy.open.map(k=>({id:id(k),subject:c.candidateId,kind:k,level:'observation'})),
    {id:applicability,subject:c.candidateId,kind:'exception-applicability-hypothesis',level:'structural-hypothesis'}];
   const evidence=clause.predicateState==='unresolved'?[]:[{id:id('motif-observation'),propositionId:motif,sign:clause.predicateState==='matched'?'for':'against',applicability:'observed',refs:[{owner:clause.sourceId,id:clause.id,field:'predicateState'}]}];
   const rules=[{id:id('conditional-gate'),policyId:'research-exception-gate-v1',conclusion:{propositionId:applicability,sign:'for'},premises:[motif,...policy.open.map(id)].map(propositionId=>({propositionId,sign:'for'})),refs:[{owner:'research-exception-gate-v1',id:clause.id,field:'unverified-applicability-obligations'}],applicability:'complete-only'}];
   const proof=evaluateArguments({scope:base.status==='diagnostic'?'complete':'partial',propositions,evidence,rules});
   if(proof.status!==base.status)return empty('argument-evaluation');
   const get=k=>proof.judgments.find(j=>j.id===k).state;
   exceptions.push({sourceId:clause.sourceId,clauseId:clause.id,motifState:get(motif),applicabilityState:get(applicability),
    open:policy.open.map(k=>({id:id(k),kind:k,state:get(id(k))})),propositions,evidence,rules,proof,
    actualException:null,overridesOriginalRule:false,formationStatus:'unresolved',decisionAuthority:false});
  }
  reviews.push({candidateId:c.candidateId,exceptions,formationStatus:'unresolved',decisionAuthority:false});
 }
 return {version:'source-exception-arguments-v1',status:base.status,base,reviews,limitations:['existing-source-motifs-not-newly-verified','research-gates-not-classical-sufficiency-rules','no-cross-source-override','no-actual-formation-authority'],decisionAuthority:false};
}
