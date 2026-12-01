import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FROZEN_V5,frozenExposureV5,reproduceExposureV5,validateV5Corpus,summarizeV5,replayFreshV5} from './v5-evaluation-contract.mjs';
const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
test('v5 frozen source and data blobs unchanged',()=>{
 const m=load('./frozen-v5-source-manifest.json');assert.equal(m.policyCommit,FROZEN_V5);
 assert.ok(m.files.some(f=>f.path==='research/transformation/operational-policy-v5.mjs'));
 assert.ok(m.files.some(f=>f.path==='research/transformation/classical-holdout-v4-supplement.json'));
 assert.equal(new Set(m.files.map(f=>f.path)).size,m.files.length);
 for(const f of m.files){const b=readFileSync(new URL('../../'+f.path,import.meta.url));assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),f.blob,f.path);}
});
test('v5 exposure inventory reproduces all added source cases and static fixture literals',()=>{
 assert.deepEqual(reproduceExposureV5(),frozenExposureV5());
 const x=frozenExposureV5();for(const id of ['L05','L07','M01','M02','M03','M04'])assert.ok(x.some(r=>r.id===id));
 assert.ok(x.some(r=>r.id.startsWith('v5-fixture:xu-sufficiency-policy.test.mjs:')));
 console.log('V5_EXPOSURE_INVENTORY '+JSON.stringify({records:x.length,uniqueCharts:new Set(x.map(r=>r.pillars.join(' '))).size}));
});
test('verified exposed v5 snapshot has exact evidence totals',()=>{
 const r=load('./frozen-v5-exposed-snapshot.json');assert.equal(r.source.pass,963);assert.equal(r.source.fail,0);assert.equal(r.rows.length,64);
 assert.deepEqual([r.metrics.candidate.formation.agreed,r.metrics['pair-group'].formation.agreed,r.metrics.candidate.quality.agreed],[23,3,3]);
});
const synthetic=(cases)=>({version:'transformation-textual-holdout-v5',frozenPolicyCommit:FROZEN_V5,sources:{s:{lineage:'synthetic-contract-only',chapter:'test',witnesses:['https://example.invalid/a','https://example.invalid/b']}},cases});
const one={id:'S1',sourceId:'s',pillars:['甲子','丙寅','己卯','辛未'],target:'earth',candidateIds:['year:day'],scope:'candidate',certainty:'explicit',formation:'not-transformed',quality:null,anchor:'synthetic',note:'not classical evidence',transcriptionStatus:'agreed',exclusion:null};
test('v5 validates policy identity and rejects near duplicates within eligible batch',()=>{
 assert.equal(validateV5Corpus(synthetic([one]),{exposed:[]}).eligible.length,1);
 assert.throws(()=>validateV5Corpus({...synthetic([one]),frozenPolicyCommit:'old'},{exposed:[]}),/policy scope/);
 assert.throws(()=>validateV5Corpus(synthetic([one,{...one,id:'S2',pillars:['甲子','丙寅','己卯','辛酉']}]),{exposed:[]}),/near duplicate/);
});
test('v5 metrics separate positive, negative and quality denominators',()=>{
 const r=summarizeV5([{scope:'candidate',reference:{formation:'transformed',quality:null},prediction:{formation:'transformed',quality:null}},{scope:'candidate',reference:{formation:'not-transformed',quality:null},prediction:{formation:null,quality:null}},{scope:'candidate',reference:{formation:null,quality:'jiahua'},prediction:{formation:'transformed',quality:'jiahua'}}]);
 assert.equal(r.candidate.formation.eligible,2);assert.equal(r.candidate.byReference['not-transformed'].coverage,0);assert.equal(r.candidate.byReference.transformed.coverage,1);assert.equal(r.candidate.byReference.jiahua.agreed,1);assert.equal(r.candidate.byReference.genuine.coverage,null);
});
test('excluded-only source batch does not execute policy or claim empirical accuracy',()=>{
 const r=replayFreshV5(synthetic([{...one,transcriptionStatus:'disputed',exclusion:'transcription-disputed'}]));
 assert.equal(r.rows.length,0);assert.equal(r.metrics.candidate.formation.coverage,null);assert.equal(r.empiricalAccuracy,null);
});
