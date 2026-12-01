import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';
import {controlPremiseIds,reviewControlResistance} from './control-resistance-scenario.mjs';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const screens=['possibleState','invariantState','directContextState','residualContextState'];
const positive=s=>s==='supported'||s==='conflicting';

// A source-operation assumption is an edge-scoped hypothetical gate.
// Neither a structural screen nor an element predicate establishes operation.
// Source injury concerns are not a reversed control relation.
export function controlOperationPremiseIds(edges){
 if(!Array.isArray(edges)||Array.from(edges).some(e=>!e||!valid(e.from)||!valid(e.to)||e.from===e.to||e.edgeId!==e.from+'>'+e.to)||new Set(edges.map(e=>e.edgeId)).size!==edges.length)return null;
 return edges.map(e=>key(e.edgeId,'source-operation'));
}

export function reviewControlOperation({controlContext,sourceId,premises=[]}={}){
 const base={version:'control-operation-v1',decisionAuthority:false,actualControl:null,actualSourceInjury:null,actualTargetInjury:null,actualRelief:null,actualReverseOperation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=controlContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||controlContext.status!==expected||controlContext.decisionAuthority!==false||controlContext.actualControl!==null)return bad('context-scope');
 const edges=controlContext.actions,operationIds=controlOperationPremiseIds(edges);
 if(!operationIds)return bad('edge-inventory');
 const predicateIds=controlPremiseIds();
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:new Set([...predicateIds,...operationIds])});
 if(binding.status!=='bound')return bad(binding.reason);
 const resistance=reviewControlResistance({controlContext,sourceId,premises:binding.providedIds.filter(id=>predicateIds.includes(id)).map(binding.read)});
 if(resistance.status!==expected)return bad(resistance.reason??'resistance-review');
 const byEdge=new Map(resistance.actions.map(a=>[a.edgeId,a]));
 if(byEdge.size!==edges.length||edges.some(e=>!byEdge.has(e.edgeId)))return bad('resistance-coverage');
 const actions=[];
 for(const e of edges){
  if(e.targetResistanceState!=='unresolved'||e.targetWeaknessState!=='unresolved'||!e.modelScreens||Object.keys(e.modelScreens).length!==screens.length||screens.some(k=>!signedStates.includes(e.modelScreens[k])||!complete&&e.modelScreens[k]!=='unresolved'))return bad('model-scope');
  const r=byEdge.get(e.edgeId),operation=binding.read(key(e.edgeId,'source-operation'));
  const operationState=complete?operation.state:'unresolved';
  const combine=s=>complete?signedAll([operationState,s]):'unresolved';
  // Separate conditional propositions: the native model, the weak-target
  // textual condition, and the resistant-target textual condition.
  const directModelState=combine(e.modelScreens.directContextState);
  const residualModelState=combine(e.modelScreens.residualContextState);
  const weakTargetConditionState=combine(r.weaknessState);
  const adverseSourceConditionState=combine(r.resistanceState);
  const concurrentConditions=positive(weakTargetConditionState)&&positive(adverseSourceConditionState);
  actions.push({edgeId:e.edgeId,operation,operationState,modelScreens:{...e.modelScreens},
   directModelState,residualModelState,weakTargetConditionState,adverseSourceConditionState,concurrentConditions,
   sourceAdverseTextualCondition:r.sourceAdverseCondition,targetInjuryTextualCondition:r.targetInjuryCondition,
   reverseOperationState:'unresolved',actualControl:null,actualSourceInjury:null,actualTargetInjury:null,actualRelief:null,actualReverseOperation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:binding.providedIds,actions,resistance,
  limitations:['operation-explicit-assumption-only','model-screen-not-actual-injury','weak-target-clause-not-universal-necessity','resistance-not-reverse-operation','residual-model-not-actual-relief']};
}
