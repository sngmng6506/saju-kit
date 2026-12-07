import {SajuError} from '../../core/error.js';
import {prepareInterpretation,PREPARED_INTERPRETATION_VERSION} from './prepared-interpretation-v1.js';
import {routeExplanationQuestion,QUESTION_ROUTING_VERSION} from './question-routing-v1.js';
import {createExplanationContract,validateExplanationResponse,EXPLANATION_CONTRACT_VERSION} from './explanation-contract-v1.js';

export const EXPLANATION_SESSION_VERSION='explanation-session-v1-preview';
const bad=()=>new SajuError('explanation-session-input','해설 세션 입력을 확인해 주세요.');

// A caller-owned, single-chart, fixed-target session. No transcript, global
// registry, implicit follow-up context, or model calls. A new question
// invalidates the previous pending turn; only one contract is retained.
export function createExplanationSession(input){
 if(!input||input.policy!==EXPLANATION_SESSION_VERSION||!input.birth)throw bad();
 const language=input.language??'ko';
 if(!['ko','ja','en'].includes(language))throw bad();
 const prepared=prepareInterpretation({...input,policy:PREPARED_INTERPRETATION_VERSION});
 let disposed=false,pending=null,sequence=0;
 const live=()=>{if(disposed)throw new SajuError('explanation-session-disposed','종료된 해설 세션입니다.');};
 const start=topics=>{
  const packet=prepared.explain(topics);
  const contract=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet,language});
  // This is an in-memory capability, not a remote authentication token.
  // The caller must bind its model request to this turn object.
  const turn=Object.freeze({sequence:++sequence});
  pending={turn,contract};
  return {status:'ready',turn,contract:structuredClone(contract)};
 };
 const session={
  version:EXPLANATION_SESSION_VERSION,
  get disposed(){return disposed;},
  get hasTarget(){return prepared.hasTarget;},
  ask(question){
   live();pending=null;
   const route=routeExplanationQuestion({policy:QUESTION_ROUTING_VERSION,question,language,hasTarget:prepared.hasTarget});
   if(route.status!=='suggested')return {status:'needs-review',route,turn:null,contract:null};
   return {...start(route.topics),route};
  },
  // Explicit caller-confirmed topics, not a bypass for automatic routing.
  // For temporal topics the caller must verify that the fixed snapshot
  // actually matches the intended date before requesting a contract.
  select(topics){live();pending=null;return {...start(topics),route:null};},
  validate(turn,response){
   live();
   if(!pending||turn!==pending.turn)return {valid:false,issues:[{code:'stale-or-foreign-turn',index:null}],semanticValidation:false,requiresSemanticReview:true};
   return validateExplanationResponse(pending.contract,response);
  },
  finish(turn){
   live();
   if(!pending||turn!==pending.turn)return false;
   pending=null;return true;
  },
  dispose(){pending=null;prepared.dispose();disposed=true;}
 };
 Object.defineProperty(session,'toJSON',{value(){throw bad();}});
 return Object.freeze(session);
}
