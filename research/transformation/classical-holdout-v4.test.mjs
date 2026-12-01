import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateV4Corpus,replayFreshV4,V4_POLICY_CANDIDATE} from './v4-evaluation-contract.mjs';
const dataset=JSON.parse(readFileSync(new URL('./classical-holdout-v4.json',import.meta.url),'utf8'));
test('frozen v4 corpus retains source-first eligible and excluded records',()=>{
 const r=validateV4Corpus(dataset);
 assert.equal(dataset.frozenPolicyCommit,V4_POLICY_CANDIDATE);
 assert.equal(dataset.cases.length,8);
 assert.deepEqual(r.eligible.map(c=>c.id),['L01','L02','L03','L04','L07','L08']);
 assert.deepEqual(r.excluded.map(c=>c.id),['L05','L06']);
 assert.deepEqual(r.excluded.map(c=>c.reason),['unclear-or-unsupported-label','near-exposed']);
 assert.equal(r.eligible.filter(c=>c.scope==='pair-group').length,1);
 assert.equal(r.eligible.filter(c=>c.quality!==null).length,1);
});
test('evaluate frozen v4 without source-label input and report separate axes',()=>{
 const r=replayFreshV4(dataset);
 console.log('TEXTUAL_HOLDOUT_V4 '+JSON.stringify(r));
 assert.equal(r.rows.length,6);
 assert.equal(r.metrics.candidate.formation.eligible,5);
 assert.equal(r.metrics['pair-group'].formation.eligible,1);
 assert.equal(r.metrics.candidate.quality.eligible,1);
 for(const scope of Object.values(r.metrics))for(const m of Object.values(scope)){
  assert.equal(m.eligible,m.predicted+m.abstained);
  assert.equal(m.predicted,m.agreed+m.disagreed);
 }
 assert.equal(r.metrics['pair-group'].quality.coverage,null);
 assert.equal(r.empiricalAccuracy,null);
});
test('mutating reference labels cannot change native predictions',()=>{
 const changed=structuredClone(dataset);
 changed.cases.find(c=>c.id==='L01').formation='not-transformed';
 changed.cases.find(c=>c.id==='L01').quality='jiahua';
 const a=replayFreshV4(dataset),b=replayFreshV4(changed);
 assert.deepEqual(a.rows.map(r=>r.prediction),b.rows.map(r=>r.prediction));
});
