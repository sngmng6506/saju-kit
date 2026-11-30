import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationRelativeReadiness} from '../scripts/lib/transformation-relative-readiness.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const cases=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
test('all exposed charts preserve source readings and exact route evidence',()=>{
 let n=0,comparisons=0;
 for(const p of new Map(cases.map(c=>[c.pillars.join(),c.pillars])).values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationRelativeReadiness(saju);
  for(const c of r.candidates){
   n++;const original=r.routeReview.candidates.find(x=>x.candidateId===c.candidateId),routes=new Map(original.routes.map(x=>[x.id,x]));
   assert.equal(c.sourceConditionalConclusion,c.sourceReview.sourceConditionalConclusion);assert.equal(c.finalConclusion,null);
   assert.equal(c.transformation,null);assert.equal(c.selectionAuthority,false);
   for(const g of c.groups){
    const losers=new Set();
    for(const x of g.comparisons){comparisons++;assert.equal(x.effectivePriority,null);
     const a=routes.get(x.left),b=routes.get(x.right);
     assert.equal(a.recipient.id,b.recipient.id);assert.ok(a.purposes.includes(g.purpose)&&b.purposes.includes(g.purpose));
     if(x.relation==='left-dominates-observed')losers.add(x.right);
     if(x.relation==='right-dominates-observed')losers.add(x.left);
     const w=x.footprintSeparation.witness;if(w)assert.ok(w.left.slots.every(s=>!w.right.slots.includes(s)));
    }
    assert.deepEqual(g.maximalObservedRouteIds,g.routeIds.filter(id=>!losers.has(id)));assert.equal(g.effectiveWinner,null);
   }
   for(const x of c.counterRouteContacts){assert.ok(routes.get(x.controllerRouteId).edges.some(e=>JSON.stringify(e)===JSON.stringify(x.edge)));assert.ok(routes.get(x.affectedRouteId).actors.some(a=>a.id===x.actorId));assert.equal(x.confirmed,null);}
  }
  assert.equal(JSON.stringify(saju),before);
 }
 assert.equal(n,98);assert.equal(comparisons,3207);
});
test('partial chart and unknown targets cannot gain a winner',()=>{
 const r=reviewTransformationRelativeReadiness(chartFromText(['갑오','을미','갑인',null]));
 assert.equal(r.status,'partial');assert.equal(r.selectionAuthority,false);
 assert.ok(r.candidates.every(c=>c.finalConclusion===null&&c.groups.every(g=>g.maximalObservedRouteIds===null)));
 assert.equal(r.candidates.find(c=>c.target===null).groups.length,0);
});
