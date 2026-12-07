import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../../src/features/reference/reference-network-v1.js';
const run=saju=>analyzeReferenceNetwork({saju,policy:REFERENCE_NETWORK_VERSION});
test('network uses exact native graph, all path endpoints and edges resolve',()=>{
 const saju=getSaju({y:2000,m:2,d:9,hh:12,mm:0}),a=run(saju),n=analyzeRootDynamics({saju});
 const g=a.network,ids=new Set(g.nodes.map(x=>x.id)),edgeIds=new Set(g.edges.map(x=>x.id));
 assert.deepEqual(g.edges.map(({id,effective,...e})=>e),n.edges);
 assert.equal(ids.size,g.nodes.length);assert.equal(edgeIds.size,g.edges.length);
 assert.deepEqual(new Set(g.nodes.flatMap(n=>n.actorIds)),new Set(a.actors.map(x=>x.id)));
 for(const p of g.paths){assert.ok([p.helper,p.threat,p.target].every(id=>ids.has(id)));assert.ok(p.edgeIds.every(id=>edgeIds.has(id)));assert.equal(p.effective,null);}
 assert.ok(g.occurrenceEdgeLinks.every(e=>edgeIds.has(e.graphEdgeId)));
 assert.equal(g.anchors.length,4);
});
test('shared roots and branch slots are not independent supplies',()=>{
 const p=text=>({stem:text[0],branch:text[1],text});
 const a=run({pillars:{year:p('갑자'),month:p('갑인'),day:p('갑진'),hour:p('갑오')}});
 assert.ok(a.network.sharedRoots.length);
 for(const r of a.network.sharedRoots){assert.ok(r.uses.length>1);assert.equal(r.independentSupplyConfirmed,null);assert.ok(a.actors.some(x=>x.id===r.actorId));}
 for(const s of a.network.slots){assert.equal(s.independentSupplyConfirmed,null);assert.ok(s.nodeIds.length);}
 for(const e of a.network.edges){const from=a.network.nodes.find(n=>n.id===e.from),to=a.network.nodes.find(n=>n.id===e.to);assert.notEqual(from.physicalSlot,to.physicalSlot);}
});
test('partial graph has no fabricated hour nodes or anchors',()=>{
 const a=run(getSaju({y:2000,m:2,d:9}));
 assert.equal(a.network.anchors.length,3);assert.ok(a.network.nodes.every(n=>n.position!=='hour'));
 assert.ok(a.network.edges.every(e=>e.effective===null));
});
