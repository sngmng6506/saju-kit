import test from 'node:test';
import assert from 'node:assert/strict';
import {auditBinaryRouteOrder,auditRouteOrderSensitivity} from '../scripts/lib/route-order-sensitivity.mjs';
import {compareObservedRouteFeatures} from '../scripts/lib/route-evidence-order.mjs';
const route=(id,features={})=>({id,recipient:{id:'r'},purposes:['control'],features:{allActorsAnchored:true,allEdgesLocal:true,anchoredLocalActorControl:false,allAnchorsClashExposed:false,participantDependency:false,interveningControl:false,substantialRecipientSupport:false,...features}});
const candidate=routes=>({candidateId:'c',routes,comparisonGroups:[{purpose:'control',recipientId:'r',routeIds:routes.map(r=>r.id)}]});
test('exhaustive six-axis order matches subset oracle and is monotone and transitive',()=>{
 const r=auditBinaryRouteOrder();
 assert.equal(r.passed,true);assert.equal(r.pairs,4096);assert.equal(r.triples,262144);assert.equal(r.improvements,192);assert.equal(r.monotonicComparisons,12288);assert.deepEqual(r.errors,[]);
});
test('one-axis ablation reveals decisive caveat and does not modify source',()=>{
 const c=candidate([route('a'),route('b',{interveningControl:true})]),before=JSON.stringify(c);
 const g=auditRouteOrderSensitivity(c,true).groups[0];assert.deepEqual(g.baseline,['a']);
 const x=g.ablations.find(a=>a.omittedAxis==='interveningControl');assert.deepEqual(x.added,['b']);assert.deepEqual(x.lost,[]);assert.equal(g.stable,false);
 assert.equal(JSON.stringify(c),before);
});
test('tradeoff can turn into dominance in either direction when removing one axis',()=>{
 const c=candidate([route('a',{interveningControl:true}),route('b',{participantDependency:true})]);
 const g=auditRouteOrderSensitivity(c,true).groups[0];
 assert.deepEqual(g.baseline,['a','b']);assert.deepEqual(g.ablations.find(x=>x.omittedAxis==='interveningControl').lost,['b']);assert.deepEqual(g.ablations.find(x=>x.omittedAxis==='participantDependency').lost,['a']);
});
test('partial scope withholds ablations and invalid axis fails',()=>{
 const c=candidate([route('a'),route('b')]);assert.equal(auditRouteOrderSensitivity(c,false).groups[0].ablations,null);
 assert.throws(()=>compareObservedRouteFeatures(c.routes[0],c.routes[1],true,{omitAxes:['unknown']}));
});
