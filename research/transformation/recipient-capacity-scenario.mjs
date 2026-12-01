import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';

// Conditional screening only: neither root count nor source release establishes capacity.
export function reviewRecipientCapacity({edge,sourceId,premises=[]}={}){
 const base={version:'recipient-capacity-scenario-v1',decisionAuthority:false,actualReception:null,actualCapacity:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason});
 if(!edge||typeof edge.from!=='string'||!edge.from.trim()||typeof edge.to!=='string'||!edge.to.trim()||edge.from===edge.to||edge.edgeId!==edge.from+'>'+edge.to||
 edge.selectionAuthority!==false||edge.effective!==null||edge.actualReceptionState!=='unresolved'||edge.recipientCapacityState!=='unresolved'||
 !signedStates.includes(edge.localContextState)||typeof edge.completeHour!=='boolean')return bad('generation-scope');
 const obligations=['recipient-context-compatible','adverse-excess-excluded'];
 const ids=obligations.map(k=>JSON.stringify([edge.edgeId,k]));
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:new Set(ids)});
 if(binding.status!=='bound')return bad(binding.reason);
 const conditions=ids.map(binding.read);
 const capacityState=edge.completeHour?signedAll(conditions.map(p=>p.state)):'unresolved';
 const receptionState=edge.completeHour?signedAll([edge.localContextState,capacityState]):'unresolved';
 return {...base,status:edge.completeHour?'diagnostic':'partial',edgeId:edge.edgeId,conditions,capacityState,receptionState,
 scope:'explicit-conditional-scenario-only',sourceContextState:edge.localContextState,verified:false};
}
