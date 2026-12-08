import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicTiming,analyzeDynamicPalace,DYNAMIC_TIMING_VERSION,DYNAMIC_PALACE_VERSION,DYNAMIC_CONTACT_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:DYNAMIC_TIMING_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts: exact maximal sampled runs and evidence closure',()=>{
 let count=0,unknown=0,segments=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeDynamicTiming({...opts,birth});
 for(const f of r.frames)assert.equal(new Set(f.rows.map(x=>x.id)).size,f.rows.length);
 assert.deepEqual(r.series.map(s=>s.id).sort(),[...new Set(r.frames.flatMap(f=>f.rows.map(q=>q.id)))].sort());
 for(const s of r.series){
 const expected=r.frames.map(f=>f.rows.some(q=>q.id===s.id)?'observed':r.completeHour?'not-observed':'unknown');
 assert.deepEqual(s.states,expected);unknown+=expected.filter(x=>x==='unknown').length;
 const observed=[];
 for(const run of s.runs){
 count++;assert.equal(run.sampleCount,run.lastIndex-run.firstIndex+1);assert.equal(run.continuousConfirmed,null);
 assert.notEqual(expected[run.firstIndex-1],'observed');assert.notEqual(expected[run.lastIndex+1],'observed');
 assert.equal(run.onset.kind,run.firstIndex===0?'left-censored':expected[run.firstIndex-1]==='unknown'?'unknown-boundary':'sample-bracket');
 assert.equal(run.end.kind,run.lastIndex===expected.length-1?'right-censored':expected[run.lastIndex+1]==='unknown'?'unknown-boundary':'sample-bracket');
 const indices=[];
 for(const seg of run.segments){segments++;for(let j=seg.firstIndex;j<=seg.lastIndex;j++){indices.push(j);assert.deepEqual(seg.minimalLayerSets,r.frames[j].rows.find(q=>q.id===s.id).minimalLayerSets);}}
 assert.deepEqual(indices,Array.from({length:run.sampleCount},(_,j)=>run.firstIndex+j));observed.push(...indices);
 }
 assert.deepEqual(observed,expected.flatMap((v,j)=>v==='observed'?[j]:[]));
 }
 }
 assert.ok(count>0&&unknown>0&&segments>0);
});
test('single sample, unavailable layers, previous API and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},input={...opts,birth,targets:[opts.targets[0]],transitLayers:['daeun','seun']};
 const r=analyzeDynamicTiming(input);
 assert.deepEqual(r.base,analyzeDynamicPalace({...input,policy:DYNAMIC_PALACE_VERSION}));
 assert.ok(r.series.every(s=>s.runs[0].onset.kind==='left-censored'&&s.runs[0].end.kind==='right-censored'));
 const q=analyzeDynamicTiming({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.series,[]);assert.ok(q.frames.every(f=>!f.rows.length));
 assert.throws(()=>analyzeDynamicTiming({...input,policy:'bad'}));
});
