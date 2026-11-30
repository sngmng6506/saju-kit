import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewStemCombinationAction} from '../scripts/lib/stem-combination-action.mjs';
const data=JSON.parse(readFileSync(new URL('./fixtures/transformation-source-v1.json',import.meta.url),'utf8'));
const get=id=>{
 const c=data.cases.find(c=>c.id===id),chart=chartFromText(c.pillars),before=JSON.stringify(chart);
 const result=reviewStemCombinationAction(chart);
 assert.equal(JSON.stringify(chart),before);
 return result.candidates.find(r=>JSON.stringify(r.positions)===JSON.stringify(c.positions));
};
const state=(r,k)=>r.judgments[k].state;
test('remote action is opposed or conflicting, never mechanically rejected',()=>{
 const a=get('xu-03'),b=get('xu-04');
 assert.equal(state(a,'action-relevance'),'opposed');
 assert.equal(state(b,'action-relevance'),'conflicting');
 assert.ok(b.observations.interveningControls.length);
 assert.equal(b.combinationAction,null);
});
test('mediation and intervening control have distinct traceable premises',()=>{
 const a=get('xu-01'),b=get('xu-02');
 assert.deepEqual(a.observations.mediation,['month']);
 assert.ok(b.observations.interveningControls.some(r=>r.from==='day'&&r.to==='hour'));
 for(const r of [a,b])assert.equal(state(r,'action-relevance'),'opposed');
});
test('flanking competition is distinct from separated competing contacts',()=>{
 for(const id of ['zp-01','xu-05','xu-08']){
  const r=get(id);assert.equal(state(r,'exclusive-action'),'supported',id);
  assert.equal(state(r,'action-relevance'),'supported',id);
 }
 for(const id of ['xu-09','xu-10']){
  const r=get(id);assert.equal(state(r,'exclusive-action'),'opposed',id);
  assert.equal(state(r,'action-relevance'),'supported',id);
 }
 // An explicit true-transformation label is not contradicted by raw duplicate partner evidence.
 const dt=get('dt-01');assert.equal(dt.transformation,null);assert.ok(dt.observations.competitors.length);
});
test('own-day role hypothesis does not decide retention or transformation',()=>{
 for(const id of ['xu-06','xu-07']){
  const r=get(id);assert.equal(state(r,'removal-not-established'),'supported');
  assert.equal(r.originalElementRetention,null);
 }
});
test('full development corpus preserves occurrence identity, signed proof and no authority',()=>{
 for(const c of data.cases){
  const r=get(c.id);
  assert.ok(r,c.id);assert.equal(r.proof.status,'diagnostic');
  assert.equal(r.selectionAuthority,false);assert.equal(r.combinationAction,null);assert.equal(r.transformation,null);assert.equal(r.originalElementRetention,null);
  assert.ok(r.proof.judgments.every(j=>j.effective===null));
  assert.ok(r.proof.ruleResults.every(x=>['applicable','premises-unresolved'].includes(x.status)));
 }
});
test('partial charts cannot promote exclusivity through absent hour or caller labels',()=>{
 const c=chartFromText(['경오','을유','갑자',null]);
 const r=reviewStemCombinationAction({...c,selectionAuthority:true,sourceLabels:{transformation:'true-transformation'}});
 assert.equal(r.status,'partial');assert.equal(r.selectionAuthority,false);assert.equal(r.effectiveView,null);
 const row=r.candidates[0];assert.equal(state(row,'exclusive-action'),'unresolved');assert.equal(row.transformation,null);
});
test('separated competitor support is scope-gated even when observed before missing hour',()=>{
 const r=reviewStemCombinationAction(chartFromText(['을유','을해','경자',null]));
 // A remote alternative is observed, but missing hour leaves further competition open.
 const row=r.candidates.find(x=>x.positions.join('-')==='month-day');
 assert.ok(row.observations.competitors.some(c=>c.separatedAlternative));
 assert.equal(row.proof.ruleResults.find(x=>x.id==='separated-competition').status,'scope-unresolved');
 assert.equal(r.status,'partial');assert.ok(r.candidates.every(x=>x.judgments['exclusive-action'].state!=='supported'));
});
