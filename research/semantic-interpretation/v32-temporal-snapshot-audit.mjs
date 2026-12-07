import assert from 'node:assert/strict';
import {snapshotTemporal,compareTemporalSnapshots} from './v32-temporal-snapshot.mjs';
import {analyzeTemporalExplanation,TEMPORAL_EXPLANATION_VERSION} from 'saju-kit/service';
const fixture=(stem,status='diagnostic')=>({packet:{temporal:{knowledge:{layers:[{layer:'seun',pillar:{stem,branch:'자'}}]}}},temporalContext:{status,rows:[{kind:'existing',layers:['seun'],natalRouteId:'n1',domains:['career'],evidence:{candidateId:'c',signals:[stem]}},{kind:'single',layers:['seun'],domains:['career'],evidence:{candidateId:'c',ruleId:'r',witnessId:'w',participants:[{role:'helper',actorId:'transit:seun:stem',stem}]}}]}});
const a=snapshotTemporal(fixture('갑')),b=snapshotTemporal(fixture('병'));
const delta=compareTemporalSnapshots(a,b);
assert.deepEqual(delta.retained,[a.features[0].id]);
assert.deepEqual(delta.modified,[a.features[0].id]);
assert.deepEqual(delta.appeared,[b.features[1].id]);
assert.deepEqual(delta.disappeared,[a.features[1].id]);
assert.deepEqual(compareTemporalSnapshots(a,a).modified,[]);
assert.deepEqual(compareTemporalSnapshots(a,snapshotTemporal(fixture('갑','out-of-scope'))).disappeared,[]);
const counts={frames:0,diagnosticPairs:0,outOfScopePairs:0,appeared:0,disappeared:0,retained:0,modified:0};
for(const y of [1980,1990,2000])for(const m of [1,4,7,10])for(const gender of ['남','여']){
 const birth={y,m,d:15,hh:12,mm:0};
 const frames=[1,2,6].map(m=>snapshotTemporal(analyzeTemporalExplanation({birth,birthBasis:'verified-chart',gender,target:{y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},policy:TEMPORAL_EXPLANATION_VERSION})));
 counts.frames+=frames.length;
 for(let i=1;i<frames.length;i++){
  const a=frames[i-1],b=frames[i],d=compareTemporalSnapshots(a,b);
  assert.equal(d.effectiveChange,null);
  if(d.status==='out-of-scope'){counts.outOfScopePairs++;assert.deepEqual(d.appeared,[]);assert.deepEqual(d.disappeared,[]);continue;}
  counts.diagnosticPairs++;
  const ai=new Set(a.features.map(f=>f.id)),bi=new Set(b.features.map(f=>f.id));
  assert.deepEqual(new Set(d.appeared),new Set([...bi].filter(id=>!ai.has(id))));
  assert.deepEqual(new Set(d.disappeared),new Set([...ai].filter(id=>!bi.has(id))));
  assert.deepEqual(new Set(d.retained),new Set([...bi].filter(id=>ai.has(id))));
  assert.ok(d.modified.every(id=>d.retained.includes(id)));
  for(const k of ['appeared','disappeared','retained','modified'])counts[k]+=d[k].length;
  const reverse=compareTemporalSnapshots(b,a);
  assert.deepEqual(new Set(reverse.appeared),new Set(d.disappeared));
 }
}
assert.ok(counts.diagnosticPairs>0);
console.log('V32_SNAPSHOT '+JSON.stringify(counts));
