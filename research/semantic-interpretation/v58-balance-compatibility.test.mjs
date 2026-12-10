import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionBalanceFormation,reviewBalanceBranch} from '../../src/features/pattern/formation-balance-compatibility.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
test('balance event partition matches complete enumeration with fixed assumptions',()=>{
 let cases=0;
 const positive=['s','t','r'];
 for(let mask=0;mask<8;mask++)for(const damage of [[],['d']])for(let seed=0;seed<81;seed++){
 const p=positive.filter((_,i)=>mask&(1<<i)),a=new Map();let z=seed;
 for(const id of f.variables){const v=z%3;z=Math.floor(z/3);if(v!==0)a.set(id,v===1);}
 const x=partitionBalanceFormation(f,p,damage,a),free=f.variables.filter(id=>!a.has(id)),counts=Array.from({length:4},()=>({total:0,satisfied:0,blocked:0,unresolved:0}));
 for(let i=0;i<2**free.length;i++){const w=new Map([...a,...free.map((id,j)=>[id,Boolean(i&(1<<j))])]);const k=Number(p.some(id=>w.get(id)))*1+Number(damage.some(id=>w.get(id)))*2;const e=evaluateConditionalFormation(f,w,true);counts[k].total++;counts[k][e.modeled===true?'satisfied':e.modeled===false?'blocked':'unresolved']++;}
 for(const cell of x.cells){const k=Number(cell.positiveEffective)+2*Number(cell.damageEffective);assert.deepEqual(cell.counts,Object.fromEntries(Object.entries(counts[k]).map(([k,v])=>[k,String(v)])));}
 cases++;
 }
 assert.equal(cases,1296);
});
test('same actor may help and harm yet both are compatible under exact rescue',()=>{
 const x=partitionBalanceFormation(f,['s','r'],['d']);assert.equal(x.bothEffectiveCompatibleWithModeledFormation,true);assert.equal(x.damageAbsenceRequiredForModeledFormation,false);
 const y=partitionBalanceFormation({candidateId:'c',supports:['s'],threats:[{threatId:'d',rescueIds:[]}],variables:['s','d']},['s'],['d']);assert.equal(y.positiveRequiredForModeledFormation,true);assert.equal(y.damageAbsenceRequiredForModeledFormation,true);assert.equal(y.bothEffectiveCompatibleWithModeledFormation,false);
 assert.equal(partitionBalanceFormation(f,['s'],['d'],new Map([['s',false],['t',false]])).positiveRequiredForModeledFormation,null);
 assert.throws(()=>partitionBalanceFormation(f,['d'],[]));
});
test('only balance members and exact grounded roles enter partition',()=>{
 const a=(id,member)=>({actorId:id,stem:'甲',element:'wood',balanceMembership:member,pattern:[{routeId:'s',grounded:true},{routeId:'t',grounded:false}],damage:[{routeId:'d'}]});
 const x=reviewBalanceBranch(f,{assumedDirection:'weak',actors:[a('a',true),a('b',false)]},['s','d']);assert.deepEqual(x.actors.map(a=>a.actorId),['a']);assert.deepEqual(x.partition.positiveIds,['s']);assert.equal(x.actors[0].roleState,'mixed');assert.equal(x.actualUsefulElement,null);
});
