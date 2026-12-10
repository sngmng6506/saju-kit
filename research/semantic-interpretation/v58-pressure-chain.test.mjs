import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSupplyPressureChain,buildPressureChain} from './v58-pressure-chain.mjs';
import {tracePressureDependencies} from '../../src/features/pattern/outcome-pressure-dependency.js';
const p=(actorId,element,rootIds=['r'],rootedGenerationIds=[],combinationContactIds=[])=>({actorId,element,rootIds,rootedGenerationIds,combinationContactIds});
const key=(...xs)=>JSON.stringify(xs);
const route=id=>[{routeId:'r',kind:'support',sources:[{type:'original',supplies:[{actorId:id}]}]}];
test('exact protection and mediation topology; combination is a blocker not an effective restriction',()=>{
 const profiles=[p('wood','wood'),p('earth','earth'),p('metal','metal')],pressure=key('wood','earth');
 const q=analyzeSupplyPressureChain(profiles,route('earth'),'rooted');
 assert.ok(q.paths.some(x=>x.targetPressureId===pressure&&x.kind==='protection'&&x.helperActorId==='metal'));
 assert.ok(q.closure.pressureRanks.some(x=>x.id===pressure));assert.equal(q.routes[0].pressureFree,false);assert.equal(q.routes[0].chainReachable,true);assert.equal(q.routes[0].actualEffect,null);
 const b=analyzeSupplyPressureChain([p('wood','wood'),p('earth','earth'),p('metal','metal',['r'],[],['combine'])],route('earth'),'rooted');
 assert.ok(!b.closure.pressureRanks.some(x=>x.id===pressure));assert.equal(b.routes[0].chainReachable,false);
 const m=analyzeSupplyPressureChain([p('wood','wood'),p('earth','earth'),p('fire','fire')],[],'rooted');
 assert.ok(m.paths.some(x=>x.targetPressureId===pressure&&x.kind==='mediation'&&x.helperActorId==='fire'));
});
test('wider pressure scope retains ungrounded controllers; direct and indirect alternatives are distinct',()=>{
 const profiles=[p('wood','wood',[]),p('earth','earth'),p('metal','metal')];
 const a=analyzeSupplyPressureChain(profiles,route('earth'),'rooted'),b=analyzeSupplyPressureChain(profiles,route('earth'),'all-visible');
 assert.equal(a.routes[0].pressureFree,true);assert.equal(b.routes[0].pressureFree,false);
 const d=buildPressureChain([p('water','water'),p('wood','wood',['x'],['water'])],'rooted');
 assert.deepEqual(d.optionsByActor.get('wood').map(o=>o.donorActorId),[null,'water']);
 assert.throws(()=>buildPressureChain([p('wood','wood',[],['missing'])],'rooted'));
});
test('existing least closure cannot self-seed circular protection',()=>{
 const path=(id,targetPressureId,dependencies)=>({id,targetPressureId,dependencies,otherBlockers:[]});
 const a=tracePressureDependencies(['a','b'],[path('x','a',['b']),path('y','b',['a'])]);
 assert.deepEqual(a.pressureRanks,[]);assert.deepEqual(a.unseededCycles,[['a','b']]);
 const b=tracePressureDependencies(['a','b'],[path('x','a',['b']),path('y','b',['a']),path('seed','b',[])]);
 assert.deepEqual(new Map(b.pressureRanks.map(r=>[r.id,r.rank])),new Map([['b',0],['a',1]]));
});
test('all visible pressure closure is no more permissive across all five-element subsets',()=>{
 const es=['wood','fire','earth','metal','water'];let cases=0;
 for(let mask=1;mask<32;mask++)for(let rooted=1;rooted<32;rooted++){
 const profiles=es.flatMap((e,i)=>mask&(1<<i)?[p(e,e,rooted&(1<<i)?['r'+i]:[])]:[]);
 const routes=profiles.filter(x=>x.rootIds.length).flatMap(x=>route(x.actorId).map(r=>({...r,routeId:x.actorId})));
 const a=analyzeSupplyPressureChain(profiles,routes,'rooted'),b=analyzeSupplyPressureChain(profiles,routes,'all-visible');
 for(let i=0;i<a.routes.length;i++){assert.ok(!b.routes[i].chainReachable||a.routes[i].chainReachable);assert.ok(!b.routes[i].pressureFree||a.routes[i].pressureFree);}
 cases++;
 }
 assert.equal(cases,961);
});
