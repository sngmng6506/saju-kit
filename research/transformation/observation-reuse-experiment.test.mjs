import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {summarizeSamples} from '../../scripts/lib/library-metrics.mjs';
import {predictOperationalTransformationV5 as original} from './operational-policy-v5.mjs';
import {withObservationReuseExperiment} from './observation-reuse-experiment.mjs';
const profiles=[
 ['genuine',['戊寅','乙卯','丁未','壬寅']],
 ['external-disagreement',['庚辰','己丑','甲子','乙亥']],
 ['conflict',['辛亥','庚子','丙寅','壬辰']],
 ['group',['壬寅','丁未','丙申','丁酉']],
 ['two-by-two',['壬寅','丁未','壬子','丁未']],
 ['none',['甲子','丙寅','戊辰','庚申']],
 ['partial',['戊寅','乙卯','丁未','壬寅'],true]
].map(([id,p,partial])=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;return {id,saju};});
test('request-local observation reuse experiment preserves exact v5 outputs and counts native executions',async()=>{
 await withObservationReuseExperiment(({run})=>{
  for(const {id,saju} of profiles){
   const before=structuredClone(saju),reference=original({saju}),a=run(saju,{reuse:false}),b=run(saju);
   assert.deepEqual(a.result,reference,id+' redirected baseline parity');
   assert.deepEqual(b.result,reference,id+' shared observation parity');
   assert.deepEqual(a.counts,{invocations:5,nativeCalls:5},id);
   assert.deepEqual(b.counts,{invocations:5,nativeCalls:1},id);
   assert.deepEqual(saju,before,id+' input mutation');
  }
 });
});
test('request scopes are isolated even after exceptions and nested request attempts',async()=>{
 await withObservationReuseExperiment(({run,runRequest})=>{
  const a=profiles[0].saju,b=profiles[1].saju;
  assert.throws(()=>runRequest(a,()=>{throw Error('synthetic failure');}),/synthetic failure/);
  assert.throws(()=>runRequest(a,()=>run(b)),/nested request/);
  for(const saju of [a,b,a]){const r=run(saju);assert.equal(r.counts.nativeCalls,1);assert.deepEqual(r.result,original({saju}));}
 });
});
test('controlled paired timings compare identical frozen policy with and without observation reuse',async()=>{
 await withObservationReuseExperiment(({run})=>{
  const rows=[];
  for(const {id,saju} of profiles){
   const expected=original({saju});
   for(const reuse of [false,true])assert.deepEqual(run(saju,{reuse}).result,expected);
   const baseline=[],shared=[];
   for(let i=0;i<3;i++)for(const reuse of i%2?[true,false]:[false,true]){
    const t=performance.now(),r=run(saju,{reuse});(reuse?shared:baseline).push(performance.now()-t);
    assert.deepEqual(r.result,expected,id);
   }
   rows.push({id,baseline:summarizeSamples(baseline),shared:summarizeSamples(shared),baselineSamplesMs:baseline,sharedSamplesMs:shared});
  }
  console.log('OBSERVATION_REUSE_EXPERIMENT '+JSON.stringify({node:process.version,platform:process.platform,measurement:'paired-warm-sync-temporary-module-import-redirection-not-production',rows,baseline:summarizeSamples(rows.flatMap(r=>r.baselineSamplesMs)),shared:summarizeSamples(rows.flatMap(r=>r.sharedSamplesMs))}));
 });
});
