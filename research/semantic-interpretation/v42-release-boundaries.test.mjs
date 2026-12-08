import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from 'saju-kit/calendar';
import {analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION,BODY_USE_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,projectIntegratedPerspectives,INTEGRATED_PERSPECTIVES_VERSION,PALACE_STARS_CONVENTION,selectIntegratedActorEvidence} from 'saju-kit/service';
const birth={y:1990,m:5,d:15,hh:12,mm:0},birthBasis='verified-chart';
const targets=Array.from({length:120},(_,i)=>{const d=new Date(Date.UTC(2026,0,1+i));return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:12,mm:0,timeBasis:'UTC+09:00'};});
test('maximum sampled request, explicit layer selection, closed transition references',()=>{
 const opts={birth,birthBasis,policy:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,targets,gender:'남'};
 for(const transitLayers of [['seun'],['daeun','seun','wolun','ilun']]){
  const t=performance.now(),r=analyzeBodyUseTimeline({...opts,transitLayers}),ms=performance.now()-t;
  assert.equal(r.frames.length,120);assert.equal(r.transitions.length,119);assert.deepEqual(r.transitLayers,transitLayers);
  const baseIds=r.natalGraph.edges.map(e=>e.id);let edges=0,paths=0;
  for(const f of r.frames){
   assert.deepEqual(f.availableLayers,transitLayers);assert.deepEqual(f.missingLayers,[]);
   const e=new Set([...baseIds,...f.newEdges.map(x=>x.id)]);
   assert.ok(f.newPaths.every(p=>p.edgeIds.every(id=>e.has(id))&&p.requiredTransitLayers.every(l=>transitLayers.includes(l))&&p.effective===null));
   assert.equal(f.actualImpact,null);edges+=f.newEdges.length;paths+=f.newPaths.length;
  }
  for(const [i,t] of r.transitions.entries()){
   const a=r.frames[i],b=r.frames[i+1];
   for(const [k,rows] of [['removedEdgeIds',a.newEdges],['addedEdgeIds',b.newEdges],['removedPathIds',a.newPaths],['addedPathIds',b.newPaths]]){
    const s=new Set(rows.map(x=>x.id));assert.ok(t[k].every(id=>s.has(id)));
   }
   if(!t.layerChanges.length)assert.ok(!t.removedEdgeIds.length&&!t.addedEdgeIds.length&&!t.removedPathIds.length&&!t.addedPathIds.length);
  }
  console.log('V42_MAX_FRAMES '+JSON.stringify({transitLayers,frames:r.frames.length,transitions:r.transitions.length,edges,paths,ms,bytes:Buffer.byteLength(JSON.stringify(r))}));
 }
 assert.throws(()=>analyzeBodyUseTimeline({...opts,targets:[...targets,{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}]}),e=>e.code==='body-use-timeline-input');
});
test('all 120 day-stem/month-branch pairs selected from real calendar dates',()=>{
 const cases=new Map();
 for(let i=0;i<366&&cases.size<120;i++){
  const d=new Date(Date.UTC(2024,0,1+i)),birth={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:12,mm:0};
  const c=getSaju(birth),k=c.pillars.day.stem+'/'+c.pillars.month.branch;
  if(!cases.has(k))cases.set(k,birth);
 }
 assert.equal(cases.size,120);
 const states={};let actorPackets=0;
 for(const birth of cases.values()){
  const c=analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
  const p=projectIntegratedPerspectives(c,{policy:INTEGRATED_PERSPECTIVES_VERSION,palaceConvention:PALACE_STARS_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,referencePositions:['month'],palaceIds:['month-stem'],contextIds:['month-favorable']});
  const a=selectIntegratedActorEvidence(p,{policy:INTEGRATED_PERSPECTIVES_VERSION,actorId:'visible:month'});
  assert.equal(a.actor.stem,c.modules.unified.chart.pillars.month.stem);
  assert.equal(a.link.palace.palaceId,'month-stem');assert.equal(a.actualOutcome,null);assert.equal(a.selectionAuthority,false);
  const s=c.modules.unified.natal.packet.status;states[s]=(states[s]??0)+1;actorPackets++;
 }
 console.log('V42_COVERAGE '+JSON.stringify({pairs:cases.size,actorPackets,states}));
});
