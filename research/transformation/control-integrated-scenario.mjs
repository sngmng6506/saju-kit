import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {controlPremiseIds} from './control-resistance-scenario.mjs';
import {controlOperationPremiseIds,reviewControlOperation} from './control-operation-scenario.mjs';
import {controlReliefPremiseIds,reviewControlRelief} from './control-relief-scenario.mjs';

const key=(...xs)=>JSON.stringify(xs);
const screens=['possibleState','invariantState','directContextState','residualContextState'];
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=xs=>Array.isArray(xs)&&Array.from(xs).every(a=>a&&valid(a.edgeId))&&new Set(xs.map(a=>a.edgeId)).size===xs.length?new Map(xs.map(a=>[a.edgeId,a])):null;

// In this entry point only, a control leg and the same directed control's
// source-operation are the SAME explicit hypothetical operation premise.
// Generation leg operation remains distinct from a supply-path assumption.
function bindControlInventory({controlContext,control,interpositionPolicy,shared}={}){
 const bad=reason=>({status:'invalid-evidence',reason});
 const complete=controlContext?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||controlContext.status!==expected||controlContext.decisionAuthority!==false||controlContext.actualControl!==null||control?.completeHour!==complete)return bad('scope');
 const projected=index(controlContext.actions),native=index(control.actions);
 const actorRows=shared?.occurrences;
 if(!Array.isArray(actorRows)||Array.from(actorRows).some(a=>!a||!valid(a.occurrenceId))||new Set(actorRows.map(a=>a.occurrenceId)).size!==actorRows.length)return bad('actor-inventory');
 const actors=new Map(actorRows.map(a=>[a.occurrenceId,a]));
 if(!projected||!native||projected.size!==native.size)return bad('control-coverage');
 for(const [id,e] of projected){
  const n=native.get(id);
  if(!n||n.from!==e.from||n.to!==e.to||actors.get(e.from)?.element!==e.sourceElement||actors.get(e.to)?.element!==e.targetElement||screens.some(k=>n[k]!==e.modelScreens?.[k]))return bad('control-replay');
 }
 const operationIds=controlOperationPremiseIds(controlContext.actions),reliefIds=controlReliefPremiseIds({control,interpositionPolicy,shared});
 if(!operationIds||!reliefIds)return bad('premise-inventory');
 const directIds=new Set([...controlPremiseIds(),...operationIds]);
 const aliases=new Map();
 for(const id of projected.keys()){
  const leg=key(id,'leg-operation');
  if(reliefIds.includes(leg))aliases.set(leg,key(id,'source-operation'));
 }
 const canonicalReliefIds=reliefIds.map(id=>aliases.get(id)??id);
 if(new Set(canonicalReliefIds).size!==canonicalReliefIds.length||canonicalReliefIds.some(id=>directIds.has(id)&&![...aliases.values()].includes(id)))return bad('premise-collision');
 return {status:expected,complete,projected,native,directIds,aliases,reliefIds,allowedIds:new Set([...directIds,...canonicalReliefIds])};
}
export function integratedControlPremiseIds(input){
 const inventory=bindControlInventory(input);
 return inventory.status==='invalid-evidence'?null:[...inventory.allowedIds];
}
export function reviewIntegratedControlScenario({controlContext,control,interpositionPolicy,shared,sourceId,premises=[]}={}){
 const base={version:'control-integrated-scenario-v1',decisionAuthority:false,actualControl:null,actualSourceInjury:null,actualTargetInjury:null,actualRelief:null,actualResidualInjury:null,actualReverseOperation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const inventory=bindControlInventory({controlContext,control,interpositionPolicy,shared});
 if(inventory.status==='invalid-evidence')return bad(inventory.reason);
 const {status:expected,complete,projected,native,directIds,aliases,reliefIds,allowedIds}=inventory;
 const binding=bindConditionalPremises({sourceId,premises,allowedIds});
 if(binding.status!=='bound')return bad(binding.reason);
 const provided=new Set(binding.providedIds);
 const operation=reviewControlOperation({controlContext,sourceId,premises:binding.providedIds.filter(id=>directIds.has(id)).map(binding.read)});
 if(operation.status!==expected)return bad(operation.reason??'operation-owner');
 // Adapt the same canonical premise to the standalone relief owner's legacy
 // ID. There is no second caller-supplied premise for the aliased leg.
 const reliefPremises=reliefIds.flatMap(id=>{
  const canonical=aliases.get(id)??id;
  return provided.has(canonical)?[{...binding.read(canonical),id}]:[];
 });
 const relief=reviewControlRelief({control,interpositionPolicy,shared,sourceId,premises:reliefPremises});
 if(relief.status!==expected)return bad(relief.reason??'relief-owner');
 const os=index(operation.actions),rs=index(relief.actions);
 if(!os||!rs||os.size!==native.size||rs.size!==native.size||[...native.keys()].some(id=>!os.has(id)||!rs.has(id)))return bad('result-coverage');
 const actions=[];
 for(const id of projected.keys()){
  const o=os.get(id),r=rs.get(id);
  const conditions=r.alternatives.flatMap(a=>(a.operation??[]).map(p=>({pathId:a.pathId,legacyId:p.id,canonicalId:aliases.get(p.id)??p.id,state:p.state})));
  if(conditions.some(p=>binding.read(p.canonicalId).state!==p.state))return bad('premise-replay');
  const sufficient=r.conditionalSufficientReliefState;
  actions.push({edgeId:id,operationState:o.operationState,directModelState:o.directModelState,residualModelState:o.residualModelState,weakTargetConditionState:o.weakTargetConditionState,adverseSourceConditionState:o.adverseSourceConditionState,concurrentConditions:o.concurrentConditions,
   conditionalSufficientReliefState:sufficient,modelReliefTension:(o.residualModelState==='supported'||o.residualModelState==='conflicting')&&sufficient==='supported',
   reliefConditionRefs:conditions,coverageComplete:false,reverseOperationState:'unresolved',actualControl:null,actualSourceInjury:null,actualTargetInjury:null,actualRelief:null,actualResidualInjury:null,actualReverseOperation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:binding.providedIds,sharedOperationAliases:[...aliases].map(([legacyId,canonicalId])=>({legacyId,canonicalId})),actions,operation,relief,coverageComplete:false,
  limitations:['shared-control-operation-assumption-only','generation-leg-not-resource-flow','residual-model-and-relief-not-logical-complements','open-relief-coverage','no-actual-effect']};
}
