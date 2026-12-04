import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {projectFunctionalObjectives} from './functional-objectives-v1.mjs';
const {cases}=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url)));
test('source fixtures: exact R02/K02 contacts, scope and objective inventory',()=>{
 const totals={candidates:0,linked:0,unlinked:0,status:{},objectives:{}};
 for(const c of cases)for(const partial of [false,true]){
  const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
  const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
  const m=r.efficacyReview.mechanismReview,before=JSON.stringify(r);
  for(const cand of m.candidates){
   const d=cand.rolePriority.demandReview,rev=r.reviews.find(q=>q.candidateId===cand.candidateId);
   const o=projectFunctionalObjectives(m.roleCapacity,m.groundedSupply,rev,d);
   assert.equal(o.status,d.status);assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);
   totals.candidates++;totals.linked+=o.links.length;totals.unlinked+=o.unlinkedObjectiveIds.length;
   totals.status[o.status]=(totals.status[o.status]??0)+1;
   assert.deepEqual([...o.links.map(x=>x.objectiveRef),...o.unlinkedObjectiveIds].sort(),d.objectives.map(x=>x.id).sort());
   for(const link of o.links){
    const q=d.objectives.find(x=>x.id===link.objectiveRef),ref=q.routeRefs[0];
    const w=rev.rules.find(x=>x.id===ref.ruleId).witnesses.find(x=>x.id===ref.witnessId);
    const [a,b]=ref.ruleId==='resource-wealth'?[q.roles.wealth,q.roles.resource]:[q.roles.resource,q.roles.output];
    assert.ok(w.edges.some(e=>e.from===a&&e.to===b&&e.kind==='control'&&e.edgeId===link.actionId));
    assert.deepEqual(link.primaryWitness,ref);assert.deepEqual(link.relatedWitnesses,q.routeRefs.slice(1));
    assert.equal(link.conditionalStatus,q.conditionalStatus);assert.deepEqual(link.obligations,q.obligations);
    assert.equal(link.actualDemand,null);assert.equal(link.effective,null);assert.equal(link.selectionAuthority,false);
    if(partial)assert.equal(link.conditionalStatus,'unresolved');
    totals.objectives[link.objectiveId]=(totals.objectives[link.objectiveId]??0)+1;
   }
  }
  assert.equal(JSON.stringify(r),before);assert.equal(r.selectionAuthority,false);
 }
 assert.deepEqual(totals,{candidates:45,linked:14,unlinked:113,status:{diagnostic:17,partial:15,'out-of-scope':13},objectives:{'required-resource-injury':6,'excess-resource-moderation':6,'required-food-control-obstruction':1,'excess-food-moderation':1}});
});
