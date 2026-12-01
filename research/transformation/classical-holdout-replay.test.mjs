import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTextualHoldout,validateTextualHoldout,replayTextualHoldout} from './classical-holdout-replay.mjs';
const data=loadTextualHoldout();
test('frozen labels and exclusions preserve the separately collected sample',()=>{
 const r=validateTextualHoldout(data);
 assert.deepEqual(r.eligible.map(c=>c.id),['H03','H06','H08','H10','H14']);
 assert.equal(r.excluded.length,9);
 assert.deepEqual(r.excluded.find(c=>c.id==='H12').nearDevelopmentIds,['G02']);
 assert.ok(r.excluded.find(c=>c.id==='H05').allReasons.includes('alternate-target'));
});
test('frozen v1 evaluates only candidate-level comparable labels',()=>{
 const r=replayTextualHoldout(data);
 console.log('TEXTUAL_HOLDOUT_V1 '+JSON.stringify(r));
 assert.equal(r.totalCollected,14);
 assert.equal(r.formation.eligible,5);
 assert.equal(r.formation.predicted+r.formation.abstained,5);
 assert.equal(r.formation.agreed+r.formation.disagreed,r.formation.predicted);
 assert.equal(r.quality.eligible,0);
 assert.equal(r.quality.coverage,null);
 assert.equal(r.empiricalAccuracy,null);
});
test('changing source labels changes comparison but not predictions',()=>{
 const x=structuredClone(data);
 x.cases.find(c=>c.id==='H03').sourceReading.formation='not-transformed';
 const a=replayTextualHoldout(data),b=replayTextualHoldout(x);
 assert.deepEqual(a.rows.map(c=>c.prediction),b.rows.map(c=>c.prediction));
});
for(const [name,mutate] of [
 ['near neighbor admitted',x=>x.cases.find(c=>c.id==='H12').exclusion=null],
 ['group admitted',x=>x.cases.find(c=>c.id==='H04').exclusion=null],
 ['alternative target admitted',x=>x.cases.find(c=>c.id==='H05').exclusion=null],
 ['unjustified exclusion',x=>x.cases.find(c=>c.id==='H03').exclusion='group-label'],
 ['changed frozen version',x=>x.frozenPolicyCommit='other'],
 ['duplicate chart',x=>x.cases.push({...x.cases[0],id:'duplicate'})]
])test(name+' rejected',()=>{const x=structuredClone(data);mutate(x);assert.throws(()=>validateTextualHoldout(x));});
