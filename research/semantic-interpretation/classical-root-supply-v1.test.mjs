import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';
import {observeGroundedSupply} from '../../src/features/pattern/outcome-grounded-supply.js';

const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8')).cases;
function build(id,complete=true){
 const ps=cases.find(c=>c.id===id).pillars;
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,!complete&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))};
 const stemForce=analyzeStemForceEvidence({saju}),prior={completeHour:complete,stemForce,relativeForce:observeRelativeForce(stemForce)};
 const root=observeRootContext(prior,analyzeFormationEvidence({saju}));
 const supply=observeGroundedSupply(prior,root);
 assert.equal(root.status,complete?'diagnostic':'partial');
 assert.equal(supply.status,root.status);
 assert.equal(supply.effectiveSupply,null);
 return {root,supply,prior};
}
function checkLocal(supply,from,to,expectedRoots){
 const recipient=supply.occurrences.find(x=>x.id==='visible:'+to);
 const path=recipient.paths.find(p=>p.donor.nodeId===from+':stem');
 assert.ok(path);
 assert.deepEqual([...path.donor.contestedRootIds].sort(),[...expectedRoots].sort());
 assert.deepEqual(path.donor.groundedRootIds,[]);
 assert.equal(path.donor.state,'context-review');
 assert.equal(path.upstream,'unresolved');
 assert.equal(path.readiness,'context-review');
 assert.ok(path.concerns.includes('donor-supply-not-established'));
 assert.ok(!recipient.groundedPathIds.includes(path.id));
 assert.ok(!recipient.screenedPathIds.includes(path.id));
 assert.equal(path.effectiveSupply,null);
 const action=supply.actions.find(e=>e.from==='visible:'+from&&e.to==='visible:'+to&&e.kind==='generate');
 assert.ok(action);assert.notEqual(action.sourceBasis,'direct-root-observed');
 assert.equal(action.effective,null);
 return action;
}
test('Liu food to wealth: exact contested roots do not ground the local donor',()=>{
 const {supply}=build('zp-3750-10');
 const a=checkLocal(supply,'month','year',['hidden:year:신','hidden:month:신']);
 assert.equal(a.generationScreen,'unresolved');
});
test('Chang resource to day: contested shared root remains a review obligation',()=>{
 const {supply}=build('zp-3750-06');
 const a=checkLocal(supply,'month','day',['hidden:day:신']);
 assert.equal(a.generationScreen,'unresolved');
});
test('Jia food control retains literal edges without generation or efficacy promotion',()=>{
 const {supply}=build('zp-3756-04');
 const food=supply.occurrences.find(x=>x.id==='visible:month');
 assert.equal(food.directRoot.state,null);
 for(const to of ['visible:year','visible:hour']){
  const e=supply.actions.find(e=>e.from===food.id&&e.to===to&&e.kind==='control');
  assert.ok(e);assert.notEqual(e.sourceBasis,'direct-root-observed');
  assert.equal(e.generationScreen,'unresolved');assert.equal(e.effective,null);
 }
});
test('contested root cannot be relabeled absent without violating supply contract',()=>{
 const {root,prior}=build('zp-3750-06');
 const changed=structuredClone(root);
 changed.occurrences.find(x=>x.id==='visible:month').rootAxes.anySubstantial=false;
 assert.equal(observeGroundedSupply(prior,changed).status,'invalid-evidence');
});
test('partial charts retain no screened generation or effective supply',()=>{
 for(const id of ['zp-3750-10','zp-3750-06','zp-3756-04']){
  const {supply}=build(id,false);
  assert.ok(supply.occurrences.every(x=>!x.screenedPathIds.length&&x.effectiveSupply===null));
  assert.ok(supply.actions.every(e=>e.sourceBasis==='partial'&&e.generationScreen==='unresolved'&&e.effective===null));
 }
});
