// Additive preview; no new judgment authority.
import {createExplanationSession,EXPLANATION_SESSION_VERSION} from './explanation-session-v1.js';
import {buildExplanationCoverage} from './explanation-coverage-v1.js';
import {planExplanationRepair} from './explanation-repair-v1.js';
import {supplementUnifiedKnowledge} from './explanation-unified-knowledge-v1.js';
import {indexExplanationEvidence} from './explanation-evidence-index-v1.js';
import {buildQuestionPayload} from './explanation-question-payload-v1.js';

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
   const tiered=contract.packet.profile==='tiered-stem-reading';
   const payload=tiered?{contract,knowledge:null,editorialInstruction:'Use tiered reading references only; do not supplement with the legacy judgment inventory.'}:
    transport==='tuples'?buildQuestionPayload(contract).payload:{contract,knowledge:supplementUnifiedKnowledge(contract)};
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
  selectStemReading(options={}){pending=null;return prepare(session.selectStemReading(options));},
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
