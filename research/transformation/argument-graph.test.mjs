import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateTransformationGraph as evaluate} from './argument-graph.mjs';
const node=(id,kind,dependencies=[],support=[id],opposition=[],candidateId='A')=>({id,kind,dependencies,support,opposition,candidateId});
const base=()=>[node('c','candidate'),node('f','formation',['c']),node('t','threat',['c']),node('r','rescue',['t']),node('x','residual',['t','r']),node('m','maintenance',['f','x']),node('s','special-pattern',['f','m'])];
function input(propositions=base(),complete=true){
 const evidence=[...new Set(propositions.flatMap(p=>[...p.support,...p.opposition]))].map(id=>({id,source:'synthetic',observation:id,candidateId:'A'}));
 return {policy:'test',propositions,evidence,coverage:[{candidateId:'A',threatIds:propositions.filter(p=>p.kind==='threat').map(p=>p.id),complete,basis:'synthetic enumeration'}]};
}
const state=(r,id)=>r.propositions.find(p=>p.id===id).status;
test('complete structural argument remains non-authoritative',()=>{
 const r=evaluate(input()); assert.equal(state(r,'s'),'supported'); assert.equal(r.decisionAuthority,false);
});
test('unknown formation blocks maintenance and special pattern',()=>{
 const a=input(); a.propositions.find(p=>p.id==='f').support=[];
 const r=evaluate(a); assert.equal(state(r,'m'),'unresolved'); assert.equal(state(r,'s'),'unresolved');
});
test('unknown or contested threat blocks clearance despite rescue evidence',()=>{
 for(const contested of [false,true]){
  const a=input(); const t=a.propositions.find(p=>p.id==='t');
  if(contested)t.opposition=['t']; else t.support=[];
  const r=evaluate(a); assert.equal(state(r,'x'),'unresolved'); assert.equal(state(r,'m'),'unresolved');
 }
});
test('unknown rescue does not clear supported threat',()=>{
 const a=input(); a.propositions.find(p=>p.id==='r').support=[];
 assert.equal(state(evaluate(a),'x'),'unresolved');
});
test('missing coverage blocks maintenance even with empty threat list',()=>{
 const a=input([node('c','candidate'),node('f','formation',['c']),node('m','maintenance',['f'])],false);
 assert.equal(state(evaluate(a),'m'),'unresolved');
 delete a.coverage; assert.equal(state(evaluate(a),'m'),'unresolved');
});
test('coverage mismatch and unassessed threat fail closed',()=>{
 const a=input(); a.coverage[0].threatIds=[]; assert.throws(()=>evaluate(a),/coverage threat mismatch/);
 const b=input([...base(),node('t2','threat',['c'])]); assert.throws(()=>evaluate(b),/unassessed threat/);
});
test('rescue cannot clear a different threat',()=>{
 const p=base(); p.push(node('t2','threat',['c'])); p.find(n=>n.id==='x').dependencies=['t2','r'];
 assert.throws(()=>evaluate(input(p)),/rescue bound to another threat/);
});
test('reverse dependency rejected',()=>{
 const a=input(); a.propositions.find(p=>p.id==='f').dependencies.push('m');
 assert.throws(()=>evaluate(a),/invalid dependency/);
});
test('duplicate observation is not counted and different sources stay separate',()=>{
 const a=input(); a.evidence.push({id:'alias',source:'synthetic',observation:'f',candidateId:'A'},{id:'other',source:'second',observation:'f',candidateId:'A'});
 a.propositions.find(p=>p.id==='f').support.push('alias','other');
 assert.equal(evaluate(a).propositions.find(p=>p.id==='f').support.length,2);
});
test('evaluation invariant to proposition order and does not mutate input',()=>{
 const a=input(); const before=JSON.stringify(a); const r=evaluate(a);
 assert.equal(JSON.stringify(a),before);
 assert.deepEqual(evaluate({...a,propositions:[...a.propositions].reverse()}),r);
});
