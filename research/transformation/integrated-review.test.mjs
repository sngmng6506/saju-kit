import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';
const slots=['year','month','day','hour'];
const chart=(stems,partial=false)=>({pillars:Object.fromEntries(slots.map((k,i)=>{
 const stem=stems[i],branch=BRANCHES[STEMS.indexOf(stem)%2];
 return [k,partial&&k==='hour'?null:{stem,branch,text:stem+branch}];
}))});
const owners=['sources','rootAccess','natalActions','natalEvidence','hypotheticalRelations','hypotheticalResiduals','sourceBindings','compoundObligations','formationScenarios','maintenanceScenarios','qualityScenarios','branchEnvironment','environmentalRootAccess','retentionEvidence'];
for(const [name,stems] of [['earth',['기','병','갑','경']],['metal',['경','무','을','정']],['water',['신','갑','병','임']],['wood',['임','경','정','기']],['fire',['계','병','무','을']],['competition',['갑','기','갑','경']],['no-pair',['갑','병','무','경']]])for(const partial of [false,true]){
 test(name+' partial='+partial,()=>{
  const saju=chart(stems,partial),before=structuredClone(saju);
  const r=reviewIntegratedTransformation({saju});
  assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
  assert.deepEqual(r.issues,[]);
  const sharing=r.stages.natalActions.supplyPathSharing;
  assert.equal(sharing.status,r.status);
  const natal=r.stages.natalActions,joint=natal.generationJointBaseline;
  const resource=natal.generationResourceBaseline,combined=natal.generationIntegratedBaseline;
  const control=natal.controlContext,resistance=natal.controlResistanceBaseline,operation=natal.controlOperationBaseline;
  const relief=natal.controlReliefBaseline;
  const unified=natal.unifiedActionBaseline,bridge=natal.mediationBridgeBaseline;
  assert.equal(unified.status,r.status);
  assert.deepEqual(unified.providedPremiseIds,[]);
  const dependencies=unified.dependencies;
  assert.equal(dependencies.status,r.status);
  assert.equal(dependencies.coverageComplete,false);
  assert.equal(dependencies.jointSufficiencyState,'unresolved');
  assert.equal(dependencies.actualRelief,null);
  assert.equal(dependencies.allocation,null);
  assert.deepEqual(dependencies.routes.map(q=>q.pathId).sort(),relief.actions.flatMap(a=>a.alternatives.map(q=>q.pathId)).sort());
  for(const pair of dependencies.pairs){
   assert.equal(pair.jointSufficiencyState,'unresolved');
   assert.equal(pair.independenceState,'unresolved');
   assert.equal(pair.contentionState,'unresolved');
  }
  assert.equal(bridge.status,r.status);
  assert.deepEqual(bridge.actions.map(a=>a.edgeId),control.actions.map(a=>a.edgeId));
  assert.equal(bridge.coverageComplete,false);
  for(const a of bridge.actions){
   assert.equal(a.modelBackedConditionalReliefState,'unresolved');
   assert.equal(a.actualRelief,null);
   for(const q of a.routes){
    assert.equal(q.modelBackedConditionalReliefState,'unresolved');
    assert.ok(q.legs.every(l=>l.operationState==='unresolved'));
   }
  }
  const integratedControl=natal.controlIntegratedBaseline;
  assert.equal(integratedControl.status,r.status);
  assert.deepEqual(integratedControl.providedPremiseIds,[]);
  assert.deepEqual(integratedControl.actions.map(a=>a.edgeId),control.actions.map(a=>a.edgeId));
  for(const a of integratedControl.actions){
   assert.equal(a.operationState,'unresolved');
   assert.equal(a.conditionalSufficientReliefState,'unresolved');
   assert.equal(a.actualControl,null);
   assert.equal(a.actualResidualInjury,null);
   assert.equal(a.actualReverseOperation,null);
   assert.equal(a.coverageComplete,false);
  }
  assert.equal(relief.status,r.status);
  assert.deepEqual(relief.providedPremiseIds,[]);
  assert.equal(relief.coverageComplete,false);
  assert.deepEqual(relief.actions.map(a=>a.edgeId),control.actions.map(a=>a.edgeId));
  for(const a of relief.actions){
   assert.equal(a.conditionalSufficientReliefState,'unresolved');
   assert.equal(a.coverageComplete,false);
   assert.equal(a.actualRelief,null);
   assert.equal(a.actualResidualInjury,null);
  }
  assert.equal(operation.status,r.status);
  assert.deepEqual(operation.providedPremiseIds,[]);
  assert.deepEqual(operation.actions.map(a=>a.edgeId),control.actions.map(a=>a.edgeId));
  for(const a of operation.actions){
   assert.equal(a.operationState,'unresolved');
   assert.equal(a.reverseOperationState,'unresolved');
   assert.equal(a.actualControl,null);
   assert.equal(a.actualTargetInjury,null);
   assert.equal(a.actualSourceInjury,null);
   assert.equal(a.actualReverseOperation,null);
   assert.equal(a.actualRelief,null);
   assert.equal(a.concurrentConditions,false);
  }
  assert.equal(control.status,r.status);
  assert.equal(resistance.status,r.status);
  assert.deepEqual(control.actions.map(a=>a.edgeId),natal.proofOwners.control.actions.map(a=>a.edgeId));
  assert.deepEqual(resistance.actions.map(a=>a.edgeId),control.actions.map(a=>a.edgeId));
  assert.deepEqual(resistance.providedPremiseIds,[]);
  const observations=new Map();
  for(const [rows,targetField] of [[natal.recipientContext.actions,'elementObservation'],[control.actions,'targetElementObservation']]){
   for(const a of rows)for(const o of [a.sourceElementObservation,a[targetField]]){
    if(observations.has(o.ref))assert.equal(observations.get(o.ref),o);
    else observations.set(o.ref,o);
    assert.ok(Object.isFrozen(o.axes));
   }
  }
  for(const a of resistance.actions){
   assert.equal(a.resistanceState,'unresolved');
   assert.equal(a.weaknessState,'unresolved');
   assert.equal(a.actualControl,null);
   assert.equal(a.actualTargetInjury,null);
   assert.equal(a.actualSourceInjury,null);
   assert.equal(a.actualReverseOperation,null);
  }
  assert.equal(combined.status,r.status);
  assert.equal(combined.pathStatus,resource.pathStatus);
  assert.deepEqual(combined.providedPremiseIds,[]);
  assert.deepEqual(combined.actions.map(a=>a.edgeId),natal.recipientContext.actions.map(a=>a.edgeId));
  for(const a of combined.actions){
   assert.equal(a.resourceState,'unresolved');
   assert.notEqual(a.readiness,'supported-under-assumptions');
   assert.equal(a.actualSupply,null);
   assert.equal(a.actualReception,null);
   assert.equal(a.actualBenefit,null);
   assert.equal(a.allocation,null);
  }
  assert.equal(resource.status,r.status);
  assert.equal(resource.pathStatus,sharing.pathStatus);
  assert.equal(resource.pathCoverageComplete,sharing.pathCoverageComplete);
  assert.deepEqual(resource.providedPremiseIds,[]);
  assert.deepEqual(resource.actions.map(a=>a.edgeId),natal.recipientContext.actions.map(a=>a.edgeId));
  for(const a of resource.actions){
   assert.equal(a.sourceAccess.state,'unresolved');
   assert.equal(a.recipientAccess.state,'unresolved');
   assert.equal(a.throughEdgeAccess.state,'unresolved');
   assert.equal(a.actualSupply,null);
   assert.equal(a.actualReception,null);
   assert.equal(a.allocation,null);
  }
  for(const row of natal.reviews)for(const b of row.bindings.filter(b=>b.status==='bound')){
   assert.deepEqual(b.generationResourceRef,b.kind==='generate'?{owner:resource.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.generationScenarioRef,b.kind==='generate'?{owner:joint.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.generationIntegratedRef,b.kind==='generate'?{owner:combined.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.controlResistanceRef,b.kind==='control'?{owner:resistance.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.controlOperationRef,b.kind==='control'?{owner:operation.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.controlReliefRef,b.kind==='control'?{owner:relief.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.controlIntegratedRef,b.kind==='control'?{owner:integratedControl.version,edgeId:b.edgeId}:null);
   assert.deepEqual(b.mediationBridgeRef,b.kind==='control'?{owner:bridge.version,edgeId:b.edgeId}:null);
   assert.equal(b.controlContext,b.kind==='control'?control.actions.find(a=>a.edgeId===b.edgeId):null);
  }
  assert.equal(joint.status,r.status);
  assert.deepEqual(joint.providedPremiseIds,[]);
  assert.deepEqual(joint.actions.map(a=>a.edgeId),natal.recipientContext.actions.map(a=>a.edgeId));
  for(const a of joint.actions){
   assert.ok(['partial','opposed','unresolved','conflicting'].includes(a.readiness));
   assert.equal(a.clearanceConflict,false);
   assert.equal(a.actualSupply,null);
   assert.equal(a.actualReception,null);
   assert.equal(a.actualBenefit,null);
  }
  assert.equal(joint.decisionAuthority,false);
  assert.equal(sharing.allocation,null);
  assert.equal(sharing.actualSupply,null);
  assert.equal(sharing.decisionAuthority,false);
  if(partial){assert.equal(sharing.pathStatus,'partial');assert.equal(sharing.pathCoverageComplete,false);}
  else assert.ok(['diagnostic','unavailable'].includes(sharing.pathStatus));
  const ledger=r.stages.compoundObligations;
  assert.equal(ledger.status,r.status);
  assert.equal(ledger.coverageComplete,false);
  assert.equal(ledger.actualTransformation,null);
  for(const row of ledger.reviews){
   const n=natal.reviews.find(x=>x.candidateId===row.candidateId);
   assert.deepEqual(row.actionRefs.map(a=>a.edgeId).sort(),n.bindings.map(a=>a.edgeId).sort());
   assert.equal(row.counterfactual.evidenceForFormation,false);
   assert.equal(row.actualTransformation,null);
   assert.ok(row.obligations.every(o=>o.state==='unresolved'&&o.decisionAuthority===false));
  }
  const formation=r.stages.formationScenarios;
  assert.equal(formation.status,r.status);
  assert.deepEqual(formation.providedPremiseIds,[]);
  for(const c of formation.reviews){
   assert.equal(c.actualTransformation,null);
   assert.equal(c.formationStatus,'unresolved');
   assert.equal(c.nonTransformationState,'unresolved');
   if(c.reading)assert.notEqual(c.reading.conditionalArgumentState,'supported');
   assert.ok(c.exceptions.every(e=>e.conditionalApplicabilityState!=='supported'&&e.overridesOriginalRule===false));
  }
  const maintenance=r.stages.maintenanceScenarios;
  assert.equal(maintenance.status,r.status);
  assert.deepEqual(maintenance.providedPremiseIds,[]);
  assert.equal(maintenance.evidenceForFormation,false);
  for(const c of maintenance.reviews){
   assert.equal(c.actualTransformation,null);
   assert.equal(c.actualMaintenance,null);
   assert.equal(c.assumptionState,'unresolved');
   assert.equal(c.conditionalMaintenanceState,'unresolved');
   assert.equal(c.coverageComplete,false);
   assert.ok(c.threatReviews.every(t=>t.individualClearanceState==='unresolved'));
  }
  const quality=r.stages.qualityScenarios;
  assert.equal(quality.status,r.status);
  assert.deepEqual(quality.providedPremiseIds,[]);
  assert.equal(quality.classification,null);
  for(const c of quality.reviews){
   assert.deepEqual(c.supportedAxes,[]);
   assert.equal(c.quality.classification,null);
   assert.equal(c.actualTransformation,null);
   assert.equal(c.formationStatus,'unresolved');
   assert.equal(c.maintenanceStatus,'unresolved');
  }
  const environment=r.stages.branchEnvironment;
  assert.equal(environment.status,r.status);
  assert.equal(environment.actualClimate,null);
  assert.equal(environment.actualRetention,null);
  assert.equal(environment.coverageComplete,false);
  assert.equal(environment.branches.length,r.completeHour?4:3);
  assert.ok(environment.reviews.every(c=>c.actualTransformation===null&&c.decisionAuthority===false));
  const environmentalAccess=r.stages.environmentalRootAccess;
  assert.equal(environmentalAccess.status,r.status);
  assert.deepEqual(environmentalAccess.providedPremiseIds,[]);
  assert.equal(environmentalAccess.actualRetention,null);
  assert.equal(environmentalAccess.actualSupply,null);
  assert.equal(environmentalAccess.allocation,null);
  for(const c of environmentalAccess.reviews){
   assert.equal(c.actualTransformation,null);
   assert.ok(c.participants.every(p=>p.conditionalAccessState==='unresolved'&&p.actualRetention===null));
  }
  const retentionEvidence=r.stages.retentionEvidence;
  assert.equal(retentionEvidence.status,r.status);
  assert.equal(retentionEvidence.actualRetention,null);
  assert.ok(retentionEvidence.reviews.every(c=>c.actualTransformation===null&&c.automaticallyBoundPremiseIds.length===0&&c.participants.every(p=>p.actualRetention===null)));
  assert.deepEqual(Object.keys(r.stages),owners);
  assert.deepEqual(r.reviews.map(x=>x.candidateId),r.competition.candidates.map(x=>x.id));
  if(name==='no-pair')assert.equal(r.reviews.length,0);
  else assert.ok(r.reviews.length>0);
  for(const row of r.reviews){
   assert.equal(row.actualTransformation,null);
   assert.equal(row.quality.classification,null);
   assert.equal(row.formationStatus,'unresolved');
   assert.equal(row.maintenanceStatus,'unresolved');
   assert.equal(row.decisionAuthority,false);
   assert.deepEqual(Object.keys(row.stageRefs),owners);
  }
  assert.equal(r.decisionAuthority,false);
  assert.deepEqual(saju,before);
 });
}
