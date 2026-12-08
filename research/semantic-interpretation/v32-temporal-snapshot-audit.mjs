import assert from 'node:assert/strict';
import {snapshotTemporalContext,compareTemporalContexts} from './v32-temporal-context.mjs';
import {snapshotTemporal,compareTemporalSnapshots} from './v32-temporal-snapshot.mjs';
import {analyzeTemporalExplanation,TEMPORAL_EXPLANATION_VERSION,analyzeTemporalExplanationTimeline,TEMPORAL_EXPLANATION_TIMELINE_VERSION} from 'saju-kit/service';
const fixture=(stem,status='diagnostic')=>({packet:{temporal:{knowledge:{layers:[{layer:'seun',pillar:{stem,branch:'자'}}]}}},temporalContext:{status,rows:[{kind:'existing',layers:['seun'],natalRouteId:'n1',domains:['career'],evidence:{candidateId:'c',signals:[stem]}},{kind:'single',layers:['seun'],domains:['career'],evidence:{candidateId:'c',ruleId:'r',witnessId:'w',participants:[{role:'helper',actorId:'transit:seun:stem',stem}]}}]}});
const a=snapshotTemporal(fixture('갑')),b=snapshotTemporal(fixture('병'));
const delta=compareTemporalSnapshots(a,b);
assert.deepEqual(delta.retained,[a.features[0].id]);
assert.deepEqual(delta.modified,[a.features[0].id]);
assert.deepEqual(delta.appeared,[b.features[1].id]);
assert.deepEqual(delta.disappeared,[a.features[1].id]);
assert.deepEqual(compareTemporalSnapshots(a,a).modified,[]);
assert.deepEqual(compareTemporalSnapshots(a,snapshotTemporal(fixture('갑','out-of-scope'))).disappeared,[]);
const contextCounts={domainLinks:0,layerSetLinks:0,rescueLinks:0,unboundRescues:0,rescueAppeared:0,rescueDisappeared:0,rescueRetained:0};
const compression={directBytes:0,timelineBytes:0,hoistedPacketFields:0};
const counts={frames:0,diagnosticPairs:0,outOfScopePairs:0,appeared:0,disappeared:0,retained:0,modified:0};
for(const y of [1980,1990,2000])for(const m of [1,4,7,10])for(const gender of ['남','여']){
 const birth={y,m,d:15,hh:12,mm:0};
 const targets=[1,2,6].map(m=>({y:2026,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
 const input={birth,birthBasis:'verified-chart',gender};
 const direct=targets.map(target=>analyzeTemporalExplanation({...input,target,policy:TEMPORAL_EXPLANATION_VERSION}));
 const timeline=analyzeTemporalExplanationTimeline({...input,targets,policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION});
 const frames=direct.map(snapshotTemporalContext);
 for(const [i,f] of timeline.frames.entries()){
  const restored={version:timeline.sourceVersion,packet:{...timeline.shared.packet,...f.packet},compound:f.compound??timeline.shared.compound,domainContext:f.domainContext??timeline.shared.domainContext,temporalContext:f.temporalContext};
  assert.deepEqual(restored,direct[i]);
  assert.deepEqual(f.features.map(feature=>({...feature,content:f.temporalContext.rows[feature.rowIndex]})),frames[i].features);
  assert.deepEqual(f.rescues,frames[i].rescues);
 }
 assert.equal(timeline.transitions.length,frames.length-1);
 timeline.transitions.forEach((t,i)=>assert.deepEqual(t,{fromIndex:i,toIndex:i+1,...compareTemporalContexts(frames[i],frames[i+1])}));
 const bytes=x=>Buffer.byteLength(JSON.stringify(x));
 compression.directBytes+=bytes(direct);
 compression.timelineBytes+=bytes(timeline);
 compression.hoistedPacketFields+=Object.keys(timeline.shared.packet).length;

 counts.frames+=frames.length;
 for(const frame of frames)for(const rescue of frame.rescues){contextCounts.rescueLinks++;if(!rescue.threat)contextCounts.unboundRescues++;assert.ok(frame.features.some(f=>f.id===rescue.rescueId&&f.candidateId===rescue.candidateId));if(rescue.threat?.kind==='temporal')assert.ok(frame.features.some(f=>f.id===rescue.threat.id&&f.candidateId===rescue.candidateId));}
 for(let i=1;i<frames.length;i++){
  const a=frames[i-1],b=frames[i],d=compareTemporalContexts(a,b);
  assert.equal(d.effectiveChange,null);
  if(d.status==='out-of-scope'){counts.outOfScopePairs++;assert.deepEqual(d.domains,{});assert.deepEqual(d.layerSets,{});assert.equal(d.rescues.status,'out-of-scope');assert.deepEqual(d.appeared,[]);assert.deepEqual(d.disappeared,[]);continue;}
  counts.diagnosticPairs++;
  const ai=new Set(a.features.map(f=>f.id)),bi=new Set(b.features.map(f=>f.id));
  assert.deepEqual(new Set(d.appeared),new Set([...bi].filter(id=>!ai.has(id))));
  assert.deepEqual(new Set(d.disappeared),new Set([...ai].filter(id=>!bi.has(id))));
  assert.deepEqual(new Set(d.retained),new Set([...bi].filter(id=>ai.has(id))));
  assert.ok(d.modified.every(id=>d.retained.includes(id)));
  for(const k of ['appeared','disappeared','retained','modified'])counts[k]+=d[k].length;
  for(const mode of ['appeared','disappeared','retained','modified']){
   const features=[...a.features,...b.features];
   for(const [domain,entry] of Object.entries(d.domains)){
    assert.deepEqual(entry[mode],d[mode].filter(id=>features.some(f=>f.id===id&&f.domains.includes(domain))));
    contextCounts.domainLinks+=entry[mode].length;
   }
   for(const id of d[mode])for(const f of features.filter(f=>f.id===id)){
    for(const domain of f.domains)assert.ok(d.domains[domain][mode].includes(id));
    assert.ok(d.layerSets[JSON.stringify([...f.content.layers].sort())][mode].includes(id));
   }
   for(const [layers,entry] of Object.entries(d.layerSets)){
    assert.deepEqual(entry[mode],d[mode].filter(id=>features.some(f=>f.id===id&&JSON.stringify([...f.content.layers].sort())===layers)));
    contextCounts.layerSetLinks+=entry[mode].length;
   }
  }
  const ar=new Set(a.rescues.map(r=>r.id)),br=new Set(b.rescues.map(r=>r.id));
  assert.deepEqual(new Set(d.rescues.appeared),new Set([...br].filter(id=>!ar.has(id))));
  assert.deepEqual(new Set(d.rescues.disappeared),new Set([...ar].filter(id=>!br.has(id))));
  assert.deepEqual(new Set(d.rescues.retained),new Set([...br].filter(id=>ar.has(id))));
  contextCounts.rescueAppeared+=d.rescues.appeared.length;
  contextCounts.rescueDisappeared+=d.rescues.disappeared.length;
  contextCounts.rescueRetained+=d.rescues.retained.length;
  const reverse=compareTemporalSnapshots(b,a);
  assert.deepEqual(new Set(reverse.appeared),new Set(d.disappeared));
 }
}
assert.ok(counts.diagnosticPairs>0);
const t={y:2026,m:1,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const input={birth:{y:1990,m:1,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION};
for(const targets of [[],[t,t],[{...t,m:2},t],Array(121).fill(t)])assert.throws(()=>analyzeTemporalExplanationTimeline({...input,targets}));
assert.throws(()=>analyzeTemporalExplanationTimeline({...input,targets:[t],policy:TEMPORAL_EXPLANATION_VERSION}));
assert.equal(analyzeTemporalExplanationTimeline({...input,targets:[t]}).transitions.length,0);

console.log('V32_SNAPSHOT '+JSON.stringify({counts,contextCounts,compression}));
