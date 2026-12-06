import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {projectKillingStrategySemantics as project} from './killing-strategy-semantics-v1.mjs';

// Calendar-derived structural probes, not historical births or independent labels.
const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11}];
const hours=[null,0,2,4,6,8,10,12,14,16,18,20,22];
test('hidden killing and missing hour retain exact action blockers across twelve hour completions',()=>{
 const totals={charts:0,comparisons:0,partial:0,hidden:0,actionRows:0};
 for(const birth of dates){
  let partialPairs;
  for(const hh of hours){
   const p=getSaju({...birth,hh:hh??12,mm:0}).pillars;
   const saju={pillars:{...p,hour:hh===null?null:p.hour}};
   const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
   const m=r.efficacyReview.mechanismReview,before=JSON.stringify(r),pairs=new Set();
   totals.charts++;
   for(const c of m.candidates){
    const {killingStrategies:s,demandReview:d}=c.rolePriority;
    const o=project(m.roleCapacity,m.groundedSupply,r.reviews.find(q=>q.candidateId===c.candidateId),s,d);
    assert.equal(o.status,s.status);assert.equal(o.effective,null);assert.equal(o.selectionAuthority,false);
    assert.equal(o.comparisons.length,s.comparisons.length);
    const referenced=new Set([...o.food,...o.mediation].flatMap(p=>[...p.actionIds,p.pressureActionId]));
    for(const x of o.comparisons)if(x.crossContactActionId!==null)referenced.add(x.crossContactActionId);
    assert.equal(o.actionEvidence.length,referenced.size);
    assert.deepEqual(new Set(o.actionEvidence.map(a=>a.actionId)),referenced);
    totals.actionRows+=o.actionEvidence.length;
    for(const a of o.actionEvidence){
     const g=m.groundedSupply.actions.find(g=>g.edgeId===a.actionId);
     assert.ok(g);assert.equal(a.sourceBasis,g.sourceBasis);assert.equal(a.targetAccess,g.targetAccess);
     assert.deepEqual(a.contextBlockers,g.contextBlockers);assert.notEqual(a.contextBlockers,g.contextBlockers);
     assert.equal(a.effective,null);assert.equal(a.selectionAuthority,false);
     if(hh===null)assert.ok(a.contextBlockers.includes('missing-hour'));
    }
    for(const x of o.comparisons){
     const f=o.food.find(f=>f.contextId===x.foodContextId),p=o.mediation.find(p=>p.contextId===x.mediationContextId);
     const a=o.actionEvidence.find(a=>a.actionId===x.sharedPressureActionId);
     assert.equal(x.sharedPressureActionId,f.pressureActionId);assert.equal(x.sharedPressureActionId,p.pressureActionId);
     assert.equal(x.pressureReliefConfirmed,null);assert.equal(x.competitionConfirmed,null);assert.equal(x.coexistenceConfirmed,null);
     pairs.add(JSON.stringify([c.candidateId,x.foodContextId,x.mediationContextId]));totals.comparisons++;
     if(f.killingId.startsWith('hidden:')){
      totals.hidden++;assert.equal(a.targetAccess,'visible');assert.ok(a.contextBlockers.includes('hidden-participant-access-unresolved'));
      const control=o.actionEvidence.find(a=>a.actionId===f.actionIds[1]);assert.equal(control.targetAccess,'hidden-access-review');
      assert.ok(control.contextBlockers.includes('hidden-participant-access-unresolved'));
     }
     if(hh===null){totals.partial++;assert.equal(x.interferenceStatus,'partial');assert.equal(x.simultaneousStatus,'unresolved');assert.equal(x.preferenceHypothesis,null);assert.equal(x.foodStatus,'unresolved');assert.equal(x.mediationStatus,'unresolved');}
    }
   }
   if(hh===null){assert.ok(pairs.size>0);partialPairs=pairs;}
   else for(const id of partialPairs)assert.ok(pairs.has(id),`missing observed pair ${id} at ${hh}`);
   assert.equal(JSON.stringify(r),before);
  }
 }
 console.log(JSON.stringify(totals));assert.equal(totals.charts,39);assert.equal(totals.partial,3);assert.ok(totals.hidden>=39);
});
