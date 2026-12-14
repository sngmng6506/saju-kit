// Application-side research interface; no model calls or remote authentication.
import {createExplanationSession,EXPLANATION_SESSION_VERSION,buildExplanationCoverage,planExplanationRepair} from 'saju-kit/service';
import {supplementUnifiedKnowledge} from './v28-unified-knowledge-adapter.mjs';
import {indexExplanationEvidence} from './v28-evidence-index.mjs';
import {buildQuestionPayload} from './v28-question-payload.mjs';

export const INTEGRATED_EXPLANATION_VERSION='integrated-explanation-v1-preview';
export function createIntegratedExplanation(input){
 if(input?.policy!==INTEGRATED_EXPLANATION_VERSION)throw new TypeError('Integrated explanation policy required');
 const transport=input.transport??'objects';
 if(!['objects','tuples'].includes(transport))throw new TypeError('Invalid editorial transport');
 const session=createExplanationSession({...input,policy:EXPLANATION_SESSION_VERSION});
 let pending=null;
 const prepare=start=>{
  if(start.status!=='ready')return {status:start.status,route:start.route,turn:null,payload:null};
  const {turn,contract}=start;
  try{
   const payload=transport==='tuples'?buildQuestionPayload(contract).payload:{contract,knowledge:supplementUnifiedKnowledge(contract)};
   const result=structuredClone({payload,coverage:buildExplanationCoverage(contract),evidenceIndex:indexExplanationEvidence(contract)});
   pending={turn,contract,attempt:0};
   return {status:'ready',turn,route:start.route,...result};
  }catch(error){session.finish(turn);throw error;}
 };
 const api={
  version:INTEGRATED_EXPLANATION_VERSION,
  get disposed(){return session.disposed;},
  ask(question){pending=null;return prepare(session.ask(question));},
  // Caller must confirm scope and fixed target; never auto-resolve dates.
  select(topics){pending=null;return prepare(session.select(topics));},
  review(turn,response){
   if(session.disposed||!pending||pending.turn!==turn)return {status:'superseded',semanticValidation:false};
   const plan=planExplanationRepair(pending.contract,response,{attempt:pending.attempt});
   if(plan.status==='repair-requested')pending.attempt++;
   else{session.finish(turn);pending=null;}
   return plan;
  },
  finish(turn){if(session.disposed||pending?.turn!==turn)return false;pending=null;return session.finish(turn);},
  dispose(){pending=null;session.dispose();}
 };
 Object.defineProperty(api,'toJSON',{value(){throw new TypeError('Session is not serializable');}});
 return Object.freeze(api);
}
