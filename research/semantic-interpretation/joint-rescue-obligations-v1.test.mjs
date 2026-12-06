import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {projectRescueObligations as run} from './joint-rescue-obligations-v1.mjs';
const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
const key=JSON.stringify,ref=r=>key([r.ruleId,r.witnessId]);
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
for(const birth of dates)test('selected rescue requirements '+key(birth),()=>{
 const totals={samples:0,rescues:0,mapped:0,unmapped:0,requirements:0,reusedInterventions:0,sharedMulti:0,anchor:0,food:0,officer:0};
 for(const hh of [null,...Array.from({length:12},(_,i)=>i*2)]){
  const r=owner(getSaju(hh===null?birth:{...birth,hh,mm:0})),m=r.efficacyReview.mechanismReview,before=key(r);
  for(const c of m.candidates)for(const mode of ['observed','supportedOnly'])for(const s of c.joint.search?.[mode]?.allocationReview.samples??[]){
   const review=r.reviews.find(q=>q.candidateId===c.candidateId),o=run(review,s,m.roleCapacity);totals.samples++;assert.equal(o.selectionAuthority,false);assert.equal(o.resolutionConfirmed,null);assert.equal(o.routes.length,s.rescues.length);
   totals.rescues+=o.routes.length;totals.requirements+=o.requirements.length;
   for(const row of o.routes){const q=review.rules.find(q=>q.id===row.ruleId);const req=row.requirements.map(id=>o.requirements.find(q=>q.id===id));assert.ok(req.every(Boolean));const labels=req.flatMap(q=>q.references.filter(x=>x.routeId===row.routeId).map(x=>x.label));assert.deepEqual([...labels,...row.unmappedConditions].sort(),[...q.unresolvedConditions].sort());
    if(row.status==='unmapped-rule'){totals.unmapped++;continue;}totals.mapped++;
    const w=q.witnesses.find(w=>ref({ruleId:q.id,witnessId:w.id})===row.routeId);
    assert.deepEqual(req[0].identity,['effective-intervention',['control',w.roles.helper,w.roles.obstacle]]);assert.equal(req[1].identity[1],w.roles.target);assert.equal(req[1].identity[3],w.threatWitnessId);
    if(row.sourceScope==='engine-extension'){totals.anchor++;assert.equal(req[2].identity[1],s.anchorAssignments.find(a=>ref(a.route)===row.routeId).anchorId);assert.equal(req[2].identity[2],w.roles.target);}else assert.equal(row.sourceScope,'direct-clause');
    totals.food+=Number(row.ruleId==='food-wealth-rescue');totals.officer+=Number(row.ruleId==='officer-resource-rescue');
   }
   for(const q of o.requirements){assert.equal(q.state,'unresolved');assert.equal(q.actualEffect,null);if(q.references.length>1){assert.equal(q.identity[0],'effective-intervention');totals.reusedInterventions++;}}
   if(o.routes.filter(r=>r.status==='mapped-review').length>=2&&o.requirements.some(q=>q.references.length>=2))totals.sharedMulti++;
  }assert.equal(key(r),before);
 }console.log(key(totals));
});
test('reject swapped threat and authority promotion',()=>{
 const r=owner(getSaju({...dates[0],hh:8,mm:0})),m=r.efficacyReview.mechanismReview,c=m.candidates.find(c=>c.joint.threats.length>=2&&c.joint.search?.observed?.allocationReview.samples.length),s=c.joint.search.observed.allocationReview.samples[0],review=r.reviews.find(q=>q.candidateId===c.candidateId);
 const o=run(review,s,m.roleCapacity);assert.equal(o.routes.length,2);assert.equal(o.requirements.length,3);assert.equal(o.requirements.find(x=>x.identity[0]==='effective-intervention').references.length,2);
 const bad=structuredClone(review),q=bad.rules.find(q=>q.id===s.rescues[0].ruleId),w=q.witnesses.find(w=>w.id===s.rescues[0].witnessId);w.threatWitnessId=bad.rules.find(q=>q.id==='food-owl').witnesses.find(t=>t.id!==w.threatWitnessId).id;assert.throws(()=>run(bad,s,m.roleCapacity));
 assert.throws(()=>run(review,s,{...m.roleCapacity,selectionAuthority:true}),/Invalid/);
});
