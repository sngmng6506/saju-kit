import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateV5Corpus,replayFreshV5,FROZEN_V5} from './v5-evaluation-contract.mjs';
const d=JSON.parse(readFileSync(new URL('./modern-holdout-v5.json',import.meta.url),'utf8'));
test('modern new-lineage corpus frozen before predictions, canonical scope only',()=>{
 const r=validateV5Corpus(d);
 assert.equal(d.frozenPolicyCommit,FROZEN_V5);
 assert.equal(d.cases.length,13);
 assert.equal(r.eligible.length,10);
 assert.equal(r.eligible.filter(x=>x.formation==='transformed').length,3);
 assert.equal(r.eligible.filter(x=>x.formation==='not-transformed').length,7);
 assert.ok(r.eligible.every(x=>x.scope==='candidate'&&x.quality===null));
 assert.deepEqual(r.excluded.map(x=>[x.id,x.reason]),[['N01','near-exposed'],['N06','unclear-or-unsupported-label'],['N17','unclear-or-unsupported-label']]);
});
test('frozen v5 modern text replay reports both formation classes and no quality claim',()=>{
 const r=replayFreshV5(d);
 const {source,...expected}=JSON.parse(readFileSync(new URL('./frozen-v5-modern-snapshot.json',import.meta.url),'utf8'));
 assert.deepEqual(r,expected);
 console.log('MODERN_HOLDOUT_V5 '+JSON.stringify(r));
 assert.equal(r.rows.length,10);
 assert.equal(r.metrics.candidate.formation.eligible,10);
 assert.equal(r.metrics.candidate.byReference.transformed.eligible,3);
 assert.equal(r.metrics.candidate.byReference['not-transformed'].eligible,7);
 assert.equal(r.metrics.candidate.quality.eligible,0);
 assert.equal(r.metrics['pair-group'].formation.eligible,0);
 assert.equal(r.empiricalAccuracy,null);
 for(const s of [r.metrics.candidate.formation,r.previousMetrics.candidate.formation]){assert.equal(s.predicted+s.abstained,s.eligible);assert.equal(s.agreed+s.disagreed,s.predicted);}
});
test('reference-label mutation leaves both version predictions invariant',()=>{
 const changed=structuredClone(d);
 changed.cases.find(x=>x.id==='N02').formation='transformed';
 const a=replayFreshV5(d),b=replayFreshV5(changed);
 assert.deepEqual(a.rows.map(x=>[x.id,x.prediction,x.previous]),b.rows.map(x=>[x.id,x.prediction,x.previous]));
});
