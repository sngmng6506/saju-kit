import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {projectMediationSemantics} from './mediation-semantics-v1.mjs';
const {cases}=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url)));
test('source fixtures preserve exact mediation contexts and unresolved pressure',()=>{
 const totals={candidates:0,paths:0,hiddenKilling:0,partialPaths:0,unique:new Set(),status:{}};
 for(const c of cases)for(const partial of [false,true]){
  const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
  const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
  const m=r.efficacyReview.mechanismReview,before=JSON.stringify(r);
  for(const cand of m.candidates){
   const {killingStrategies:s,demandReview:d}=cand.rolePriority;
   const o=projectMediationSemantics(m.roleCapacity,m.groundedSupply,s,d);
   assert.equal(o.status,s.status);assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);
   assert.equal(o.paths.length,s.mediation.length);
   totals.candidates++;totals.paths+=o.paths.length;totals.status[o.status]=(totals.status[o.status]??0)+1;
   for(const p of o.paths){
    const x=s.mediation.find(x=>x.id===p.contextId),q=d.objectives.find(q=>q.id===p.objectiveRef);
    assert.ok(x&&q);const {killingId:k,resourceId:i,dayId:day}=x;
    assert.deepEqual(p.actionIds,[k+'>'+i,i+'>'+day]);assert.equal(p.pressureActionId,k+'>'+day);
    assert.equal(p.transferConditionalStatus,x.transferConditionalStatus);assert.equal(p.conditionalStatus,q.conditionalStatus);assert.equal(p.weakDayConditionalStatus,x.weakDayConditionalStatus);
    assert.deepEqual(p.obligations,q.obligations);assert.deepEqual(p.unresolvedRequirements,x.unresolvedRequirements);
    assert.equal(p.pressureReliefConfirmed,null);assert.equal(p.effective,null);assert.equal(p.selectionAuthority,false);
    if(k.startsWith('hidden:'))totals.hiddenKilling++;
    if(partial){totals.partialPaths++;assert.ok(![k,i,day].some(id=>id.split(':')[1]==='hour'));assert.equal(p.conditionalStatus,'unresolved');}
    totals.unique.add(JSON.stringify([c.id,partial,p.contextId]));
   }
  }
  assert.equal(JSON.stringify(r),before);assert.equal(r.selectionAuthority,false);
 }
 assert.equal(totals.paths,8);assert.equal(totals.hiddenKilling,4);assert.equal(totals.partialPaths,2);assert.equal(totals.unique.size,6);
 console.log(JSON.stringify({...totals,unique:totals.unique.size}));
});
