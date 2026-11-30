import test from 'node:test';
import assert from 'node:assert/strict';
import {auditTransformationOrderChart} from '../scripts/lib/transformation-order-chart-audit.mjs';
import {reviewTransformationRelativeReadiness} from '../scripts/lib/transformation-relative-readiness.mjs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
test('chart ablation baseline is identical to H6-H and source is not mutated',()=>{
 const p=['을축','갑신','갑진','기사'],before=JSON.stringify(p),r=auditTransformationOrderChart(p);
 const old=reviewTransformationRelativeReadiness(chartFromText(p));
 for(const c of r.ablation)for(const g of c.groups){
  const x=old.candidates.find(x=>x.candidateId===c.candidateId).groups.find(x=>x.purpose===g.purpose&&x.recipientId===g.recipientId);
  assert.deepEqual(g.baseline,x.maximalObservedRouteIds);
 }
 assert.equal(r.interventions.length,8);assert.equal(JSON.stringify(p),before);
 for(const x of r.interventions){
  assert.equal(x.pillars.join('').split('').filter((c,i)=>c!==p.join('')[i]).length,1);
  assert.ok(x.comparisons.every(c=>c.formationConfirmed===null));
 }
 assert.ok(r.interventions.some(i=>i.comparisons.some(c=>c.changedRoutes.length)));
 assert.equal(r.selectionAuthority,false);
});
test('partial chart has no interventions or completed comparisons',()=>{
 const r=auditTransformationOrderChart(['갑자','기축','갑진',null]);
 assert.equal(r.status,'partial');assert.deepEqual(r.interventions,[]);
 assert.ok(r.ablation.every(c=>c.groups.every(g=>g.baseline===null)));
});
