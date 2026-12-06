import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternOutcomeV10} from '../../src/index.js';
import {projectFoodPlacementObjectives as project} from './food-placement-objective-v1.mjs';
const cases=[['liu',['계유','신유','기묘','을해'],2,'matched'],['reverse',['을해','신유','기묘','계유'],2,'not-matched'],['nonintervening',['신유','계유','기묘','을해'],2,'not-matched'],['chang',['신묘','신묘','계유','기미'],0,'no-visible-triad-observed'],['tuo',['임진','갑진','병술','무술'],0,'no-visible-triad-observed'],['wealth-control',['정묘','신묘','계유','기미'],0,'no-visible-triad-observed'],['zhou',['무술','갑자','정미','경술'],0,'no-visible-triad-observed']];
const run=(ps,partial=false)=>analyzePatternOutcomeV10({saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))},birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
const mechanism=r=>r.efficacyReview.mechanismReview;
for(const [name,ps,count,expected] of cases)test('food placement objective '+name,()=>{
 for(const partial of [false,true]){
  const r=run(ps,partial),before=JSON.stringify(r),o=project(r),m=mechanism(r);
  assert.equal(o.status,partial?'partial':'diagnostic');assert.equal(o.rows.length,partial?0:count);assert.equal(o.effective,null);assert.equal(o.selectionAuthority,false);
  assert.deepEqual(o.foodCandidates.map(x=>x.candidateId),r.reviews.filter(q=>q.family==='food'&&q.status!=='out-of-scope').map(q=>q.candidateId));
  assert.ok(o.foodCandidates.every(x=>x.applicability===(partial?'unknown-partial':expected)));
  assert.equal(new Set(o.rows.map(x=>x.id)).size,o.rows.length);
  for(const row of o.rows){
   const q=r.reviews.find(q=>q.candidateId===row.candidateId),w=q.rules.find(t=>t.id==='food-wealth').witnesses.find(w=>w.id===row.support.witnessId);
   assert.deepEqual(w.roles,{target:row.foodId,helper:row.wealthId});
   assert.deepEqual(row.edges.map(e=>[e.from,e.to,e.kind]),[[row.foodId,row.wealthId,'generate'],[row.wealthId,row.killingId,'generate'],[row.foodId,row.killingId,'control']]);
   for(const e of row.edges)assert.deepEqual(e,m.groundedSupply.actions.find(a=>a.edgeId===e.edgeId));
   assert.equal(row.placement.clauseMatch,expected==='matched');assert.equal(row.exceptionObjective.applicability,expected);
   assert.equal(row.placement.foodIntervenes,name!=='nonintervening');assert.equal(row.placement.order,name==='reverse'?'source-after-target':'source-before-target');
   for(const v of [row.ordinaryObjective,row.exceptionObjective]){assert.equal(v.conditionalStatus,'unresolved');assert.ok(v.requirements.every(x=>x.state==='unresolved'));}
   assert.equal(row.effective,null);assert.equal(row.selectionAuthority,false);
  }
  if(o.rows.length)o.rows[0].edges[0].contextBlockers.push('mutation');assert.equal(JSON.stringify(r),before);
 }
});
test('reject detached, forged and promoted locality or witness evidence',()=>{
 const r=run(cases[0][1]);
 for(const change of [x=>{x.integrity.status='invalid';},x=>{x.selectionAuthority=true;},x=>{mechanism(x).localityContext.relations.find(e=>e.edgeId==='visible:year>visible:hour').order='source-after-target';},x=>{mechanism(x).localityContext.relations.find(e=>e.edgeId==='visible:year>visible:hour').intervenors.shift();},x=>{mechanism(x).groundedSupply.actions=mechanism(x).groundedSupply.actions.filter(e=>e.edgeId!=='visible:month>visible:hour');},x=>{mechanism(x).groundedSupply.actions.find(e=>e.edgeId==='visible:year>visible:hour').effective=true;},x=>{x.reviews[0].rules.find(t=>t.id==='food-wealth').witnesses.pop();}]){const y=structuredClone(r);change(y);assert.throws(()=>project(y),/Invalid food placement evidence/);}
});
