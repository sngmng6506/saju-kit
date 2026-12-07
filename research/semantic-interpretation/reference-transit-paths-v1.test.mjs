import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransitPaths,REFERENCE_TRANSIT_PATHS_VERSION} from '../../src/features/reference/reference-transit-paths-v1.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:REFERENCE_TRANSIT_PATHS_VERSION};
test('new paths use exact edges, distinct physical slots and exact transit layers',()=>{
 const a=analyzeReferenceTransitPaths(input),g=a.network,p=a.pathChanges;
 const nodes=new Map([...g.natal.nodes,...g.transitNodes].map(n=>[n.id,n])),edges=new Map([...g.natal.edges,...g.newEdges].map(e=>[e.id,e]));
 assert.ok(p.newPaths.length);assert.equal(new Set(p.newPaths.map(x=>x.id)).size,p.newPaths.length);
 for(const x of p.newPaths){
  assert.equal(new Set([x.helper,x.threat,x.target].map(n=>nodes.get(n).physicalSlot)).size,3);
  const es=x.edgeIds.map(id=>edges.get(id));assert.ok(es.every(Boolean));
  assert.deepEqual(x.requiredTransitLayers,[...new Set(es.flatMap(e=>e.requiredTransitLayers??[]))].sort());
  assert.ok(x.requiredTransitLayers.length);
  assert.equal(x.effective,null);assert.equal(x.local,null);
  assert.ok(es.some(e=>e.from===x.threat&&e.to===x.target&&e.type==='control'));
  if(x.kind==='protection')assert.ok(es.some(e=>e.from===x.helper&&e.to===x.threat&&e.type==='control'));
  else {assert.ok(es.some(e=>e.from===x.threat&&e.to===x.helper&&e.type==='generate'));assert.ok(es.some(e=>e.from===x.helper&&e.to===x.target&&e.type==='generate'));}
 }
});
test('anchor changes retain all existing threats and paths, distinguish new threats',()=>{
 const a=analyzeReferenceTransitPaths(input),g=a.network,p=a.pathChanges;
 assert.equal(p.existingPathsInvalidated,null);
 for(const c of p.anchorChanges){
  assert.deepEqual(c.existingPathIds,g.natal.anchors.find(x=>x.anchorId===c.anchorId).pathIds);
  assert.deepEqual(c.existingThreatEdgeIds,g.natal.edges.filter(e=>e.to===c.nodeId&&e.type==='control').map(e=>e.id));
  assert.deepEqual(c.newThreatEdgeIds,g.newEdges.filter(e=>e.to===c.nodeId&&e.type==='control').map(e=>e.id));
  for(const id of c.newPathsForExistingThreatIds)assert.equal(p.newPaths.find(x=>x.id===id).threatOrigin,'natal');
  for(const id of c.newPathsForNewThreatIds)assert.equal(p.newPaths.find(x=>x.id===id).threatOrigin,'transit');
 }
 assert.ok(p.newPaths.some(x=>x.threatOrigin==='natal'));assert.ok(p.newPaths.some(x=>x.threatOrigin==='transit'));
});
test('partial and provisional scopes remain gated',()=>{
 const a=analyzeReferenceTransitPaths({...input,birthBasis:'provisional-chart'});assert.equal(a.pathChanges,null);
 const b=analyzeReferenceTransitPaths({...input,birth:{y:2000,m:2,d:9}});
 assert.equal(b.pathChanges.anchorChanges.length,3);assert.ok(b.pathChanges.newPaths.every(p=>!p.requiredTransitLayers.includes('daeun')));
});
