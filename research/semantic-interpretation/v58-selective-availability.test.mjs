import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionAvailability,reviewSelectiveAvailability,reviewOpposingSupplyContacts} from './v58-selective-availability.mjs';
const p=(actorId,directRootIds,donors=[])=>({actorId,directRootIds,donors:donors.map(actorId=>({actorId,physicalRootIds:['r']}))});
const s=(supplies,witnessId='w')=>({type:'original',ruleId:'rule',witnessId,alternativeId:null,supplies});
const r=(routeId,kind,sources)=>({routeId,kind,sources});
test('supply exclusion preserves direct and alternative donor witnesses without mixing sources',()=>{
 const routes=[r('s','support',[s([p('a',[],['b','c'])])]),r('d','damage',[s([p('b',['r'])])]),r('q','rescue',[s([p('a',['r']),p('b',['r'])]),s([p('c',['r'])],'w2')])];
 const x=partitionAvailability(routes,new Set(['b']));assert.deepEqual(x.retained,['s','q']);assert.deepEqual(x.lost,['d']);assert.equal(x.sourceReviews[2].retainedSources[0].witnessId,'w2');
 const y=partitionAvailability(routes,new Set(['a']));assert.deepEqual(y.retained,['d','q']);assert.deepEqual(y.lost,['s']);
 const z=partitionAvailability(routes,new Set(['b','c']));assert.deepEqual(z.lost,['s','d','q']);
});
test('one exact actor can selectively affect damage, positive routes, or both; gate differs from retraction',()=>{
 const f={candidateId:'c',supports:['s'],threats:[{threatId:'d',rescueIds:[]}],variables:['s','d']};
 const routes=[r('s','support',[s([p('a',['r'])])]),r('d','damage',[s([p('b',['r'])])])];
 const a=reviewSelectiveAvailability(f,routes,'a');assert.equal(a.category,'positive-only-loss');assert.equal(a.gateState,'modeled-condition-blocked');assert.equal(a.retractedState,'modeled-condition-blocked');
 const b=reviewSelectiveAvailability(f,routes,'b');assert.equal(b.category,'damage-only-loss');assert.equal(b.gateState,'modeled-conditions-unresolved');assert.equal(b.retractedState,'modeled-conditions-unresolved');
 const both=reviewSelectiveAvailability(f,[routes[0],r('d','damage',[s([p('a',['r'])])])],'a');assert.equal(both.category,'mixed-role-loss');assert.equal(both.actualFormation,null);
});
test('inherited exact threat edge and independent control edge remain distinct',()=>{
 const grounded=[r('q','rescue',[s([p('a',['r']),p('b',['r'])])]),r('d','damage',[s([p('a',['r'])])])];
 const edge={id:'e',kind:'control',fromActorId:'a',toActorId:'b'};
 const i={footprints:[{routeId:'q',edges:[edge,{id:'f',kind:'control',fromActorId:'b',toActorId:'a'}]},{routeId:'d',edges:[edge]}]};
 const c={routes:[{id:'q',threatRouteIds:['d']},{id:'d',threatRouteIds:[]}]};
 const rows=reviewOpposingSupplyContacts(c,i,grounded);assert.equal(rows.length,1);assert.equal(rows[0].exactRescue,true);assert.deepEqual(rows[0].sharedSupplyActorIds,['a']);assert.ok(rows[0].contacts.some(x=>x.sharedExactEdge));assert.ok(rows[0].contacts.some(x=>!x.sharedExactEdge));assert.equal(rows[0].actualConflict,null);
});
test('source availability matches explicit option enumeration',()=>{
 const as=['a','b','c'],sets=Array.from({length:8},(_,i)=>as.filter((_,j)=>i&(1<<j)));let cases=0;
 for(const own of [false,true])for(const donors of sets)for(const excluded of sets){
 const ds=donors.filter(x=>x!=='a'),source=s([p('a',own?['r']:[],ds)]);
 const options=[...(own?[['a']]:[]),...ds.map(x=>['a',x])];
 assert.equal(partitionAvailability([r('x','support',[source])],new Set(excluded)).retained.length>0,options.some(xs=>xs.every(x=>!excluded.includes(x))));cases++;
 }
 assert.equal(cases,128);
});
