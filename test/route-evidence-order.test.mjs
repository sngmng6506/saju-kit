import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRouteEvidence} from '../scripts/lib/route-evidence-order.mjs';
const flags={allActorsAnchored:true,allEdgesLocal:true,anchoredLocalActorControl:false,allAnchorsClashExposed:false,participantDependency:false,interveningControl:false,substantialRecipientSupport:false};
const route=(id,actor,anchors,features={},recipient='recipient',type='control')=>({id,purposes:['pressure-control'],recipient:{id:recipient},actors:[{id:actor,slot:actor,anchorSlots:anchors}],resources:[actor,...anchors],features:{...flags,...features},edges:[{from:actor,to:recipient,type,local:true,distance:1}]});
const run=(routes,completeHour=true,participantSlots=[])=>compareRouteEvidence({candidateId:'candidate',routes,comparisonGroups:[{purpose:'pressure-control',recipientId:'recipient',routeIds:routes.map(r=>r.id)}]},{completeHour,participantSlots});
test('partial order preserves tradeoffs and equivalence, no forced winner',()=>{
 const r=run([route('a','stem:a',['branch:a']),route('b','stem:b',['branch:b'],{anchoredLocalActorControl:true}),route('c','stem:c',['branch:c'],{interveningControl:true}),route('d','stem:d',['branch:d'],{anchoredLocalActorControl:true,allEdgesLocal:false}),route('e','stem:e',['branch:e'])]);
 const g=r.groups[0],get=(a,b)=>g.comparisons.find(x=>x.left===a&&x.right===b);
 assert.equal(get('a','b').relation,'left-dominates-observed');
 assert.equal(get('b','c').relation,'incomparable');
 assert.equal(get('b','d').relation,'left-dominates-observed');
 assert.equal(get('a','d').relation,'left-dominates-observed');
 assert.equal(get('a','e').relation,'equivalent-observed');
 assert.deepEqual(g.maximalObservedRouteIds,['a','e']);assert.equal(g.effectiveWinner,null);
});
test('shared possible root can coexist with disjoint alternative footprints',()=>{
 const a=route('a','stem:a',['branch:a','branch:b']),b=route('b','stem:b',['branch:a']);
 const x=run([a,b]).groups[0].comparisons[0];
 assert.deepEqual(x.sharedObservedSlots,['branch:a']);
 assert.equal(x.footprintSeparation.status,'disjoint-acting-anchor-witness');
 assert.equal(x.footprintSeparation.witness.left.anchors[0],'branch:b');
 assert.equal(run([a,b],true,['branch:b']).groups[0].comparisons[0].footprintSeparation.status,'all-observed-footprints-overlap');
 assert.equal(run([a,b],true,['stem:a']).groups[0].comparisons[0].footprintSeparation.status,'no-observed-external-footprint');
});
test('same actor cannot create independent paths even with different roots',()=>{
 const x=run([route('a','stem:a',['branch:a']),route('b','stem:a',['branch:b'])]).groups[0].comparisons[0];
 assert.equal(x.footprintSeparation.status,'all-observed-footprints-overlap');
});
test('partial chart withholds order and footprint comparison',()=>{
 const g=run([route('a','stem:a',['branch:a']),route('b','stem:b',['branch:b'])],false).groups[0];
 assert.equal(g.maximalObservedRouteIds,null);assert.equal(g.comparisons[0].relation,'partial');assert.equal(g.comparisons[0].footprintSeparation.status,'partial');
});
test('counter route hits exact actor and never cancels either route',()=>{
 const a=route('a','stem:a',['branch:a'],{}, 'stem:b'),b=route('b','stem:b',['branch:b']);
 const r=compareRouteEvidence({candidateId:'c',routes:[a,b],comparisonGroups:[]},{completeHour:true,participantSlots:[]});
 assert.equal(r.counterRouteContacts.length,1);assert.equal(r.counterRouteContacts[0].controllerRouteId,'a');assert.equal(r.counterRouteContacts[0].affectedRouteId,'b');assert.equal(r.counterRouteContacts[0].confirmed,null);
});
