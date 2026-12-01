import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';
import {evaluateInterpositionScenario,interpositionSourcePolicies} from '../../src/features/pattern/outcome-interposition-policy.js';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const sameIds=(a,b)=>Array.isArray(a)&&Array.from(a).every(valid)&&new Set(a).size===a.length&&a.length===b.length&&b.every(id=>a.includes(id));
const edge=(a,b)=>a+'>'+b;

// Native natal interposition only. Hypothetical transformed-target routes
// have different identities and cannot enter this scenario.
function bindReliefInventory({control,interpositionPolicy,shared}={}){
 const bad=reason=>({status:'invalid-evidence',reason});
 const complete=control?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||[control,interpositionPolicy].some(r=>r?.status!==expected||r.completeHour!==complete||r.selectionAuthority!==false||r.effective!==null)||interpositionPolicy.neutralizationConfirmed!==null||shared?.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return bad('scope');
 const controls=index(control.actions,'edgeId'),owners=index(interpositionPolicy.actions,'edgeId'),paths=index(interpositionPolicy.paths,'pathId'),actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId');
 if(!controls||!owners||!paths||!actors||!edges||!sameIds([...owners.keys()],[...controls.keys()]))return bad('inventory');
 const policies=new Map(interpositionSourcePolicies().map(p=>[p.id,p]));
 const routes=[],allowed=new Set(),seen=new Set();
 const permit=id=>allowed.add(id);
 for(const a of controls.values()){
  const owner=owners.get(a.edgeId),threat=edges.get(a.edgeId);
  if(!threat||threat.kind!=='control'||threat.from!==a.from||threat.to!==a.to||threat.effective!==null||a.edgeId!==edge(a.from,a.to)||a.selectionAuthority!==false||a.effective!==null||a.actualControlState!=='unresolved'||a.actualReliefState!=='unresolved'||owner.pressureId!==a.pressureId||owner.actualEffectState!=='unresolved'||owner.neutralizationConfirmed!==null)return bad('control-binding');
  const reports=index(a.routeReports,'pathId');
  if(!reports||!Array.isArray(a.unassessedCandidateIds)||!sameIds(owner.pathIds,[...reports.keys()])||!sameIds(a.observedCandidateIds,[...reports.keys(),...(a.unassessedCandidateIds??[])])||!sameIds(owner.sourceMatchedPathIds,owner.pathIds.filter(id=>paths.get(id)?.sourcePolicyId!=null)))return bad('route-coverage');
  for(const p of reports.values()){
   const r=paths.get(p.pathId),h=r?.helperId,s=r?.controllerId,t=r?.targetId;
   if(!r||seen.has(r.pathId)||r.controlEdgeId!==a.edgeId||r.pressureId!==a.pressureId||s!==a.from||t!==a.to||new Set([h,s,t]).size!==3||[h,s,t].some(id=>actors.get(id)?.layer!=='visible')||!['protection','mediation'].includes(r.kind)||r.sourceApplicability!=='unresolved'||r.actualEffectState!=='unresolved'||r.neutralizationConfirmed!==null||r.effective!==null||p.actualReliefState!=='unresolved'||!signedStates.includes(p.state)||!complete&&p.state!=='unresolved'||r.routeState!==(complete?'supported':'unresolved'))return bad('path-binding');
   const legs=r.kind==='protection'?[[h,s,'control']]:[[s,h,'generate'],[h,t,'generate']];
   const required=legs.map(([x,y])=>edge(x,y));
   const node=id=>id.slice('visible:'.length)+':stem';
   if([h,s,t].some(id=>!id.startsWith('visible:'))||r.pathId!==key(r.kind,node(h),node(s),node(t)))return bad('path-identity');
   if(!Array.isArray(r.legEdgeIds)||key(r.legEdgeIds)!==key([...required,a.edgeId])||legs.some(([x,y,k])=>{const e=edges.get(edge(x,y));return !e||e.from!==x||e.to!==y||e.kind!==k||e.effective!==null;}))return bad('leg-binding');
   const policy=policies.get(r.sourcePolicyId);
   if(r.kind==='mediation'?r.sourcePolicyId!=='tongguan':r.sourcePolicyId!==null&&(!policy||policy.kind!=='protection'))return bad('policy-binding');
   seen.add(r.pathId);
   const operationIds=required.map(id=>key(id,'leg-operation'));
   const contextId=key(r.pathId,'source-context'),obstructionId=key(r.pathId,'obstruction'),sufficiencyId=key(r.pathId,'sufficient-relief');
   if(policy){operationIds.forEach(permit);if(policy.scope!=='element-route')permit(contextId);permit(obstructionId);permit(sufficiencyId);}
   routes.push({edgeId:a.edgeId,pathId:r.pathId,kind:r.kind,policyId:r.sourcePolicyId,routeState:r.routeState,modelState:p.state,requiredLegIds:required,operationIds,contextId,obstructionId,sufficiencyId,elementRoute:policy?.scope==='element-route'});
  }
 }
 if(seen.size!==paths.size)return bad('path-coverage');
 return {status:expected,complete,controls,routes,allowed};
}
// Expose only IDs, not mutable validated inventory.
export function controlReliefPremiseIds(input){
 const inventory=bindReliefInventory(input);
 return inventory.status==='invalid-evidence'?null:[...inventory.allowed];
}
export function reviewControlRelief({control,interpositionPolicy,shared,sourceId,premises=[]}={}){
 const base={version:'control-relief-v1',decisionAuthority:false,actualControl:null,actualRelief:null,actualResidualInjury:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const inventory=bindReliefInventory({control,interpositionPolicy,shared});
 if(inventory.status==='invalid-evidence')return bad(inventory.reason);
 const {status:expected,complete,controls,routes,allowed}=inventory;
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(bound.status!=='bound')return bad(bound.reason);
 const actions=[];
 for(const a of controls.values()){
  const alternatives=[];
  for(const r of routes.filter(r=>r.edgeId===a.edgeId)){
   if(!r.policyId){alternatives.push({pathId:r.pathId,kind:r.kind,requiredLegIds:r.requiredLegIds,modelState:r.modelState,status:'out-of-source-scope',reliefState:'unresolved',actualRelief:null});continue;}
   const operation=r.operationIds.map(bound.read),context=r.elementRoute?null:bound.read(r.contextId),obstruction=bound.read(r.obstructionId),sufficiency=bound.read(r.sufficiencyId);
   const operationState=complete?signedAll(operation.map(p=>p.state)):'unresolved';
   const scenario=evaluateInterpositionScenario(r.policyId,{routeState:r.routeState,contextState:r.elementRoute?(complete?'supported':'unresolved'):context.state,operationState,obstructionState:obstruction.state,scope:complete?'complete':'partial'});
   if(scenario.status!==expected||scenario.actualEffectState!=='unresolved'||scenario.effective!==null||scenario.selectionAuthority!==false)return bad('source-evaluation');
   const reliefState=complete?signedAll([scenario.applicability,sufficiency.state]):'unresolved';
   alternatives.push({pathId:r.pathId,kind:r.kind,requiredLegIds:r.requiredLegIds,modelState:r.modelState,status:expected,operation,context,obstruction,sufficiency,operationState,scenario,reliefState,actualRelief:null});
  }
  const cleanRelief=alternatives.some(r=>r.reliefState==='supported');
  // Open coverage: failed known routes never prove absence of relief.
  actions.push({edgeId:a.edgeId,alternatives,unassessedCandidateIds:[...a.unassessedCandidateIds],coverageComplete:false,conditionalSufficientReliefState:complete&&cleanRelief?'supported':'unresolved',actualControl:null,actualRelief:null,actualResidualInjury:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:bound.providedIds,actions,coverageComplete:false,limitations:['visible-native-routes-only','route-not-operation','obstruction-absence-not-clearance','operation-not-sufficient-relief','no-negative-clearance-from-open-coverage','no-actual-effect']};
}
