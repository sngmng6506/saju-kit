import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransitJoint,REFERENCE_TRANSIT_JOINT_VERSION,minimalLayerSets} from '../../src/features/reference/reference-transit-joint-v1.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:REFERENCE_TRANSIT_JOINT_VERSION};
test('minimal alternatives preserve joint requirements and remove supersets',()=>{
 assert.deepEqual(minimalLayerSets([['daeun','seun'],['wolun'],['wolun','seun'],['seun','daeun']]),[['wolun'],['daeun','seun']]);
 assert.deepEqual(minimalLayerSets([[],['daeun']]),[[]]);
});
test('all layer subsets reproduce exact path and edge dependencies',()=>{
 const a=analyzeReferenceTransitJoint(input),j=a.joint;
 assert.equal(j.scenarios.length,16);
 for(const s of j.scenarios){
  const contains=x=>x.every(l=>s.activeLayers.includes(l));
  assert.deepEqual(s.newPathIds,a.pathChanges.newPaths.filter(p=>contains(p.requiredTransitLayers)).map(p=>p.id));
  assert.deepEqual(s.newEdgeIds,a.network.newEdges.filter(e=>contains(e.requiredTransitLayers)).map(e=>e.id));
 }
 for(const f of j.pathFamilies){
  assert.ok(f.minimalLayerSets.length);assert.equal(f.effective,null);
  assert.ok(f.minimalLayerSets.every(x=>f.necessaryLayers.every(l=>x.includes(l))));
 }
 for(const g of j.groups)assert.deepEqual([...g.necessaryLayers].sort(),[...g.nativeNecessaryLayers].sort());
});
test('partial and restricted inputs do not add unavailable layers',()=>{
 const a=analyzeReferenceTransitJoint({...input,birth:{y:2000,m:2,d:9}});
 assert.equal(a.joint.scenarios.length,8);assert.ok(!a.joint.availableLayers.includes('daeun'));
 assert.equal(analyzeReferenceTransitJoint({...input,birthBasis:'provisional-chart'}).joint,null);
});
