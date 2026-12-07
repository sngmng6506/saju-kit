import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairPaths,CHART_PAIR_PATHS_VERSION} from '../../src/features/compatibility/chart-pair-paths-v1.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart'};
const run=(l=left,r=right)=>analyzeChartPairPaths({left:l,right:r,policy:CHART_PAIR_PATHS_VERSION});
test('mixed paths have exact directed edges and distinct physical slots',()=>{
 const a=run(),g=a.network,p=a.pathAnalysis,nodes=new Map(g.nodes.map(n=>[n.id,n])),edges=new Map([...g.ownEdgeLinks,...g.crossEdges].map(e=>[e.id,e]));
 assert.ok(p.paths.length);assert.equal(new Set(p.paths.map(x=>x.id)).size,p.paths.length);
 for(const x of p.paths){
  assert.equal(new Set([x.helper,x.threat,x.target].map(id=>nodes.get(id).physicalSlot)).size,3);
  assert.equal(new Set([x.helper,x.threat,x.target].map(id=>nodes.get(id).side)).size,2);
  const es=x.edgeIds.map(id=>edges.get(id));assert.ok(es.every(Boolean));
  assert.ok(x.crossEdgeIds.length);assert.ok(es.some(e=>e.from===x.threat&&e.to===x.target&&e.type==='control'));
  if(x.kind==='protection')assert.ok(es.some(e=>e.from===x.helper&&e.to===x.threat&&e.type==='control'));
  else {assert.ok(es.some(e=>e.from===x.threat&&e.to===x.helper&&e.type==='generate'));assert.ok(es.some(e=>e.from===x.helper&&e.to===x.target&&e.type==='generate'));}
  assert.equal(x.effective,null);
 }
});
test('target roles and threat classifications remain source-local',()=>{
 const a=run(),g=a.network,p=a.pathAnalysis;
 for(const t of p.targets){
  assert.deepEqual(t.ownThreatEdgeIds,g.ownEdgeLinks.filter(e=>e.to===t.nodeId&&e.type==='control').map(e=>e.id));
  assert.deepEqual(t.crossThreatEdgeIds,g.crossEdges.filter(e=>e.to===t.nodeId&&e.type==='control').map(e=>e.id));
  assert.ok(t.functionalRoles.every(r=>a.functional[t.side].roleInteractions.some(x=>x.actorId===r.actorId)));
  assert.ok(t.ownThreatPathIds.every(id=>p.paths.some(x=>x.id===id&&x.target===t.nodeId&&x.threatOrigin==='own-chart')));
  assert.ok(t.crossThreatPathIds.every(id=>p.paths.some(x=>x.id===id&&x.target===t.nodeId&&x.threatOrigin==='other-chart')));
 }
 assert.equal(p.existingPathsInvalidated,null);
});
test('partial and restricted pairs never fabricate functional roles',()=>{
 const a=run({...left,birth:{y:2000,m:2,d:9}});
 assert.ok(a.pathAnalysis.targets.filter(t=>t.side==='left').every(t=>t.functionalRoles.length===0));
 assert.equal(run({...left,birthBasis:'provisional-chart'}).pathAnalysis,null);
});
