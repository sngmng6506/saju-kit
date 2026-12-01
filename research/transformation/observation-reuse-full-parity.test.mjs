import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {predictOperationalTransformationV5 as original} from './operational-policy-v5.mjs';
import {withObservationReuseExperiment} from './observation-reuse-experiment.mjs';
const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
const frozen=load('./frozen-v5-exposure.json');
const modern=load('./modern-holdout-v5.json');
const all=new Map();
for(const c of [...frozen.rows,...modern.cases]){
 const key=c.pillars.join(' ');
 if(!all.has(key))all.set(key,{pillars:c.pillars,ids:[]});
 all.get(key).ids.push(c.id);
}
const complete=[...all.values()];
const partialMap=new Map();
for(const c of complete){
 const key=c.pillars.slice(0,3).join(' ');
 if(!partialMap.has(key))partialMap.set(key,c);
}
const partial=[...partialMap.values()];
// All known charts, including excluded and synthetic records, are useful
// for software parity, but are NOT independent accuracy evidence.
// Partial inputs are deduplicated after dropping the hour.
test('full exposed inventory and modern records preserve exact shared-observation parity',async()=>{
 await withObservationReuseExperiment(({run})=>{
  const rows=[];
  for(const [scope,cases] of [['complete',complete],['partial',partial]]){
   let invocations=0,nativeCalls=0,blocked=0;
   for(const c of cases){
    const saju=chartFromReference(c.pillars);
    if(scope==='partial')saju.pillars.hour=null;
    const before=structuredClone(saju),expected=original({saju}),actual=run(saju);
    const label=scope+':'+c.pillars.join(' ')+' ['+c.ids.join(',')+']';
    assert.deepEqual(actual.result,expected,label);
    assert.deepEqual(saju,before,label+' input mutation');
    assert.equal(actual.counts.nativeCalls,1,label+' native computation count');
    assert.ok(actual.counts.invocations>=1&&actual.counts.invocations<=5,label+' owner count');
    if(expected.status==='blocked')blocked++;
    invocations+=actual.counts.invocations;nativeCalls+=actual.counts.nativeCalls;
   }
   rows.push({scope,charts:cases.length,invocations,nativeCalls,blocked});
  }
  assert.equal(frozen.uniqueCharts,108);
  assert.equal(modern.cases.length,13);
  console.log('OBSERVATION_REUSE_FULL_PARITY '+JSON.stringify({complete:complete.length,partial:partial.length,rows,comparison:'entire v5 return value, not only formation labels',empiricalAccuracy:null}));
 });
});
