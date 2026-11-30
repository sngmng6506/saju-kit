import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationEvidenceReplay} from '../scripts/lib/transformation-evidence-replay.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const charts=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=(p,o)=>reviewTransformationEvidenceReplay(chartFromText(p),o);
test('empty baseline reproduces every original local proof on exposed corpus',()=>{
 let variants=0;
 for(const p of new Map(charts.map(c=>[c.pillars.join(),c.pillars])).values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationEvidenceReplay(saju);
  assert.ok(r.baseline.every(x=>!x.ruleChanges.length&&!x.judgmentChanges.length&&!x.lostOriginalFacts.length&&!x.newLiteralFacts.length));
  assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);
  for(const g of r.groups)for(const v of g.variants){variants++;assert.equal(v.confirmed,false);assert.ok(v.candidates.every(c=>c.transformation===null&&c.consistencyConfirmed===null));}
  assert.equal(JSON.stringify(saju),before);
 }
 assert.equal(variants,646);
});
test('allocated target contact never substitutes for literal support',()=>{
 const r=run(['기미','정축','무자','기미']),g=r.groups.find(g=>g.scenarioId===JSON.stringify(['branch.sixHarmony:month-day']));
 assert.ok(g);
 const v=g.variants.find(v=>Object.values(v.retentionBySlot).every(m=>m==='mask-all'));
 const x=v.candidates.find(c=>c.candidateId==='branch.sixHarmony:month-day');
 assert.ok(x.selfGeneratedContacts.length);assert.equal(x.selected,true);
 assert.ok(x.observations.find(o=>o.id==='month-support').state==='unresolved');
 assert.ok(x.lostOriginalFacts.includes('month-support'));assert.equal(x.selfSupportRisk,true);
 assert.equal(x.transformation,null);
});
test('retained literal month evidence can survive without confirming a scenario',()=>{
 const r=run(['기미','정축','무자','기미']),g=r.groups.find(g=>g.scenarioId===JSON.stringify(['branch.sixHarmony:month-day']));
 const v=g.variants.find(v=>Object.values(v.retentionBySlot).every(m=>m==='retain-all'));
 const x=v.candidates.find(c=>c.candidateId==='branch.sixHarmony:month-day');
 assert.equal(x.observations.find(o=>o.id==='month-support').state,'observed');assert.equal(x.consistencyConfirmed,null);
});
test('literal water opposition is not replaced by allocated same-element stems',()=>{
 const r=run(['임자','계축','병오','임진']);
 const original=r.baseline.find(c=>c.candidateId==='branch.sixHarmony:year-month');
 assert.equal(original.observations.find(o=>o.id==='both-water-stems').state,'observed');
 for(const g of r.groups)for(const v of g.variants)for(const c of v.candidates){
  assert.ok(c.proof.judgments.every(j=>j.effective===null));assert.equal(c.selectionAuthority,false);
 }
});
test('unselected candidates and budget-limited or partial scope stay visible',()=>{
 const p=['갑자','기축','갑진','병오'],r=run(p);
 assert.ok(r.groups.some(g=>g.variants.some(v=>v.candidates.some(c=>!c.selected&&c.lostOriginalFacts.length))));
 const q=run(p,{maxVariants:1});assert.equal(q.groups,null);assert.equal(q.enumerationComplete,false);assert.ok(q.baseline.length);
 const a=run(['갑자','기축','갑진',null]);assert.equal(a.status,'partial');
 assert.ok(a.baseline.every(c=>c.proof.status==='partial'));
});
