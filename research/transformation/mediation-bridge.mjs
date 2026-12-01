import {signedStates} from './signed-logic.mjs';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const readinessStates=['partial','conflicting','adverse-source-condition','opposed-under-assumptions','supported-under-assumptions','unresolved'];
const positive=s=>s==='supported'||s==='conflicting';

// Diagnostic bridge, NOT an inference from readiness to operation.
// The unified caller runs the existing owners under one premise scope.
export function composeMediationBridge({generation,controls,sourceId,completeHour}={}){
 const base={version:'mediation-bridge-v1',decisionAuthority:false,actualRelief:null,actualOperation:null,allocation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const expected=completeHour?'diagnostic':'partial';
 if(typeof completeHour!=='boolean'||!valid(sourceId)||[generation,controls,controls?.relief].some(r=>r?.status!==expected||r.completeHour!==completeHour||r.sourceId!==sourceId||r.decisionAuthority!==false)||generation.actualSupply!==null||generation.actualReception!==null||generation.actualBenefit!==null||generation.allocation!==null||controls.actualControl!==null||controls.actualRelief!==null||controls.relief.actualRelief!==null)return bad('scope');
 const gs=index(generation.actions,'edgeId'),cs=index(controls.actions,'edgeId'),rs=index(controls.relief.actions,'edgeId');
 if(!gs||!cs||!rs||cs.size!==rs.size||[...cs.keys()].some(id=>!rs.has(id)))return bad('inventory');
 const actions=[],seen=new Set();
 for(const [id,r] of rs){
  if(r.decisionAuthority!==false||r.actualRelief!==null||r.coverageComplete!==false||!Array.isArray(r.alternatives))return bad('relief-scope');
  const routes=[];
  for(const a of r.alternatives){
   if(!a||!valid(a.pathId)||seen.has(a.pathId)||!['mediation','protection'].includes(a.kind)||!signedStates.includes(a.reliefState)||a.actualRelief!==null)return bad('route-inventory');
   seen.add(a.pathId);
   if(a.kind!=='mediation')continue;
   if(a.status!==expected||a.scenario?.policyId!=='tongguan'||a.scenario.actualEffectState!=='unresolved'||a.scenario.effective!==null||a.scenario.selectionAuthority!==false||!Array.isArray(a.requiredLegIds)||a.requiredLegIds.length!==2||new Set(a.requiredLegIds).size!==2||!Array.isArray(a.operation)||a.operation.length!==2)return bad('mediation-scope');
   const legs=[];
   for(const [i,legId] of a.requiredLegIds.entries()){
    const g=gs.get(legId),op=a.operation[i];
    if(!g||g.decisionAuthority!==false||g.actualSupply!==null||g.actualReception!==null||g.actualBenefit!==null||g.allocation!==null||!readinessStates.includes(g.readiness)||!signedStates.includes(g.resourceState)||!signedStates.includes(g.receptionState)||typeof g.sourcePreservationConcern!=='boolean'||!op||op.id!==JSON.stringify([legId,'leg-operation'])||op.sourceId!==sourceId||op.verified!==false||op.decisionAuthority!==false||!signedStates.includes(op.state))return bad('leg-binding');
    if(!completeHour&&(g.readiness!=='partial'||g.resourceState!=='unresolved'||g.receptionState!=='unresolved'||g.sourcePreservationConcern))return bad('partial-promotion');
    const concern=['conflicting','adverse-source-condition','opposed-under-assumptions'].includes(g.readiness);
    legs.push({edgeId:legId,operationPremiseId:op.id,operationState:completeHour?op.state:'unresolved',generationReadiness:g.readiness,resourceState:g.resourceState,receptionState:g.receptionState,sourcePreservationConcern:g.sourcePreservationConcern,modelOperationTension:completeHour&&(positive(op.state)&&concern||op.state==='opposed'&&g.readiness==='supported-under-assumptions')});
   }
   if(!completeHour&&a.reliefState!=='unresolved')return bad('partial-relief');
   const clean=completeHour&&a.reliefState==='supported'&&legs.every(l=>l.operationState==='supported'&&l.generationReadiness==='supported-under-assumptions'&&!l.sourcePreservationConcern);
   routes.push({pathId:a.pathId,legs,textualReliefState:a.reliefState,modelBackedConditionalReliefState:clean?'supported':'unresolved',modelOperationTension:legs.some(l=>l.modelOperationTension),sourcePreservationConcern:legs.some(l=>l.sourcePreservationConcern),actualRelief:null});
  }
  actions.push({edgeId:id,routes,modelBackedConditionalReliefState:routes.some(r=>r.modelBackedConditionalReliefState==='supported')?'supported':'unresolved',coverageComplete:false,actualRelief:null});
 }
 return {...base,status:expected,completeHour,sourceId,actions,coverageComplete:false,limitations:['generation-readiness-not-leg-operation','model-screen-not-universal-necessity','source-preservation-independent','textual-relief-not-actual-effect','open-coverage']};
}
