import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeNatalContext} from '../../src/core/natal-context.js';
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8')).cases;
const run=(id,partial=false)=>{
 const ps=cases.find(c=>c.id===id).pillars;
 return analyzeNatalContext({saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))}});
};
const roots=(r,p)=>r.rootEvidence.find(x=>x.position===p).matches;
const substantial=(r,p)=>roots(r,p).filter(x=>x.role!=='residual').map(x=>x.position+':'+x.stem).sort();
test('Liu: exact and same-element roots retain distinct identities',()=>{
 const r=run('zp-3750-10');
 assert.deepEqual(substantial(r,'month'),['month:신','year:신']);
 assert.deepEqual(substantial(r,'hour'),['day:을','hour:갑']);
 assert.equal(roots(r,'hour').find(x=>x.stem==='갑'&&x.position==='hour').match,'same-element');
 assert.deepEqual(substantial(r,'day'),[]);
 assert.equal(roots(r,'day')[0].role,'residual');
});
test('Chang: two resources share one substantial physical root',()=>{
 const r=run('zp-3750-06');
 for(const p of ['year','month'])assert.deepEqual(substantial(r,p),['day:신']);
 assert.equal(new Set([...substantial(r,'year'),...substantial(r,'month')]).size,1);
 assert.deepEqual(roots(r,'day'),[]);
 assert.equal(r.month.principalTenGod,'식신');
});
test('Jia: two killings share two substantial roots, not four',()=>{
 const r=run('zp-3756-04');
 for(const p of ['year','hour'])assert.deepEqual(substantial(r,p),['hour:갑','year:갑']);
 assert.equal(new Set([...substantial(r,'year'),...substantial(r,'hour')]).size,2);
 assert.deepEqual(substantial(r,'month'),['day:경']);
 assert.equal(r.month.principalTenGod,'정인');
});
test('partial charts omit hour projections and roots without asserting absence of force',()=>{
 for(const id of ['zp-3750-10','zp-3750-06','zp-3756-04']){
  const r=run(id,true);assert.equal(r.completeHour,false);
  assert.ok(r.rootEvidence.every(x=>x.position!=='hour'&&x.matches.every(m=>m.position!=='hour')));
  assert.ok(r.projectionEvidence.every(x=>x.position!=='hour'&&x.matches.every(m=>m.position!=='hour')));
 }
});
