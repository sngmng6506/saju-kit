import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairNetwork,CHART_PAIR_NETWORK_VERSION} from '../../src/features/compatibility/chart-pair-network-v1.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../../src/features/reference/reference-network-v1.js';
import {getSaju} from '../../src/core/calendar.js';
import {elementRelation} from '../../src/core/elements.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart'};
const run=(l=left,r=right)=>analyzeChartPairNetwork({left:l,right:r,policy:CHART_PAIR_NETWORK_VERSION});
test('native graphs retained and cross edges resolve to exact occurrence witnesses',()=>{
 const a=run(),g=a.network;
 for(const [side,input] of Object.entries({left,right}))assert.deepEqual(g.natal[side],analyzeReferenceNetwork({saju:getSaju(input.birth),policy:REFERENCE_NETWORK_VERSION}).network);
 const nodes=new Map(g.nodes.map(n=>[n.id,n])),pairs=new Map(a.pairs.map(p=>[p.id,p])),contacts=new Set(a.contacts.pairs.map(p=>p.id));
 assert.equal(nodes.size,g.nodes.length);assert.equal(new Set(g.crossEdges.map(e=>e.id)).size,g.crossEdges.length);
 assert.deepEqual(new Set(g.nodes.flatMap(n=>n.actorIds)),new Set(a.actors.map(a=>a.id)));
 for(const e of g.crossEdges){
  const l=nodes.get(e.from),r=nodes.get(e.to);
  assert.notEqual(l.side,r.side);assert.notEqual(l.physicalSlot,r.physicalSlot);
  assert.deepEqual(elementRelation(l.element,r.element),{type:e.type,direction:'left-to-right'});
  assert.equal(e.local,null);assert.equal(e.distance,null);assert.equal(e.effective,null);
  assert.ok(contacts.has(e.contactId));assert.ok(e.actorPairIds.length);
  for(const id of e.actorPairIds){const p=pairs.get(id);assert.ok(p);assert.ok([l,r].some(n=>n.actorIds.includes(p.leftActorId)));assert.ok([l,r].some(n=>n.actorIds.includes(p.rightActorId)));}
 }
 const own=new Set(g.ownEdgeLinks.map(e=>e.id)),cross=new Set(g.crossEdges.map(e=>e.id));
 for(const a of g.anchors){assert.ok([...a.ownIncomingEdgeIds,...a.ownOutgoingEdgeIds].every(id=>own.has(id)));assert.ok([...a.crossIncomingEdgeIds,...a.crossOutgoingEdgeIds].every(id=>cross.has(id)));}
});
test('swapping charts preserves directed cross interactions up to namespaces',()=>{
 const a=run().network,b=run(right,left).network;
 const swap=id=>id.startsWith('left:')?'right:'+id.slice(5):'left:'+id.slice(6);
 assert.deepEqual(a.crossEdges.map(e=>JSON.stringify([swap(e.from),swap(e.to),e.type])).sort(),b.crossEdges.map(e=>e.id).sort());
});
test('identical charts remain separate and missing hours remain absent',()=>{
 const a=run(left,left).network;assert.ok(a.crossEdges.every(e=>e.fromSide!==e.toSide));
 const p=run({...left,birth:{y:2000,m:2,d:9}});assert.equal(p.status,'partial');assert.equal(p.network.anchors.length,7);assert.ok(p.network.nodes.every(n=>n.side!=='left'||n.position!=='hour'));
 assert.equal(run({...left,birthBasis:'provisional-chart'}).network,null);
});
