import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {READING_ESTIMATE_SOURCES} from '../src/features/service/reading-estimates-v1.js';
// 丁丑 丙午 辛丑 壬辰: native strength and useful element stay unresolved.
const birth={y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const at=m=>({y:2027,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'});
const base={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남'};
const run=(extra={})=>analyzeComprehensiveChart({...base,...extra,includeReadingEstimates:true});
test('strength estimate exposes the hybrid score without overwriting the native verdict',()=>{
 const r=run(),e=r.modules.readingEstimates;
 assert.equal(r.modules.unified.natal.packet.judgment.strength?.direction??null,null);
 assert.deepEqual(e.strength.range,{min:39,max:46});
 assert.equal(e.strength.score,42.5);assert.equal(e.strength.band,'weak-leaning');
 assert.deepEqual(e.strength.rangeBands,['weak-leaning','balanced']);
 assert.equal(e.strength.confirmed,false);assert.equal(e.selectionAuthority,false);
});
test('one pick per method with sources and an editorial tally',()=>{
 const u=run().modules.readingEstimates.useful;
 assert.deepEqual(Object.fromEntries(Object.entries(u.methods).map(([k,v])=>[k,v.element])),{balance:'earth',climate:'water',mediation:'earth',remedy:'earth',pattern:'earth'});
 assert.equal(u.methods.remedy.disease.group,'officer');
 assert.deepEqual(u.methods.pattern.sourceIds,['killing-heavy-body-light-resource']);
 assert.deepEqual(u.leading,{element:'earth',group:'resource',methods:['balance','mediation','remedy','pattern'],of:5});
 assert.equal(u.selection,'editorial-tally-not-a-vote');assert.equal(u.confirmed,false);
 const ids=new Set(READING_ESTIMATE_SOURCES.map(s=>s.id));
 for(const v of Object.values(u.methods))for(const id of v.sourceIds??[])assert.ok(ids.has(id),id);
});
test('formation transitions follow routes, keep day-layer routes apart and flag change reviews',()=>{
 const e=run({targets:[at(3),at(4),at(9),at(12)]}).modules.readingEstimates;
 const killing=f=>f.candidates.find(c=>c.candidateId==='ordinary:principal:정');
 const [mar,apr,sep,dec]=e.frames.map(killing);
 assert.equal(mar.state,'reinforced');assert.ok(mar.support.layered.includes('killing-food@wolun'));
 assert.equal(apr.state,'contested');assert.ok(apr.damage.layered.includes('killing-wealth@wolun'));
 assert.equal(sep.state,'contested');
 assert.deepEqual(sep.changeReview.map(c=>[c.stem,c.family,c.layer]),[['기','resource','wolun']]);
 assert.equal(dec.state,'reinforced');assert.ok(dec.damage.dayOnly.length>0);
 assert.deepEqual(dec.monthCommandClashLayers,['wolun']);
 for(const f of e.frames)for(const c of f.candidates)assert.equal(c.actualTransition,null);
 const huaqi=e.frames[0].candidates.find(c=>c.family==='huaqi');
 assert.equal(huaqi.state,'contested');assert.deepEqual(huaqi.supportLayers,['daeun','wolun']);assert.ok(huaqi.disruptionLayers.includes('seun'));
});
test('opt-in, dependencies and restricted basis',()=>{
 const legacy=analyzeComprehensiveChart({...base,targets:[at(3)]});
 assert.equal(legacy.modules.readingEstimates,undefined);assert.equal(legacy.modules.touqingReview,undefined);
 const r=run({targets:[at(3)]});
 assert.ok(r.modules.interpretationConditionReview&&r.modules.touqingReview);
 assert.equal(r.moduleStatuses.readingEstimates,'estimate');
 assert.equal(run().modules.touqingReview,undefined);
 assert.throws(()=>run({includeInterpretationConditionReview:false}));
 assert.throws(()=>run({targets:[at(3)],includeTouqingReview:false}));
 assert.throws(()=>analyzeComprehensiveChart({...base,includeReadingEstimates:'yes'}));
 const p=run({birthBasis:'provisional-chart',targets:[at(3)]}).modules.readingEstimates;
 assert.equal(p.status,'restricted');assert.equal(p.strength,null);assert.deepEqual(p.frames,[]);
});
