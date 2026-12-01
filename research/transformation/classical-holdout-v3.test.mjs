import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateV3Corpus,replayFreshV3,FROZEN_V3} from './v3-evaluation-contract.mjs';
const dataset=JSON.parse(readFileSync(new URL('./classical-holdout-v3.json',import.meta.url),'utf8'));
test('frozen third textual corpus preserves source eligibility and scope',()=>{
 const r=validateV3Corpus(dataset);
 assert.equal(dataset.frozenPolicyCommit,FROZEN_V3);
 assert.equal(dataset.cases.length,15);
 assert.deepEqual(r.eligible.map(c=>c.id),['K02','K03','K06','K07','K08','K09','K10','K11','K12','K13','K14']);
 assert.deepEqual(r.excluded.map(c=>c.id),['K01','K04','K05','K15']);
 assert.equal(r.eligible.filter(c=>c.scope==='pair-group').length,2);
 assert.ok(r.eligible.every(c=>c.quality===null));
});
test('evaluate frozen v3 once, with candidate and group metrics separate',()=>{
 const r=replayFreshV3(dataset);
 const archived=JSON.parse(readFileSync(new URL('./frozen-v3-fresh-snapshot.json',import.meta.url),'utf8'));
 const {source,...expected}=archived;assert.deepEqual(r,expected);
 console.log('TEXTUAL_HOLDOUT_V3 '+JSON.stringify(r));
 assert.equal(r.rows.length,11);
 assert.equal(r.metrics.candidate.formation.eligible,9);
 assert.equal(r.metrics['pair-group'].formation.eligible,2);
 for(const m of Object.values(r.metrics))for(const a of Object.values(m)){
  assert.equal(a.eligible,a.predicted+a.abstained);
  assert.equal(a.predicted,a.agreed+a.disagreed);
 }
 assert.equal(r.metrics.candidate.quality.coverage,null);
 assert.equal(r.metrics['pair-group'].quality.coverage,null);
 assert.equal(r.empiricalAccuracy,null);
});
test('label mutation cannot alter the predicted value',()=>{
 const d=structuredClone(dataset);d.cases.find(c=>c.id==='K03').formation='not-transformed';
 const x=replayFreshV3(dataset),y=replayFreshV3(d);
 assert.deepEqual(x.rows.map(r=>r.prediction),y.rows.map(r=>r.prediction));
});
