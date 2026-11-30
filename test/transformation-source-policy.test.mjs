import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationSourcePolicy} from '../scripts/lib/transformation-source-policy.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=p=>reviewTransformationSourcePolicy(chartFromText(p));
const get=id=>{const c=data.find(x=>x.id===id),r=run(c.pillars);return r.candidates.find(x=>x.candidateId.endsWith(':'+c.positions.join('-'))&&x.scope===(c.scope==='day-master-transformation'?'day-master':c.scope));};
test('narrow Xu non-day local prototypes and Zi-Chou source readings',()=>{
 for(const id of ['xu-08-transform','xu-11','xu-12','xu-13','xu-14'])assert.equal(get(id).sourceConditionalConclusion,'transformed',id);
 assert.equal(get('xu-15').sourceConditionalConclusion,'not-transformed');
 assert.equal(get('xu-10').sourceConditionalConclusion,'not-transformed');
});
test('Ren true context remains a source prototype, not universal resolution of false context',()=>{
 for(const id of ['dt-03','dt-04'])assert.equal(get(id).sourceConditionalConclusion,'true-transformation');
 assert.equal(get('dt-01').sourceConditionalConclusion,null);
 assert.equal(get('dt-05').sourceConditionalConclusion,null);
 for(const id of ['dt-f01','dt-f02','dt-f03','dt-f04']){const x=get(id);assert.ok(x.reviewReasons.includes('dt-false-root-resource'));assert.equal(x.transformation,null);}
});
test('ordinary action, group structure and missing labels do not imply negative transformation',()=>{
 for(const id of ['dt-g01','dt-g02','dt-g03','dt-g04'])assert.equal(get(id).sourceConditionalConclusion,null);
 const r=run(['갑자','기축','갑진',null]);assert.equal(r.status,'partial');assert.ok(r.candidates.every(x=>x.sourceConditionalConclusion===null));
});
test('literal support is scoped and does not silently broaden Zi-Chou condition',()=>{
 const a=run(['기미','신축','무자','기미']);const x=a.candidates.find(c=>c.candidateId==='branch.sixHarmony:month-day');
 assert.ok(x);assert.equal(x.sourceConditionalConclusion,null);
 const b=run(['기미','정묘','무술','기미']);const y=b.candidates.find(c=>c.candidateId==='branch.sixHarmony:month-day');assert.ok(y);assert.ok(!y.rules.some(r=>r.id.startsWith('xu-zi-chou')));
});
test('source matches never authorize conversion; all exposed charts remain immutable',()=>{
 for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationSourcePolicy(saju);
  assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);assert.equal(JSON.stringify(saju),before);
  for(const c of r.candidates){assert.equal(c.transformation,null);assert.equal(c.effectConfirmed,null);assert.equal(c.sufficientConditionsValidated,false);assert.equal(c.necessaryConditionsValidated,false);assert.ok(c.rules.every(q=>q.authority===false));}
 }
});
