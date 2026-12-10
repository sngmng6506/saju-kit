import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFormationInvariants} from '../../src/features/pattern/formation-invariants.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
const obj=(id,routeId,effective)=>({id,clauses:[[[{routeId,effective}]]],reference:{}});
const scenario=(id,...objectives)=>({id,objectives,roleConflicts:[]});
test('invariants equal brute force across explicit assumptions and alternative unions',()=>{
 let cases=0;
 const layouts=[[],[scenario('a',obj('x','s',true))],[scenario('a',obj('x','s',true)),scenario('b',obj('x','s',false))],[scenario('a',obj('x','d',true),obj('y','r',false)),scenario('b',obj('x','t',true))]];
 const state=(y,n)=>y+n===0?'no-modeled-formation':n===0?'required-effective':y===0?'required-ineffective':'both-possible';
 for(const ss of layouts)for(let seed=0;seed<81;seed++){
 const a=new Map();let z=seed;for(const id of f.variables){const v=z%3;z=Math.floor(z/3);if(v)a.set(id,v===1);}
 const q=reviewFormationInvariants(f,a,ss),free=f.variables.filter(id=>!a.has(id)),worlds=[];
 for(let i=0;i<2**free.length;i++){const w=new Map([...a,...free.map((id,j)=>[id,Boolean(i&(1<<j))])]);if(evaluateConditionalFormation(f,w,true).modeled===true)worlds.push(w);}
 const matching=(w,s)=>s.objectives.every(o=>o.clauses.every(c=>c.some(t=>t.every(l=>w.get(l.routeId)===l.effective))));
 const common=ss.length?worlds.filter(w=>ss.some(s=>matching(w,s))):worlds;
 for(const r of q.routes){const yes=worlds.filter(w=>w.get(r.routeId)).length,no=worlds.length-yes;assert.equal(r.baseline.state,state(yes,no));assert.equal(r.baseline.effectiveFormationCount,String(yes));for(const sr of r.scenarios){const ww=worlds.filter(w=>matching(w,ss.find(s=>s.id===sr.scenarioId))),y=ww.filter(w=>w.get(r.routeId)).length;assert.equal(sr.state,state(y,ww.length-y));assert.equal(sr.effectiveFormationCount,String(y));}const y=common.filter(w=>w.get(r.routeId)).length;assert.equal(r.commonState,state(y,common.length-y));}
 assert.equal(q.complete,true);cases++;
 }assert.equal(cases,324);
});
test('empty worlds, alternative opposition, explicit assumptions and budget are distinct',()=>{
 const a=scenario('a',obj('x','s',true)),b=scenario('b',obj('x','s',false)),empty=scenario('empty',obj('x','d',true),obj('y','r',false));
 const q=reviewFormationInvariants(f,new Map(),[a,b,empty]);const s=q.routes.find(r=>r.routeId==='s');assert.equal(s.commonState,'both-possible');assert.equal(s.oppositeRequiredAcrossAlternatives,true);assert.deepEqual(q.excludedEmptyScenarioIds,['empty']);
 const p=reviewFormationInvariants(f,new Map(),[a,empty]);assert.equal(p.routes.find(r=>r.routeId==='s').selectionIntroducedInvariant,true);
 const z=reviewFormationInvariants(f,new Map([['s',false],['t',false]]),[a]);assert.ok(z.routes.every(r=>r.commonState==='no-modeled-formation'));assert.equal(z.routes[0].explicitAssumption,false);
 const limited=reviewFormationInvariants(f,new Map(),[a],{totalVisitLimit:1});assert.equal(limited.complete,false);assert.ok(limited.routes.every(r=>r.commonState==='budget-exceeded'));assert.equal(limited.routes[0].scenarios[0].effectiveFormationCount,null);
});
