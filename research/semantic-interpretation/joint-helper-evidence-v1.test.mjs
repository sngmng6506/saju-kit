import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {readFileSync} from 'node:fs';
import {projectJointHelperEvidence as run} from './joint-helper-evidence-v1.mjs';
import {projectJointInterventions} from './joint-intervention-v1.mjs';
const ref=r=>JSON.stringify([r.ruleId,r.witnessId]);
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url))).cases;
function audit(charts){
 const totals={charts:0,samples:0,helpers:0,unmapped:0,direct:0,indirectOnly:0,screened:0,selectedIncoming:0,selectedOutgoing:0,obligations:0,selectedObligations:0};
 for(const saju of charts){
  const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),m=r.efficacyReview.mechanismReview,before=JSON.stringify(r);totals.charts++;
  for(const c of m.candidates)for(const mode of ['observed','supportedOnly'])for(const p of c.joint.search?.[mode]?.allocationReview.samples??[]){
   const review=r.reviews.find(q=>q.candidateId===c.candidateId),d=c.rolePriority.demandReview;
   const o=run(review,p,m.roleCapacity,m.groundedSupply,d),i=projectJointInterventions(review,p);totals.samples++;
   assert.equal(o.helpers.length,i.groups.length);assert.equal(o.selectionAuthority,false);assert.equal(o.competitionConfirmed,null);
   for(const h of o.helpers){totals.helpers++;const s=m.groundedSupply.occurrences.find(a=>a.id===h.helperId);if(!s){totals.unmapped++;assert.equal(h.status,'unmapped-helper');continue;}
    assert.deepEqual(h.directRoot,s.directRoot);assert.deepEqual(h.localSupplyPaths,s.paths);assert.notEqual(h.localSupplyPaths,s.paths);assert.equal(h.capacityConfirmed,null);assert.equal(h.preservationConfirmed,null);
    totals.direct+=Number(s.directRoot.state===true);totals.indirectOnly+=Number(s.directRoot.state!==true&&s.groundedPathIds.length>0);totals.screened+=Number(s.screenedPathIds.length>0);
    const rows=Object.values(h.literal).flat(),actual=m.groundedSupply.actions.filter(a=>a.from===h.helperId||a.to===h.helperId);
    assert.deepEqual(rows.map(a=>a.edgeId).sort(),actual.map(a=>a.edgeId).sort());
    for(const x of rows){const a=actual.find(a=>a.edgeId===x.edgeId),v=i.interventions.find(v=>JSON.stringify(v.edge)===JSON.stringify([a.kind,a.from,a.to]));assert.deepEqual(x.selectedRouteIds,v?.routeIds??[]);assert.equal(x.effective,null);assert.deepEqual(x.contextBlockers,a.contextBlockers);if(x.selectedRouteIds.length)totals[a.to===h.helperId?'selectedIncoming':'selectedOutgoing']++;}
    const chosen=[p.support,...p.rescues].map(ref),obs=d.objectives.flatMap(o=>o.obligations.filter(q=>q.actorId===h.helperId).map(q=>[o,q]));
    assert.equal(h.obligations.length,obs.length);for(const [o,q] of obs){const x=h.obligations.find(x=>x.objectiveId===o.id&&x.obligation.id===q.id);assert.ok(x);assert.deepEqual(x.obligation,q);assert.deepEqual(x.selectedRouteIds,o.routeRefs.map(ref).filter(k=>chosen.includes(k)));totals.obligations++;totals.selectedObligations+=Number(x.selectedRouteIds.length>0);}
   }
  }assert.equal(JSON.stringify(r),before);
 }console.log(JSON.stringify(totals));return totals;
}
test('calendar probes preserve shared helper evidence',()=>{
 const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
 const t=audit(dates.flatMap(b=>[getSaju(b),...Array.from({length:12},(_,i)=>getSaju({...b,hh:i*2,mm:0}))]));assert.equal(t.charts,52);assert.ok(t.helpers>=12);assert.ok(t.indirectOnly>0);assert.ok(t.direct>0);
});
test('development source charts full and partial',()=>{
 const t=audit(cases.flatMap(c=>[false,true].map(partial=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))}))));assert.equal(t.charts,cases.length*2);
});
test('reject authority promotion and mismatched demand owner',()=>{
 const r=analyzePatternOutcomeV10({saju:getSaju({y:1991,m:7,d:12,hh:8,mm:0}),birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),m=r.efficacyReview.mechanismReview,c=m.candidates.find(c=>c.joint.threats.length>=2&&c.joint.search?.observed?.allocationReview.samples.length),p=c.joint.search.observed.allocationReview.samples[0],review=r.reviews.find(q=>q.candidateId===c.candidateId),d=c.rolePriority.demandReview;
 assert.throws(()=>run(review,p,m.roleCapacity,m.groundedSupply,{...d,candidateId:'foreign'}),/Invalid helper evidence/);
 assert.throws(()=>run(review,p,m.roleCapacity,{...m.groundedSupply,effectiveSupply:1},d),/Invalid helper evidence/);
});
