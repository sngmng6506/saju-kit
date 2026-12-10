import test from 'node:test';
import assert from 'node:assert/strict';
import {minimalFormationConditions,reviewCertificateInteractions} from './v57-minimal-formation-conditions.mjs';
import {evaluateConditionalFormation} from './v57-conditional-formation.mjs';
const f={supports:['s1','s2'],threats:[{threatId:'d',rescueIds:['r1','r2']},{threatId:'d2',rescueIds:[]}],variables:['s1','s2','d','r1','r2','d2']};
const map=xs=>new Map(xs.map(x=>[x.routeId,x.effective]));
const evaluate=m=>evaluateConditionalFormation(f,m).modeled;
test('factored certificates are exact, inclusion-minimal and not exponential lists',()=>{
 const result=minimalFormationConditions(f,new Map());
 assert.equal(result.satisfaction.certificateCount,'6');assert.equal(result.satisfaction.minAdditionalAssignments,3);assert.equal(result.blocking.minAdditionalAssignments,1);
 let products=[[]];for(const g of result.satisfaction.groups)products=products.flatMap(p=>g.choices.map(x=>[...p,x]));
 for(const p of products){assert.equal(evaluate(map(p)),true);for(let i=0;i<p.length;i++)assert.equal(evaluate(map(p.filter((_,j)=>i!==j))),null);}
 for(const b of result.blocking.alternatives){assert.equal(evaluate(map(b.assignments)),false);for(let i=0;i<b.assignments.length;i++)assert.equal(evaluate(map(b.assignments.filter((_,j)=>i!==j))),null);}
});
test('all ternary partial assignments agree with exhaustive completions',()=>{
 const ids=f.variables;
 function assignments(values){let a=[[]];for(const id of ids)a=a.flatMap(p=>values.map(v=>[...p,[id,v]]));return a;}
 const full=assignments([true,false]);
 for(const partial of assignments([true,false,null])){
 const a=new Map(partial),r=minimalFormationConditions(f,a),matching=full.filter(p=>p.every(([id,v])=>a.get(id)===null||a.get(id)===v));
 const results=matching.map(p=>evaluate(new Map(p)));
 assert.equal(r.satisfaction.possible,results.includes(true));assert.equal(r.blocking.possible,results.includes(false));
 }
});
test('unknown support coverage, scope and incompatible logical graphs remain unresolved',()=>{
 const missing={supports:[],threats:[{threatId:'d',rescueIds:[]}],variables:['d']};
 const r=minimalFormationConditions(missing,new Map());assert.equal(r.satisfaction.possible,false);assert.equal(r.blocking.possible,true);
 assert.equal(minimalFormationConditions(f,new Map(),false).satisfaction.possible,false);
 assert.throws(()=>minimalFormationConditions({...f,threats:[{threatId:'d',rescueIds:['s1']}]},new Map()),/disjoint/);
});
test('shared supply is a review, not a physical infeasibility proof',()=>{
 const r=minimalFormationConditions(f,new Map([['s1',true],['d',true]]));
 const inter={footprints:[{routeId:'s1'},{routeId:'d'},{routeId:'r1'}],interactions:[{leftRouteId:'s1',rightRouteId:'d',exactRescue:false,sharedPhysicalRootIds:['x'],sharedDonorActorIds:[],leftContacts:[{}],rightContacts:[]}]};
 const q=reviewCertificateInteractions(inter,new Map([['s1',true],['d',true]]),r);
 assert.equal(q.pairs[0].bothAssumed,true);assert.equal(q.pairs[0].restrictionContactObserved,true);assert.ok(q.missingFootprintRouteIds.includes('r2'));assert.equal(q.actualJointFeasibility,null);
});
