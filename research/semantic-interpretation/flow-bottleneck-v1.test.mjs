import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowBottleneck,analyzeFlowOrientation,FLOW_BOTTLENECK_VERSION,FLOW_ORIENTATION_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
import {collectFlowWitnesses} from '../../src/features/service/flow-bottleneck-v1.js';
const opts={policy:FLOW_BOTTLENECK_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart'};
test('incompatible intermediate occurrences cannot be spliced',()=>{
 const e=(id,from,to)=>({id,from,to,blockers:[],screen:'root-and-locality-screen-met'});
 const p=[{id:'p',edgeIds:['a','b']}],edges=[{edgeId:'a',alternatives:[e('x','A','B1')]},{edgeId:'b',alternatives:[e('y','B2','C')]}];
 const [r]=collectFlowWitnesses(p,edges);assert.deepEqual(r.witnesses,[]);assert.deepEqual(r.gaps,[]);assert.equal(r.firstDisconnectedEdgeId,'b');
 edges[1].alternatives.push(e('z','B1','C'));assert.deepEqual(collectFlowWitnesses(p,edges)[0].witnesses[0].actorIds,['A','B1','C']);
});
test('120 charts: literal witness closure and mask oracle',()=>{
 let n=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeFlowBottleneck({...opts,birth});
 const es=new Map(r.base.base.edgeEvidence.flatMap(x=>x.alternatives.map(e=>[e.id,e]))),ws=r.paths.flatMap(p=>p.witnesses);
 assert.equal(new Set(ws.map(w=>w.id)).size,ws.length);
 for(const p of r.paths){
 const native=r.base.paths.find(x=>x.id===p.pathId);
 assert.equal(p.witnesses.length>0,native.literalPathObserved);
 if(r.status==='diagnostic')assert.equal(p.witnesses.some(w=>w.screenMet),native.screenMet);
 for(const w of p.witnesses){assert.deepEqual(w.edgeIds.map(id=>es.get(id).from),w.actorIds.slice(0,-1));assert.deepEqual(w.edgeIds.map(id=>es.get(id).to),w.actorIds.slice(1));}
 }
 assert.deepEqual(r.endpoints.flatMap(e=>e.witnessIds).sort(),ws.map(w=>w.id).sort());
 const byId=new Map(ws.map(w=>[w.id,w]));
 for(const e of r.endpoints){
 const group=e.witnessIds.map(id=>byId.get(id));
 assert.ok(group.every(w=>w.actorIds[0]===e.sourceActorId&&w.actorIds.at(-1)===e.targetActorId));
 for(const m of e.masks){assert.deepEqual(m.remainingWitnessIds,group.filter(w=>!w.actorIds.slice(1,-1).includes(m.actorId)).map(w=>w.id));assert.equal(m.allObservedWitnessesLost,!m.remainingWitnessIds.length);}
 assert.deepEqual(e.mandatoryInteriorActorIds,e.masks.filter(m=>m.allObservedWitnessesLost).map(m=>m.actorId));n++;
 }
 }
 assert.ok(n>0);
});
test('previous contract and provisional scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 assert.deepEqual(analyzeFlowBottleneck({...opts,birth}).base,analyzeFlowOrientation({...opts,birth,policy:FLOW_ORIENTATION_VERSION}));
 const q=analyzeFlowBottleneck({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.paths,[]);assert.deepEqual(q.endpoints,[]);assert.deepEqual(q.actors,[]);
});
