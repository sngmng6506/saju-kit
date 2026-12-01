import test from 'node:test';
import assert from 'node:assert/strict';
import {V4_POLICY_CANDIDATE,extractLiteralCharts,exposedV4,validateV4Corpus,replayFreshV4} from './v4-evaluation-contract.mjs';
import {reviewPairAllocation} from './pair-allocation.mjs';
import {reconcileV4Group} from './operational-policy-v4.mjs';
test('literal fixture scanner normalizes Chinese and Korean arrays and strings, excluding invalid parity',()=>{
 const p=['甲子','丁卯','壬辰','辛亥'];
 const code="const a=['甲子','丁卯','壬辰','辛亥'];const b=['갑자','정묘','임진','신해'];const c='甲子 丁卯 壬辰 辛亥';const bad=['甲丑','丁卯','壬辰','辛亥'];";
 assert.deepEqual(extractLiteralCharts(code),[p]);
});
test('v4 exposure inventory includes all Wei records and literal perturbations',()=>{
 const x=exposedV4();
 assert.ok(x.some(r=>r.id==='K15'));assert.ok(x.some(r=>r.id.startsWith('fixture:wei-competition-policy.test.mjs:')&&r.pillars.join(' ')==='己丑 辛亥 丙午 辛卯'));
 const unique=new Set(x.map(r=>r.pillars.join(' ')));assert.ok(unique.size>52);
 console.log('V4_EXPOSURE_INVENTORY '+JSON.stringify({records:x.length,uniqueCharts:unique.size,rows:x}));
});
const make=(patch={})=>({version:'transformation-textual-holdout-v4',frozenPolicyCommit:V4_POLICY_CANDIDATE,sources:{synthetic:{lineage:'synthetic-contract-only',chapter:'test',witnesses:['https://example.invalid/a','https://example.invalid/b']}},cases:[{id:'S',sourceId:'synthetic',pillars:['甲子','甲戌','己卯','己巳'],target:'earth',candidateIds:['year:day','year:hour','month:day','month:hour'],scope:'pair-group',certainty:'explicit',formation:'not-transformed',quality:null,anchor:'synthetic',note:'not classical evidence',transcriptionStatus:'agreed',exclusion:null,...patch}]});
test('v4 corpus requires policy identity and canonical group',()=>{
 assert.equal(validateV4Corpus(make(),{exposed:[]}).eligible.length,1);
 assert.throws(()=>validateV4Corpus({...make(),frozenPolicyCommit:'other'},{exposed:[]}),/policy scope/);
 assert.throws(()=>validateV4Corpus(make({candidateIds:['year:day','year:hour']}),{exposed:[]}),/canonical component/);
});
test('prior exposure rejects exact or near fixtures regardless of explicit label',()=>{
 const d=make({exclusion:'near-exposed'});
 assert.equal(validateV4Corpus(d,{exposed:[{id:'known',pillars:['甲子','甲戌','己卯','己未']}]}).excluded[0].reason,'near-exposed');
});
test('excluded chart does not execute policy; empty denominators remain null',()=>{
 const r=replayFreshV4(make({transcriptionStatus:'disputed',exclusion:'transcription-disputed'}));
 assert.equal(r.rows.length,0);assert.equal(r.metrics.candidate.formation.coverage,null);assert.equal(r.metrics['pair-group'].formation.agreementGivenPrediction,null);assert.equal(r.empiricalAccuracy,null);
});
test('group reconciliation uses candidate identity independently of input ordering',()=>{
 const g=reviewPairAllocation(['경','을','계','을']).groups[0];
 const rows=[{candidateId:'year:month',prediction:{formation:'not-transformed',quality:null}},{candidateId:'year:hour',prediction:{formation:null,quality:null}}];
 const claims=[{id:'a',sourceId:'a',scope:'pair-group-existential',candidateIds:g.candidateIds,value:'transformed'}];
 const a=reconcileV4Group(g,rows,claims,{completeHour:true}),b=reconcileV4Group(g,[...rows].reverse(),claims,{completeHour:true});
 assert.deepEqual(a,b);assert.equal(a.candidates.find(c=>c.candidateId==='year:month').prediction.formation,'not-transformed');assert.equal(a.candidates.find(c=>c.candidateId==='year:hour').prediction.formation,null);
});
