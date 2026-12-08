import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowTransit,analyzeFlowRecovery,FLOW_TRANSIT_VERSION,FLOW_RECOVERY_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
import {projectFlowTransitFrame} from '../../src/features/service/flow-transit-v1.js';
const opts={policy:FLOW_TRANSIT_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('synthetic graph: new joint connection and alternative witness',()=>{
 const n=(id,transitLayer)=>({id,physicalSlot:id,...(transitLayer?{transitLayer}:{})});
 const e=(from,to)=>({id:JSON.stringify([from,to,'generate']),from,to,type:'generate'});
 const g={natal:{nodes:[n('a'),n('d')],edges:[]},transitNodes:[n('b','daeun'),n('c','seun'),n('x','wolun')],newEdges:[e('a','b'),e('b','c'),e('c','d'),e('a','x'),e('x','d')]};
 const f=projectFlowTransitFrame(g,['daeun','seun','wolun'],[]),end=f.endpointChanges.find(x=>x.sourceNodeId==='a'&&x.targetNodeId==='d');
 assert.deepEqual(end.minimalLayerSets,[['wolun'],['daeun','seun']]);assert.deepEqual(end.necessaryLayers,[]);assert.equal(end.jointOnly,false);
 const q=projectFlowTransitFrame(g,['daeun','seun'],[]).endpointChanges.find(x=>x.sourceNodeId==='a'&&x.targetNodeId==='d');assert.equal(q.jointOnly,true);
});
test('24 charts: graph closure, selected layer subset and natal preservation',()=>{
 let count=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeFlowTransit({...opts,birth});
 const f=r.frames[0],n=r.base.base.base.base.base.flow;
 const nodes=new Map([...n.nodes.map(x=>({...x,physicalSlot:x.slot})),...f.transitNodes].map(x=>[x.id,x]));
 const es=new Map([...n.edges,...f.edges].map(e=>[e.id,e]));
 for(const p of f.newPaths){
 assert.ok(p.requiredTransitLayers.length);assert.ok(p.requiredTransitLayers.every(l=>opts.transitLayers.includes(l)));
 assert.equal(new Set(p.nodeIds.map(id=>nodes.get(id).physicalSlot)).size,p.nodeIds.length);
 assert.deepEqual(p.edgeIds.map(id=>es.get(id).from),p.nodeIds.slice(0,-1));assert.deepEqual(p.edgeIds.map(id=>es.get(id).to),p.nodeIds.slice(1));count++;
 }
 for(const e of f.endpointChanges){assert.ok(e.newPathIds.every(id=>f.newPaths.some(p=>p.id===id)));assert.ok(e.natalPathIds.every(id=>n.chains.some(p=>p.id===id)));}
 for(const a of f.remedies)assert.ok(a.edgeIds.every(id=>es.has(id)));
 }
 assert.ok(count>0);
});
test('existing result and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeFlowTransit({...opts,birth});
 assert.deepEqual(r.base,analyzeFlowRecovery({birth,birthBasis:opts.birthBasis,convention:opts.convention,policy:FLOW_RECOVERY_VERSION}));
 const q=analyzeFlowTransit({...opts,birth,birthBasis:'provisional-chart'});assert.ok(q.frames.every(f=>!f.newPaths.length&&!f.remedies.length));
});
