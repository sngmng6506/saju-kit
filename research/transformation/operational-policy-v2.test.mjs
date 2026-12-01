import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout,validateTextualHoldout} from './classical-holdout-replay.mjs';
import {predictOperationalTransformation as v1} from './operational-policy.mjs';
import {predictOperationalTransformationV2 as v2,reconcileOperationalReadings} from './operational-policy-v2.mjs';
const holdout=loadTextualHoldout(),dev=loadClassicalDevelopment();
const entry=id=>[...holdout.cases,...dev.cases].find(c=>c.id===id);
const run=(id,partial=false)=>{const c=entry(id),saju=chartFromReference(c.pillars);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=v2({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.actualTransformation,null);assert.equal(r.decisionAuthority,false);return r;};
const selected=id=>run(id).reviews.find(c=>c.candidateId===entry(id).candidateIds[0]);
test('conflict is abstention, never source priority or majority vote',()=>{
 const a={formation:'transformed',quality:'genuine'},b={formation:'not-transformed',quality:null};
 assert.deepEqual(reconcileOperationalReadings([a,a,b]),{formation:null,quality:null,formationConflict:true,qualityConflict:false});
 assert.deepEqual(reconcileOperationalReadings([a,{formation:'transformed',quality:'jiahua'}]),{formation:'transformed',quality:null,formationConflict:false,qualityConflict:true});
});
test('matched formation-only motif cannot assign quality',()=>{const r=selected('H06');assert.equal(r.prediction.formation,'transformed');assert.equal(r.prediction.quality,null);assert.equal(r.actualTransformation,null);});
test('target injury motif is distinct from failed literal reading',()=>{const r=selected('H08');assert.equal(r.prediction.formation,'not-transformed');assert.equal(r.prediction.quality,null);assert.ok(r.readings.some(x=>x.rules.includes('wood-month-sishen-metal-observation')));});
test('San Ming time and position motif does not require literal Chen',()=>{const r=selected('H10');assert.equal(r.prediction.formation,'transformed');assert.equal(r.prediction.quality,null);});
test('non-day Yi-Geng local retention motif has independent provenance',()=>{const r=selected('H14');assert.equal(r.prediction.formation,'not-transformed');assert.equal(r.prediction.quality,null);assert.ok(r.readings.some(x=>x.sourceId==='ren-yigeng-retention-injury-proxy-v1'&&x.formation==='not-transformed'));});
test('metal group rule uses explicit day/hour source scope',()=>{const r=v2({saju:chartFromReference(['丁巳','癸丑','乙酉','庚辰'])});assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));const c=r.reviews.find(x=>x.candidateId==='day:hour');assert.ok(c.readings.some(x=>x.sourceId==='shenfeng-yigeng-metal-group-v1'&&x.formation==='transformed'));});
test('partial scope never yields a categorical prediction',()=>{for(const id of ['H06','H08','H10','H14','G01'])assert.ok(run(id,true).reviews.every(x=>x.prediction.formation===null&&x.prediction.quality===null));});
test('candidate groups are represented without assigning a shared stem',()=>{const r=run('F01');assert.ok(r.candidateGroups.length);assert.ok(r.candidateGroups.every(g=>g.selectedCandidateId===null&&g.formation===null&&g.quality===null&&g.candidatePredictions.length===g.candidateIds.length));});
test('v1 remains an exact provenance-preserving prefix',()=>{for(const id of ['T03','G01','G02','H08','F01']){const p=v1({saju:chartFromReference(entry(id).pillars)}),r=run(id);for(const c of r.reviews)assert.deepEqual(c.readings.slice(0,2),p.reviews.find(x=>x.candidateId===c.candidateId).readings);}});
test('replay both exposed corpora without claiming an independent evaluation',()=>{
 const rows=[];
 for(const c of [...dev.cases,...validateTextualHoldout(holdout).eligible]){
  const r=run(c.id);
  const eligible=c.sourceReading.certainty==='explicit'&&c.sourceReading.scope==='candidate'&&c.candidateIds.length===1;
  const p=eligible?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  rows.push({id:c.id,eligible,reference:c.sourceReading.formation,qualityReference:c.sourceReading.quality,prediction:p?.prediction??null,conflict:p?.formationConflict??null,active:p?.readings.filter(x=>x.formation!==null).map(x=>x.sourceId)??[]});
 }
 const summary=xs=>{const es=xs.filter(x=>x.eligible&&x.reference!==null),ps=es.filter(x=>x.prediction?.formation!==null);return {eligible:es.length,predicted:ps.length,agreed:ps.filter(x=>x.reference===x.prediction.formation).length,abstained:es.length-ps.length,disagreed:ps.filter(x=>x.reference!==x.prediction.formation).length};};
 console.log('OPERATIONAL_V2 '+JSON.stringify({scope:'development-exposed-including-retired-v1-evaluation',development:summary(rows.slice(0,15)),retiredEvaluation:summary(rows.slice(15)),rows}));
 assert.equal(rows.length,20);
});

test('removing the named target injury context does not preserve the negative prediction',()=>{
 const r=v2({saju:chartFromReference(['甲子','丁卯','壬寅','乙巳'])});
 assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
 const c=r.reviews.find(x=>x.candidateId==='month:day'),reading=c.readings.find(x=>x.sourceId==='shenfeng-dingren-sishen-injury-proxy-v1');
 assert.equal(reading.formation,null);assert.equal(reading.conditions.find(x=>x.predicate==='si-and-shen-observed').state,false);assert.equal(c.prediction.formation,null);
});
test('removing the named seasonal condition disables the San Ming proxy',()=>{
 const r=v2({saju:chartFromReference(['甲戌','甲子','癸巳','戊午'])});
 assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
 const c=r.reviews.find(x=>x.candidateId==='day:hour'),reading=c.readings.find(x=>x.sourceId==='sanming-wugui-time-position-proxy-v1');
 assert.equal(reading.formation,null);assert.equal(reading.conditions.find(x=>x.predicate==='yin-month').state,false);
});
test('removing visible fire disables the Ren retention-injury proxy',()=>{
 const r=v2({saju:chartFromReference(['乙未','庚辰','戊辰','壬辰'])});
 assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
 const c=r.reviews.find(x=>x.candidateId==='year:month'),reading=c.readings.find(x=>x.sourceId==='ren-yigeng-retention-injury-proxy-v1');
 assert.equal(reading.formation,null);assert.equal(reading.conditions.find(x=>x.predicate==='visible-fire-controller').state,false);
});
test('incomplete metal group and original wood principal do not satisfy the restricted reading',()=>{
 const r=v2({saju:chartFromReference(['丁巳','癸丑','乙卯','庚辰'])});
 assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
 const c=r.reviews.find(x=>x.candidateId==='day:hour'),reading=c.readings.find(x=>x.sourceId==='shenfeng-yigeng-metal-group-v1');
 assert.equal(reading.formation,null);assert.equal(reading.conditions.find(x=>x.predicate==='complete-metal-three-harmony').state,false);assert.equal(reading.conditions.find(x=>x.predicate==='no-nonresidual-wood-slot').state,false);
});
