import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FROZEN_V3,exposedV3,validateV3Corpus,replayExposedV3,replayFreshV3} from './v3-evaluation-contract.mjs';
const frozen=JSON.parse(readFileSync(new URL('./frozen-v3-exposed-snapshot.json',import.meta.url),'utf8'));
test('v3 complete exposed replay matches observed CI snapshot',()=>{
 assert.equal(frozen.source.commit,FROZEN_V3);
 assert.deepEqual(replayExposedV3(),{rows:frozen.rows,metrics:frozen.metrics});
});
const make=(patch={})=>({version:'transformation-textual-holdout-v3',frozenPolicyCommit:FROZEN_V3,sources:{synthetic:{lineage:'synthetic-contract-only',chapter:'test',witnesses:['https://example.invalid/a','https://example.invalid/b']}},cases:[{id:'S',sourceId:'synthetic',pillars:['甲子','甲戌','己卯','己巳'],target:'earth',candidateIds:['year:day','year:hour','month:day','month:hour'],scope:'pair-group',certainty:'explicit',formation:'not-transformed',quality:null,anchor:'synthetic',note:'contract test, not evidence',transcriptionStatus:'agreed',exclusion:null,...patch}]});
const validate=d=>validateV3Corpus(d,{exposed:[]});
test('connected two by two group is valid without a common shared stem',()=>assert.equal(validate(make()).eligible.length,1));
test('partial component and wrong target rejected',()=>{assert.throws(()=>validate(make({candidateIds:['year:day','year:hour']})),/canonical component/);assert.throws(()=>validate(make({target:'metal'})),/canonical component/);});
test('disputed transcription excluded even with explicit label',()=>assert.equal(validate(make({transcriptionStatus:'disputed',exclusion:'transcription-disputed'})).eligible.length,0));
test('prior exposure includes every collected v1 v2 case and known synthetic fixtures',()=>{
 const e=exposedV3();assert.equal(e.length,52);assert.ok(e.some(x=>x.id==='J07'));
 const d=make({exclusion:'near-exposed'});assert.equal(validateV3Corpus(d,{exposed:[{id:'near',pillars:['甲子','甲戌','己卯','己未']}]}).excluded[0].reason,'near-exposed');
});
test('quality-only group cannot be scored as an individual quality label',()=>assert.equal(validate(make({formation:null,quality:'jiahua',exclusion:'unclear-or-unsupported-label'})).eligible.length,0));
test('unknown label and invalid freeze fail closed',()=>{assert.throws(()=>validate(make({formation:'maybe'})));const d=make();d.frozenPolicyCommit='other';assert.throws(()=>validate(d));});
test('fresh evaluator never predicts excluded charts and keeps empty denominators null',()=>{
 const d=make({transcriptionStatus:'disputed',exclusion:'transcription-disputed'});
 const r=replayFreshV3(d);assert.equal(r.rows.length,0);assert.equal(r.metrics.candidate.formation.coverage,null);assert.equal(r.metrics['pair-group'].formation.agreementGivenPrediction,null);assert.equal(r.empiricalAccuracy,null);
});
