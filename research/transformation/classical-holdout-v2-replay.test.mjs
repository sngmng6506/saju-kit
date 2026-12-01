import test from 'node:test';
import assert from 'node:assert/strict';
import {loadHoldoutV2,validateHoldoutV2,replayHoldoutV2,exposedInventory} from './classical-holdout-v2-replay.mjs';
const d=loadHoldoutV2();
test('second label freeze preserves candidate and group scope',()=>{
 const r=validateHoldoutV2(d);
 assert.deepEqual(r.eligible.map(c=>c.id),['J01','J03','J04']);
 assert.equal(r.excluded.length,5);
 assert.ok(r.excluded.find(c=>c.id==='J07').nearExposedIds.includes('F05'));
 assert.equal(exposedInventory().length,40);
});
test('frozen policy evaluation reports group and individual metrics separately',()=>{
 const r=replayHoldoutV2(d);console.log('TEXTUAL_HOLDOUT_V2 '+JSON.stringify(r));
 assert.equal(r.metrics.candidate.formation.eligible,1);
 assert.equal(r.metrics['pair-group'].formation.eligible,2);
 for(const m of Object.values(r.metrics))for(const a of Object.values(m)){
  assert.equal(a.eligible,a.predicted+a.abstained);
  assert.equal(a.predicted,a.agreed+a.disagreed);
 }
 assert.equal(r.metrics.candidate.quality.coverage,null);
 assert.equal(r.metrics['pair-group'].quality.coverage,null);
 assert.equal(r.empiricalAccuracy,null);
});
test('label changes do not change predictions',()=>{
 const changed=structuredClone(d);changed.cases.find(c=>c.id==='J01').formation='transformed';changed.cases.find(c=>c.id==='J03').formation='transformed';
 assert.deepEqual(replayHoldoutV2(d).rows.map(r=>r.prediction),replayHoldoutV2(changed).rows.map(r=>r.prediction));
});
for(const [name,edit] of [
 ['near exposure admitted',x=>x.cases.find(c=>c.id==='J07').exclusion=null],
 ['unclear case admitted',x=>x.cases.find(c=>c.id==='J02').exclusion=null],
 ['group recast as one pair',x=>x.cases.find(c=>c.id==='J03').scope='candidate'],
 ['incomplete group',x=>x.cases.find(c=>c.id==='J03').candidateIds.pop()],
 ['wrong target',x=>x.cases.find(c=>c.id==='J01').target='wood'],
 ['wrong version',x=>x.frozenPolicyCommit='different']
])test(name+' rejected',()=>{const x=structuredClone(d);edit(x);assert.throws(()=>validateHoldoutV2(x));});
