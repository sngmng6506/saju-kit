import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {projectKillingStrategySemantics as project} from './killing-strategy-semantics-v1.mjs';
const {cases}=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url)));
test('native K01 strategy projection preserves occurrence and comparison coverage',()=>{
 const totals={candidates:0,food:0,mediation:0,comparisons:0,partialComparisons:0,hiddenKilling:0,status:{}};
 for(const c of cases)for(const partial of [false,true]){
  const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
  const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
  const m=r.efficacyReview.mechanismReview,before=JSON.stringify(r);
  for(const cand of m.candidates){
   const review=r.reviews.find(q=>q.candidateId===cand.candidateId),{killingStrategies:s,demandReview:d}=cand.rolePriority;
   const o=project(m.roleCapacity,m.groundedSupply,review,s,d);
   assert.equal(o.status,s.status,`${c.id}/${partial}/${cand.candidateId}`);
   assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);
   assert.deepEqual([o.food.length,o.mediation.length,o.comparisons.length],[s.food.length,s.mediation.length,s.comparisons.length]);
   totals.candidates++;totals.status[o.status]=(totals.status[o.status]??0)+1;
   totals.food+=o.food.length;totals.mediation+=o.mediation.length;totals.comparisons+=o.comparisons.length;
   for(const x of o.food){
    const f=s.food.find(f=>f.id===x.contextId),q=d.objectives.find(q=>q.id===x.objectiveRef);
    assert.ok(f&&q);assert.deepEqual(x.actionIds,[f.dayId+'>'+f.foodId,f.foodId+'>'+f.killingId]);
    assert.equal(x.pressureActionId,f.killingId+'>'+f.dayId);assert.equal(x.conditionalStatus,f.conditionalStatus);
    assert.deepEqual(x.obligations,q.obligations);assert.equal(x.effective,null);assert.equal(x.selectionAuthority,false);
   }
   if(s.comparisons.length){
    const missing={...s,comparisons:s.comparisons.slice(1)};
    assert.equal(project(m.roleCapacity,m.groundedSupply,review,missing,d).status,'invalid-evidence');
   }
   for(const x of o.comparisons){
    const f=o.food.find(f=>f.contextId===x.foodContextId),p=o.mediation.find(p=>p.contextId===x.mediationContextId);
    const row=s.comparisons.find(v=>JSON.stringify([v.foodRoute.ruleId,v.foodRoute.witnessId])===x.foodContextId&&v.mediationContextId===x.mediationContextId);
    assert.ok(f&&p&&row);assert.equal(x.sharedPressureActionId,f.pressureActionId);assert.equal(x.sharedPressureActionId,p.pressureActionId);
    assert.equal(x.crossContactActionId,row.crossContact?.edgeId??null);
    for(const k of ['foodStatus','mediationStatus','weakDayMediationStatus','interferenceStatus','simultaneousStatus','preferenceHypothesis','unresolvedRequirements'])assert.deepEqual(x[k],row[k]);
    for(const k of ['competitionConfirmed','coexistenceConfirmed','pressureReliefConfirmed','effective'])assert.equal(x[k],null);
    assert.equal(x.selectionAuthority,false);
    if(partial){totals.partialComparisons++;assert.equal(x.interferenceStatus,'partial');}
    if(f.killingId.startsWith('hidden:'))totals.hiddenKilling++;
   }
  }
  assert.equal(JSON.stringify(r),before);assert.equal(r.selectionAuthority,false);
 }
 console.log(JSON.stringify(totals));
 assert.deepEqual(totals,{candidates:45,food:3,mediation:8,comparisons:1,partialComparisons:0,hiddenKilling:0,status:{'out-of-scope':31,diagnostic:7,partial:7}});
});
