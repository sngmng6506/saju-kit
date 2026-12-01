import test from 'node:test';
import assert from 'node:assert/strict';
import {loadClassicalDevelopment,validateClassicalDevelopment,replayClassicalDevelopment,replayClassicalCase} from './classical-development-replay.mjs';
const data=loadClassicalDevelopment(),byId=id=>data.cases.find(c=>c.id===id);
test('classical corpus preserves source provenance and separates label axes',()=>{
 assert.equal(validateClassicalDevelopment(data),data);
 assert.equal(data.cases.length,15);
 assert.equal(byId('F04').sourceReading.certainty,'ambiguous');
 assert.equal(byId('F05').sourceReading.formation,'transformed');
 assert.equal(byId('F05').sourceReading.quality,null);
 assert.equal(byId('G02').sourceReading.formation,'transformed');
 assert.equal(byId('G02').sourceReading.quality,null);
 assert.equal(byId('F01').sourceReading.scope,'chart');
 assert.equal(byId('G03').sourceReading.scope,'pair-group');
});
test('native classical replay: no labels or motifs supplied as assumptions',()=>{
 const report=replayClassicalDevelopment(data);
 console.log('CLASSICAL_V2_SUMMARY '+JSON.stringify(report.summary));
 assert.equal(report.summary.total,15);
 assert.equal(report.summary.candidateRefs,19);
 assert.equal(report.summary.allFormationAbstained,15);
 assert.equal(report.summary.allQualityAbstained,15);
 assert.equal(report.summary.independentGold,0);
 assert.equal(report.summary.accuracy,null);
 assert.equal(report.summary.genuineWithLiteralMismatch,3);
 assert.ok(report.rows.every(r=>r.comparison==='descriptive-only'));
 const a=report.rows.find(r=>r.id==='G01'),b=report.rows.find(r=>r.id==='G02');
 assert.equal(a.candidates[0].includesDay,false);assert.equal(b.candidates[0].includesDay,false);
 assert.equal(a.sourceReading.formation,'not-transformed');assert.equal(b.sourceReading.formation,'transformed');
});
test('changing reference labels and annotations does not alter candidate analysis',()=>{
 const f=structuredClone(byId('G01')),a=replayClassicalCase(f);
 f.sourceReading.formation='transformed';f.annotations=['fabricated annotation'];f.legacyLabel='other';
 const b=replayClassicalCase(f);assert.deepEqual(a.candidates,b.candidates);
});
for(const [name,mutate] of [
 ['duplicate chart',f=>f.cases.push({...f.cases[0],id:'duplicate'})],
 ['duplicate case',f=>f.cases.push(f.cases[0])],
 ['independent gold promotion',f=>f.cases[0].independentGold=true],
 ['ambiguous classification',f=>f.cases.find(x=>x.id==='F04').sourceReading.quality='jiahua'],
 ['unfounded quality on non-transformation',f=>f.cases.find(x=>x.id==='G01').sourceReading.quality='genuine'],
 ['group collapsed into candidate',f=>f.cases.find(x=>x.id==='G03').sourceReading.scope='candidate'],
 ['invalid stem branch parity',f=>f.cases[0].pillars[0]='甲丑'],
 ['missing witness',f=>f.sources['hua-xiang'].witnesses.pop()]
])test(name+' rejected',()=>{const f=structuredClone(data);mutate(f);assert.throws(()=>validateClassicalDevelopment(f));});
test('group candidate omissions rejected by native replay',()=>{const f=structuredClone(byId('G03'));f.candidateIds.pop();assert.throws(()=>replayClassicalCase(f),/group scope mismatch/);});
test('candidate target mismatch rejected by native replay',()=>{const f=structuredClone(byId('G01'));f.target='wood';assert.throws(()=>replayClassicalCase(f),/candidate mismatch/);});
