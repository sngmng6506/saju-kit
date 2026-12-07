import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../../src/features/reference/reference-network-v1.js';
import {analyzeReferenceTransitNetwork,REFERENCE_TRANSIT_NETWORK_VERSION} from '../../src/features/reference/reference-transit-network-v1.js';
import {elementRelation} from '../../src/core/elements.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:REFERENCE_TRANSIT_NETWORK_VERSION};
test('natal graph unchanged; all new edges resolve and preserve direction',()=>{
 const a=analyzeReferenceTransitNetwork(input),g=a.network;
 assert.deepEqual(g.natal,analyzeReferenceNetwork({saju:getSaju(input.birth),policy:REFERENCE_NETWORK_VERSION}).network);
 const nodes=new Map([...g.natal.nodes,...g.transitNodes].map(n=>[n.id,n]));
 const ids=new Set(g.newEdges.map(e=>e.id));
 assert.equal(ids.size,g.newEdges.length);
 assert.deepEqual(new Set(g.transitNodes.flatMap(n=>n.actorIds)),new Set(a.arrivals.map(x=>x.id)));
 for(const e of g.newEdges){
  const l=nodes.get(e.from),r=nodes.get(e.to);
  assert.notEqual(l.physicalSlot,r.physicalSlot);
  assert.deepEqual(elementRelation(l.element,r.element),{type:e.type,direction:'left-to-right'});
  assert.deepEqual(e.requiredTransitLayers,[...new Set([l.transitLayer,r.transitLayer].filter(Boolean))].sort());
  assert.ok(e.requiredTransitLayers.length);assert.equal(e.local,null);assert.equal(e.effective,null);
 }
 for(const a of g.anchorChanges)assert.ok([...a.newIncomingEdgeIds,...a.newOutgoingEdgeIds].every(id=>ids.has(id)));
});
test('cross-layer edges require distinct transit layers when applicable',()=>{
 const a=analyzeReferenceTransitNetwork(input),g=a.network;
 assert.ok(g.newEdges.some(e=>e.requiredTransitLayers.length===2));
 assert.ok(g.transitSlots.every(s=>s.independentSupplyConfirmed===null));
});
test('unavailable and partial charts never fabricate nodes',()=>{
 assert.equal(analyzeReferenceTransitNetwork({...input,birthBasis:'provisional-chart'}).network,null);
 const a=analyzeReferenceTransitNetwork({...input,birth:{y:2000,m:2,d:9}});
 assert.equal(a.network.anchorChanges.length,3);assert.ok(a.network.transitNodes.every(n=>n.transitLayer!=='daeun'));
});
