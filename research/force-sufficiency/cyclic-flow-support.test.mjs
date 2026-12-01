import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCyclicFlowSupport as review} from './cyclic-flow-support.mjs';
import {reviewJointHomogeneousFeasibility as solve} from './joint-homogeneous-feasibility.mjs';
const n=(id,external='zero',demand='zero')=>({id,external,demand}),e=(id,from,to,gain='lossless',available=true)=>({id,from,to,gain,available});
const run=(nodes,edges,requiredPositiveEdges=[])=>review({nodes,edges,requiredPositiveEdges});
test('lossless unseeded loop supports circulation but cannot satisfy positive demand',()=>{
 const edges=[e('ab','a','b'),e('ba','b','a')];
 const r=run([n('a'),n('b')],edges,['ab','ba']);
 assert.equal(r.known.static.feasible,true);assert.equal(r.known.externallyGrounded.feasible,false);
 assert.deepEqual(r.known.edgeProofs[0].cycle,['ab','ba']);
 const d=run([n('a'),n('b','zero','positive')],edges,['ab']);
 assert.equal(d.known.static.feasible,false);assert.deepEqual(d.known.unreachableDemandIds,['b']);
 assert.equal(r.actualRelief,null);assert.equal(r.decisionAuthority,false);
});
test('an unseeded lossy loop cannot sustain positive flow; no outgoing flow from free circulation',()=>{
 const r=run([n('a'),n('b')],[e('ab','a','b','lossy-positive'),e('ba','b','a')],['ba']);
 assert.equal(r.known.static.feasible,false);
 const q=run([n('a'),n('b'),n('c')],[e('ab','a','b'),e('ba','b','a'),e('bc','b','c')],['bc']);
 assert.equal(q.known.static.feasible,false);assert.equal(q.known.edgeProofs[0].kind,'unreachable-without-lossless-return');
});
test('external source permits finite positive paths despite losses; zero gain cannot seed downstream',()=>{
 const nodes=[n('a','positive'),n('b'),n('c','zero','positive')],edges=[e('ab','a','b','lossy-positive'),e('bc','b','c','lossy-positive')];
 const r=run(nodes,edges,['ab','bc']);assert.equal(r.known.externallyGrounded.feasible,true);
 assert.deepEqual(r.known.demandProofs[0].path,{source:'a',edgeIds:['ab','bc']});
 const q=run(nodes,[e('ab','a','b','zero'),edges[1]],['ab']);assert.equal(q.known.static.feasible,false);assert.equal(q.known.edgeProofs[0].kind,'externally-reachable-source');
});
test('route uncertainty is separate from external magnitude sufficiency',()=>{
 const r=run([n('a','unknown'),n('b','zero','positive')],[e('ab','a','b','lossy-positive',null)]);
 assert.equal(r.staticClassification,'exists-only-for-some-modeled-topologies');assert.equal(r.externallyGroundedClassification,r.staticClassification);
 assert.equal(r.known.static.feasible,false);assert.equal(r.possible.static.feasible,true);
 assert.equal(r.actualSufficiency,null);
});
test('shared paths do not imply capacity guarantees and input identity is validated',()=>{
 const nodes=[n('a','unknown'),n('b','zero','positive'),n('c','zero','positive')],edges=[e('ab','a','b'),e('bc','b','c')];
 const r=run(nodes,edges,['ab','bc']);assert.equal(r.known.externallyGrounded.feasible,true);
 assert.deepEqual(run([...nodes].reverse(),[...edges].reverse(),['bc','ab']),r);
 for(const q of [run([n('a'),n('a')],[]),run([n('a')],[e('ab','a','b')]),run([n('a')],[],['bad']),run([n('a')],[e('aa','a','a')])])assert.equal(q.status,'invalid-input');
 assert.equal(run(Array.from({length:65},(_,i)=>n('n'+i)),[]).status,'unavailable');
});
// Independent exact linear oracle: one fixed representative gain in
// each class (0, 1/2, 1). For this sign-only unbounded domain the graph
// theorem is independent of the particular positive gain below one.
function linear(nodes,edges,required,possible){
 const variables=nodes.flatMap(x=>[{id:'s:'+x.id,sign:x.external},{id:'d:'+x.id,sign:x.demand}]);
 const es=edges.filter(x=>x.available===true||possible&&x.available===null);
 if(required.some(id=>!es.some(x=>x.id===id)))return false;
 variables.push(...es.map(x=>({id:'f:'+x.id,sign:required.includes(x.id)?'positive':'unknown'})));
 const constraints=nodes.map(x=>({id:'balance:'+x.id,strict:false,terms:[
  {id:'s:'+x.id,coefficient:2},{id:'d:'+x.id,coefficient:-2},
  ...es.filter(y=>y.from===x.id).map(y=>({id:'f:'+y.id,coefficient:-2})),
  ...es.filter(y=>y.to===x.id).map(y=>({id:'f:'+y.id,coefficient:y.gain==='lossless'?2:y.gain==='lossy-positive'?1:0}))
 ]}));
 const r=solve({variables,orders:[],constraints});assert.equal(r.status,'diagnostic',r.reason);return r.feasible;
}
test('graph theorem matches exact linear feasibility for 1296 cyclic sign/gain domains',()=>{
 const signs=['zero','positive','unknown'],gains=['zero','lossy-positive','lossless'];let cases=0;
 for(const A of signs)for(const B of signs)for(const da of ['zero','positive'])for(const db of ['zero','positive'])for(const p of gains)for(const q of gains)for(let mask=0;mask<4;mask++){
  const nodes=[n('a',A,da),n('b',B,db)],edges=[e('ab','a','b',p),e('ba','b','a',q)],required=['ab','ba'].filter((_,i)=>mask&(1<<i));
  const r=run(nodes,edges,required);assert.equal(r.known.static.feasible,linear(nodes,edges,required,false),JSON.stringify({nodes,edges,required}));cases++;
 }
 assert.equal(cases,1296);console.log('CYCLIC_FLOW_LINEAR_ORACLE '+JSON.stringify({cases}));
});
test('unknown and closed edge extremes match the linear oracle for 324 domains',()=>{
 const gates=[false,null,true],gains=['zero','lossy-positive','lossless'];let cases=0;
 for(const A of ['zero','unknown'])for(const B of ['zero','positive'])for(const p of gains)for(const q of gains)for(const u of gates)for(const w of gates){
  const nodes=[n('a',A),n('b','zero',B)],edges=[e('ab','a','b',p,u),e('ba','b','a',q,w)],required=['ba'];
  const r=run(nodes,edges,required);assert.equal(r.known.static.feasible,linear(nodes,edges,required,false));assert.equal(r.possible.static.feasible,linear(nodes,edges,required,true));cases++;
 }
 assert.equal(cases,324);console.log('CYCLIC_FLOW_GATE_ORACLE '+JSON.stringify({cases,comparisons:cases*2}));
});
