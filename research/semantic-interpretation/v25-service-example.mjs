// Application-side example only; not a published package entry.
// A trusted caller owns the session, model transport, consent and semantic review.
import {buildExplanationCoverage,planExplanationRepair} from 'saju-kit/service';

export async function explainQuestion(session,question,generate){
 if(typeof generate!=='function')throw new TypeError('generate must be a function');
 const start=session.ask(question);
 if(start.status!=='ready')return {status:'needs-review',route:start.route,calls:0};
 const {turn,contract}=start;
 const coverage=buildExplanationCoverage(contract);
 let calls=0,repair=null;
 try{
  for(let attempt=0;attempt<=1;attempt++){
   // Detached copy: the transport must not mutate the trusted contract.
   const input=structuredClone({question,contract,coverage,repair});
   calls++;
   const response=await generate(input);
   // V23 detects superseded turns even when the model response is malformed.
   const active=session.validate(turn,response);
   if(active.issues.some(i=>i.code==='stale-or-foreign-turn'))return {status:'superseded',calls};
   const plan=planExplanationRepair(contract,response,{attempt});
   if(plan.status==='ready-for-semantic-review')return {status:plan.status,response:structuredClone(response),calls,requiresSemanticReview:true};
   if(plan.status==='incomplete')return {status:'incomplete',calls,missingRequired:plan.review.missingRequired,issues:plan.review.structural.issues};
   repair=plan.request;
  }
 }finally{
  if(!session.disposed)session.finish(turn);
 }
}
