import test from 'node:test';
import assert from 'node:assert/strict';
import {countJointObjective,compareJointObjectives} from '../../src/features/pattern/formation-joint-compatibility.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
const lit=(routeId,effective=true)=>({routeId,effective}),o=(id,clauses)=>({id,clauses,reference:{}});
const p=o('balance',[[[lit('s')],[lit('t')]]]),c=o('climate',[[[lit('s',false)],[lit('d',false)]]]),u=o('body-use',[[[lit('r')]],[[lit('d',false)]]]),m=o('mangpai',[[[lit('t')],[lit('d')]]]);
test('joint count equals complete enumeration for all nonempty objective subsets and ternary assumptions',()=>{
 let cases=0;
 for(let mask=1;mask<16;mask++)for(let seed=0;seed<81;seed++){
 const objectives=[p,c,u,m].filter((_,i)=>mask&(1<<i)),a=new Map();let z=seed;for(const id of f.variables){const v=z%3;z=Math.floor(z/3);if(v)a.set(id,v===1);}
 const q=countJointObjective(f,objectives,a),free=f.variables.filter(id=>!a.has(id)),n={total:0,satisfied:0,blocked:0,unresolved:0};
 for(let i=0;i<2**free.length;i++){const w=new Map([...a,...free.map((id,j)=>[id,Boolean(i&(1<<j))])]);if(!objectives.every(o=>o.clauses.every(c=>c.some(t=>t.every(l=>w.get(l.routeId)===l.effective)))))continue;const e=evaluateConditionalFormation(f,w,true);n.total++;n[e.modeled===true?'satisfied':e.modeled===false?'blocked':'unresolved']++;}
 assert.equal(q.status,'exact');assert.deepEqual(q.counts,Object.fromEntries(Object.entries(n).map(([k,v])=>[k,String(v)])));cases++;
 }assert.equal(cases,1215);
});
test('individually possible conditions can conflict only jointly; exact minimal set',()=>{
 const a=o('balance',[[[lit('s')]]]),b=o('climate',[[[lit('s',false)]]]),x=compareJointObjectives(f,[a,b,m]);assert.equal(x.state,'joint-only-obstruction');assert.deepEqual(x.minimalConflicts,[['balance','climate']]);assert.equal(x.jointUnderFixedMangpaiRoles,false);
 const y=compareJointObjectives(f,[a],new Map(),[{actorId:'x',workIds:['a','b'],actualConflict:null}]);assert.equal(y.state,'jointly-possible');assert.equal(y.jointUnderFixedMangpaiRoles,false);
 const z=compareJointObjectives(f,[a],new Map(),[],1);assert.equal(z.state,'budget-exceeded');assert.equal(z.joint.counts,null);assert.equal(z.conflictSearchComplete,false);
 assert.equal(compareJointObjectives(f,[o('empty',[[]])]).state,'individual-obstruction');
 assert.equal(compareJointObjectives(f,[o('true',[[[]]])]).state,'jointly-possible');
 assert.equal(compareJointObjectives(f,[a],new Map([['s',false],['t',false]])).state,'no-modeled-formation');
});
