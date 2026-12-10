import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFormationLayerCandidates} from '../../src/features/pattern/formation-layer-comparison.js';
import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const route=(id,kind,threat=null)=>({id,kind,ruleId:id,roles:{target:'a'},grounded:true,threatRouteIds:threat?[threat]:[]});
const pool=[route('s','support'),route('t','support'),route('d','damage'),route('r','rescue','d'),route('e','damage'),route('q','rescue','e')];
const candidate=mask=>{const routes=pool.filter((r,i)=>mask&(1<<i));if(routes.some(r=>r.kind==='rescue'&&!routes.some(t=>t.id===r.threatRouteIds[0])))return null;
 return {candidateId:'c',routes,threats:routes.filter(r=>r.kind==='damage').map(r=>({threatRouteId:r.id,rescueRouteIds:routes.filter(x=>x.threatRouteIds.includes(r.id)).map(x=>x.id),groundedRescueRouteIds:routes.filter(x=>x.threatRouteIds.includes(r.id)&&x.grounded).map(x=>x.id)}))};};
test('paired ternary counts match exhaustive worlds for every valid pair of six-route subgraphs',()=>{
 const cases=Array.from({length:64},(_,i)=>candidate(i)).filter(Boolean);
 for(const a of cases)for(const b of cases){
 const f=buildConditionalFormation(a),g=buildConditionalFormation(b),ids=[...new Set([...f.variables,...g.variables])],cells=Object.fromEntries(['satisfied','blocked','unresolved'].map(x=>[x,{satisfied:0,blocked:0,unresolved:0}]));
 const read=(h,w)=>{const m=evaluateConditionalFormation(h,new Map(h.variables.map(id=>[id,w.get(id)])),true).modeled;return m===null?'unresolved':m?'satisfied':'blocked';};
 for(let i=0;i<2**ids.length;i++){const w=new Map(ids.map((id,j)=>[id,Boolean(i&(1<<j))]));cells[read(f,w)][read(g,w)]++;}
 const q=compareFormationLayerCandidates(a,b);assert.equal(q.paired.status,'exact');assert.deepEqual(q.paired.cells,Object.fromEntries(Object.entries(cells).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([x,n])=>[x,String(n)]))])));
 assert.equal(q.actualFormation,null);
 }
 assert.equal(cases.length,36);
});
test('missing support stays unresolved, rescue additions and scope limitations remain distinct',()=>{
 const a=candidate(5),b=candidate(13),q=compareFormationLayerCandidates(a,b);
 assert.equal(q.addedRoutes[0].routeId,'r');assert.deepEqual(q.threatChanges[0].gainedGroundedRescueIds,['r']);assert.equal(q.paired.cells.blocked.satisfied,'1');
 const empty=compareFormationLayerCandidates(candidate(0),candidate(1));assert.equal(empty.paired.cells.unresolved.satisfied,'1');assert.equal(empty.paired.cells.unresolved.blocked,'1');
 assert.equal(compareFormationLayerCandidates(a,b,{complete:false}).paired,null);
 assert.equal(compareFormationLayerCandidates(candidate(1),candidate(3),{limit:1}).paired.status,'exact');
 assert.equal(compareFormationLayerCandidates(candidate(3),candidate(1),{limit:1}).paired.status,'exact');
});

test('same grounded route may change basis; ungrounded rescue enumeration is distinct from grounded coverage',()=>{
 const a=candidate(5),b=candidate(13);
 a.routes=a.routes.map(r=>({...r,groundingBasis:'original-grounded',sourceStateDiversity:['direct-root-route']}));
 b.routes=b.routes.map(r=>({...r,groundingBasis:r.id==='s'?'projection-grounded':'original-grounded',sourceStateDiversity:['direct-root-route'],grounded:r.id!=='r'}));
 b.threats=b.threats.map(t=>({...t,groundedRescueRouteIds:[]}));
 const q=compareFormationLayerCandidates(a,b);
 assert.equal(q.groundingChanges.length,0);assert.deepEqual(q.basisChanges.map(r=>r.routeId),['s']);
 assert.deepEqual(q.threatChanges[0].addedRescueIds,['r']);assert.deepEqual(q.threatChanges[0].gainedGroundedRescueIds,[]);
 const back=compareFormationLayerCandidates(b,candidate(1));assert.deepEqual(back.removedThreatIds,['d']);assert.equal(back.actualFormation,null);
});
