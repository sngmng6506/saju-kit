import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewMaintenanceScenarios as review} from './maintenance-scenarios.mjs';
import {hypotheticalResidualPremiseIds} from './hypothetical-residual-policy.mjs';
const key=(...xs)=>JSON.stringify(xs);
const chart=(partial=false)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&i===3?null:{stem:['계','병','무','임'][i],branch:['해','오','자','진'][i],text:['계해','병오','무자','임진'][i]}]))});
const fixture=(partial=false)=>{
 const r=reviewIntegratedTransformation({saju:chart(partial)});
 assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 return {competition:r.competition,stages:r.stages,sourceId:'test',premises:[]};
};
const row=r=>r.reviews.find(c=>c.candidateId==='year:day');
const context=f=>row(f.stages.hypotheticalResiduals.context);
const threats=f=>row(f.stages.hypotheticalResiduals.context.base).threats;
const assumption=key('assume-transformation','year:day');
const gates=['target-sustained','participant-disposition-compatible','joint-relief-compatible','unmodeled-threats-cleared'];
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const clear=(f)=>{assert.ok(threats(f).length>0);threats(f).forEach(t=>add(f,key(assumption,'injury',t.id),'opposed'));};
const gate=(f)=>{add(f,assumption);gates.forEach(k=>add(f,key(assumption,k)));};
test('unasserted baseline remains unresolved',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.equal(row(r).conditionalMaintenanceState,'unresolved');assert.equal(r.actualTransformation,null);});
test('assumed formation alone cannot establish maintenance',()=>{const f=fixture();add(f,assumption);assert.equal(row(review(f)).conditionalMaintenanceState,'unresolved');});
test('individually clear threats do not establish joint or unknown-threat clearance',()=>{const f=fixture();clear(f);const c=row(review(f));assert.equal(c.individualClearanceState,'supported');assert.equal(c.conditionalMaintenanceState,'unresolved');});
test('all explicit research gates and individual clearance support only a conditional screen',()=>{const f=fixture();clear(f);gate(f);const before=structuredClone(f),r=review(f),c=row(r);assert.equal(r.status,'diagnostic',r.reason);assert.equal(c.conditionalMaintenanceState,'supported');assert.equal(c.maintenanceStatus,'unresolved');assert.equal(c.actualMaintenance,null);assert.equal(c.actualTransformation,null);assert.equal(c.evidenceForFormation,false);assert.equal(c.coverageComplete,false);assert.deepEqual(f,before);});
test('missing joint compatibility remains unresolved even if other gates supported',()=>{const f=fixture();clear(f);gate(f);f.premises=f.premises.filter(p=>p.id!==key(assumption,'joint-relief-compatible'));assert.equal(row(review(f)).conditionalMaintenanceState,'unresolved');});
test('opposed gate is not actual maintenance failure',()=>{const f=fixture();clear(f);gate(f);f.premises.find(p=>p.id===key(assumption,'target-sustained')).state='opposed';const c=row(review(f));assert.equal(c.conditionalMaintenanceState,'opposed');assert.equal(c.actualMaintenance,null);});
test('conflicting gate retains both signs',()=>{const f=fixture();clear(f);gate(f);f.premises.find(p=>p.id===key(assumption,'target-sustained')).state='conflicting';assert.equal(row(review(f)).conditionalMaintenanceState,'conflicting');});
test('all observed injuries asserted does not prove actual residual injury',()=>{const f=fixture();gate(f);threats(f).forEach(t=>add(f,key(assumption,'injury',t.id)));const c=row(review(f));assert.equal(c.conditionalMaintenanceState,'unresolved');assert.ok(c.threatReviews.every(t=>t.conditionalResidualState==='unresolved'&&t.actualResidual===null));});
test('actual residual evaluator preserves conflict despite sufficient individual rescue',()=>{const f=fixture();const q=context(f).rescues[0];assert.ok(q,'expected native rescue');gate(f);for(const t of threats(f))add(f,key(assumption,'injury',t.id),t.id===q.threatId?'conflicting':'opposed');add(f,key(assumption,'operation',q.id));add(f,key(assumption,'sufficient-relief',q.id));const c=row(review(f)),t=c.threatReviews.find(t=>t.threatId===q.threatId);assert.equal(t.conditionalResidualState,'opposed');assert.equal(t.conflictObserved,true);assert.equal(t.individualClearanceState,'unresolved');assert.equal(c.conditionalMaintenanceState,'unresolved');});
test('partial scope does not apply explicit gates or injury assumptions',()=>{const f=fixture(true);gate(f);threats(f).forEach(t=>add(f,key(assumption,'injury',t.id),'opposed'));const r=review(f),c=row(r);assert.equal(r.status,'partial',r.reason);assert.equal(c.assumptionState,'unresolved');assert.equal(c.conditionalMaintenanceState,'unresolved');assert.ok(c.threatReviews.every(t=>t.individualClearanceState==='unresolved'));});
test('premise inventory reuses native exact residual identities',()=>{const f=fixture(),ids=hypotheticalResidualPremiseIds(f.stages.hypotheticalResiduals.context);assert.ok(ids.length>0);assert.equal(ids.length,new Set(ids).size);assert.ok(threats(f).every(t=>ids.includes(key(assumption,'injury',t.id))));});
for(const [name,mutate] of [
 ['formation verdict',f=>add(f,key('year:day','actual-formation'))],
 ['unknown rescue',f=>add(f,key(assumption,'operation','other'))],
 ['duplicate assumption',f=>{add(f,assumption);add(f,assumption,'opposed');}],
 ['promoted premise',f=>{add(f,assumption);f.premises[0].evidenceForFormation=true;}],
 ['foreign source',f=>{add(f,assumption);f.premises[0].sourceId='other';}],
 ['counterfactual mismatch',f=>{context(f).assumptionId='other';}],
 ['promoted residual',f=>{row(f.stages.hypotheticalResiduals).residuals[0].actualResidual=true;}],
 ['missing threat',f=>{row(f.stages.hypotheticalResiduals).residuals.pop();}],
 ['fabricated shared resource',f=>{context(f).sharedResources.push({slot:'other',rescueIds:['a','b'],allocation:null});}]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
