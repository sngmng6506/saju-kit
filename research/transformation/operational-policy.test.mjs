import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {predictOperationalTransformation as predict,evaluateOperationalCorpus,POLICY_VERSION} from './operational-policy.mjs';
const data=loadClassicalDevelopment();
const entry=id=>data.cases.find(c=>c.id===id);
const run=(pillars,partial=false)=>{
 const saju=chartFromReference(pillars);
 if(partial)saju.pillars.hour=null;
 const before=structuredClone(saju),r=predict({saju});
 assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 assert.equal(r.actualTransformation,null);assert.equal(r.decisionAuthority,false);
 return r;
};
const selected=id=>{const c=entry(id);return run(c.pillars).reviews.find(x=>x.candidateId===c.candidateIds[0]);};
test('literal match yields only an operational genuine prediction',()=>{const r=selected('T03');assert.deepEqual(r.prediction,{formation:'transformed',quality:'genuine'});assert.equal(r.actualTransformation,null);assert.equal(r.readings[0].kind,'restricted-textual-reading');});
test('literal mismatches are not non-transformation predictions',()=>{for(const id of ['T01','T04','T05'])assert.deepEqual(selected(id).prediction,{formation:null,quality:null});});
test('summer non-day proxy gives contrasting predictions without quality classification',()=>{
 for(const [id,expected] of [['G01','not-transformed'],['G02','transformed'],['G04','not-transformed']]){
  const r=selected(id);assert.deepEqual(r.prediction,{formation:expected,quality:null});assert.equal(r.includesDay,false);assert.equal(r.readings[1].kind,'development-proxy-hypothesis');assert.ok(r.readings[1].refs.length);
 }
});
test('same local proxy works at a different position without using case IDs',()=>{
 const r=run(['丙午','癸巳','庚午','戊辰']);
 // Nonadjacent non-day pair is intentionally out of scope.
 assert.deepEqual(r.reviews.find(x=>x.candidateId==='month:hour').prediction,{formation:null,quality:null});
 const x=run(['丙午','戊午','庚辰','癸巳']);
 assert.deepEqual(x.reviews.find(x=>x.candidateId==='month:hour').prediction,{formation:null,quality:null});
 const y=run(['癸巳','戊午','庚辰','丙午']);
 assert.equal(y.reviews.find(x=>x.candidateId==='year:month').prediction.formation,'transformed');
});
test('non-summer and non-day competition abstain',()=>{
 const a=run(['癸巳','戊子','丙午','壬辰']);
 assert.equal(a.reviews.find(x=>x.candidateId==='year:month').prediction.formation,null);
 const b=run(['癸巳','戊午','丙午','癸亥']);
 assert.equal(b.reviews.find(x=>x.candidateId==='year:month').prediction.formation,null);
});
test('unknown hour does not produce categorical predictions',()=>{
 for(const id of ['T03','G01','G02']){
  const r=run(entry(id).pillars,true);assert.ok(r.reviews.every(x=>x.prediction.formation===null&&x.prediction.quality===null));
 }
});
test('other local environment does not imply transformation or retention',()=>{
 const r=run(['癸卯','戊午','丙午','壬辰']);
 assert.equal(r.reviews.find(x=>x.candidateId==='year:month').prediction.formation,null);
});
test('development metrics separate eligibility, abstention and agreement',()=>{
 const result=evaluateOperationalCorpus(data,chartFromReference);
 assert.equal(result.version,POLICY_VERSION);
 assert.equal(result.empiricalAccuracy,null);
 assert.equal(result.formation.eligible,8);
 assert.equal(result.quality.eligible,5);
 assert.equal(result.formation.predicted,result.formation.agreed+result.formation.disagreed);
 assert.equal(result.formation.eligible,result.formation.predicted+result.formation.abstained);
 assert.equal(result.quality.eligible,result.quality.predicted+result.quality.abstained);
 console.log('OPERATIONAL_V1 '+JSON.stringify(result));
});
test('changing reference labels cannot change predictions',()=>{
 const f=structuredClone(data);
 f.cases.find(x=>x.id==='G01').sourceReading.formation='transformed';
 const a=evaluateOperationalCorpus(data,chartFromReference),b=evaluateOperationalCorpus(f,chartFromReference);
 assert.deepEqual(a.rows.map(x=>x.prediction),b.rows.map(x=>x.prediction));
 assert.equal(b.formation.disagreed,a.formation.disagreed+1);
});
