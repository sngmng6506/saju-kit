import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';

const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8')).cases;
function build(ps){
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))};
 const stemForce=analyzeStemForceEvidence({saju});
 const review=observeRootContext({completeHour:stemForce.completeHour,stemForce,relativeForce:observeRelativeForce(stemForce)},analyzeFormationEvidence({saju}));
 assert.equal(review.status,ps[3]?'diagnostic':'partial');
 assert.equal(review.rootEffectConfirmed,null);
 return review;
}
const run=id=>build(cases.find(c=>c.id===id).pillars);
const actor=(r,p)=>r.occurrences.find(x=>x.id==='visible:'+p);
function contested(r,p,ids){
 const a=actor(r,p);
 assert.deepEqual([...a.contestedRootIds].sort(),[...ids].sort());
 assert.deepEqual(a.uncontestedRootIds,[]);
 assert.equal(a.rootAxes.anySubstantial,null);
 assert.equal(a.rootPreservedConfirmed,null);
 for(const id of ids){
  const s=r.slots.find(x=>x.id===id);
  assert.equal(s.state,'clash-exposed');
  assert.ok(s.clashIds.length);
  assert.equal(s.effectiveRoot,null);
  assert.equal(s.independentSupplyConfirmed,null);
 }
}
test('Chang: shared resource root retained under two clash contacts',()=>{
 const r=run('zp-3750-06'),id='hidden:day:신';
 for(const p of ['year','month'])contested(r,p,[id]);
 const s=r.slots.find(x=>x.id===id);
 assert.equal(s.clashIds.length,2);
 assert.deepEqual([...s.exactProjectionIds].sort(),['visible:month','visible:year']);
});
test('Jia: both killing roots and food root retained as contested',()=>{
 const r=run('zp-3756-04');
 for(const p of ['year','hour'])contested(r,p,['hidden:year:갑','hidden:hour:갑']);
 contested(r,'month',['hidden:day:경']);
});
test('Liu: two food roots retain separate identities under clash',()=>{
 const r=run('zp-3750-10');
 contested(r,'month',['hidden:year:신','hidden:month:신']);
});
test('partial Chang: observed clash persists while preservation stays unresolved',()=>{
 const ps=cases.find(c=>c.id==='zp-3750-06').pillars;
 const r=build([...ps.slice(0,3),null]);
 for(const p of ['year','month'])contested(r,p,['hidden:day:신']);
 assert.ok(r.slots.every(s=>s.position!=='hour'));
});
