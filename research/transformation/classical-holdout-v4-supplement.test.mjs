import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateV4Corpus,replayFreshV4} from './v4-evaluation-contract.mjs';
const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const initial=load('./classical-holdout-v4.json');
const extra=load('./classical-holdout-v4-supplement.json');
test('first fresh v4 replay remains identical to successful CI archive',()=>{
 const {source,...expected}=load('./frozen-v4-fresh-snapshot.json');
 assert.equal(source.pass,928);assert.equal(source.fail,0);
 assert.deepEqual(replayFreshV4(initial),expected);
});
test('supplementary labels are scope-separated, fixed and not near the first batch',()=>{
 const r=validateV4Corpus(extra);
 assert.deepEqual(r.eligible.map(x=>x.id),['M01','M02']);
 assert.deepEqual(r.excluded.map(x=>x.reason),['transcription-disputed','unclear-or-unsupported-label']);
 for(const a of extra.cases)for(const b of initial.cases)assert.ok(a.pillars.filter((p,i)=>p!==b.pillars[i]).length>1);
 assert.equal(r.eligible[0].formation,'not-transformed');
 assert.equal(r.eligible[1].formation,null);assert.equal(r.eligible[1].quality,'jiahua');
});
test('supplemental v4 replay reports only explicitly labelled axes',()=>{
 const r=replayFreshV4(extra);
 const {source,...expected}=load('./frozen-v4-supplement-snapshot.json');
 assert.deepEqual(r,expected);
 console.log('TEXTUAL_HOLDOUT_V4_SUPPLEMENT '+JSON.stringify(r));
 assert.equal(r.rows.length,2);
 assert.equal(r.metrics.candidate.formation.eligible,1);
 assert.equal(r.metrics.candidate.quality.eligible,1);
 assert.equal(r.metrics['pair-group'].formation.eligible,0);
 assert.equal(r.empiricalAccuracy,null);
 for(const a of Object.values(r.metrics))for(const m of Object.values(a)){
  assert.equal(m.eligible,m.predicted+m.abstained);assert.equal(m.predicted,m.agreed+m.disagreed);
 }
});
