import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewJointHomogeneousFeasibility as solve} from './joint-homogeneous-feasibility.mjs';
import {reviewJointOrderedResourceSufficiency as joint} from './joint-ordered-resource-sufficiency.mjs';
import {reviewOrderedResourceSufficiency as previous} from './ordered-resource-sufficiency.mjs';
const v=(id,sign='positive')=>({id,sign}),o=(lower,upper)=>({lower,upper}),c=(id,coeff,strict=false)=>({id,strict,terms:Object.entries(coeff).map(([id,coefficient])=>({id,coefficient}))});
const run=(variables,orders,constraints)=>solve({variables,orders,constraints});
test('separately feasible actions are jointly inconsistent with cyclic pressure and positive extra demand',()=>{
 const variables=['s','t','a','b','d','e'].map(id=>v(id)),orders=[o('s','d'),o('t','a')],constraints=[c('generation',{s:1,a:-1,b:-1}),c('control',{t:1,d:-1,e:-1})];
 for(const constraint of constraints)assert.equal(run(variables,orders,[constraint]).feasible,true);
 const r=run(variables,orders,constraints);assert.equal(r.feasible,false);assert.equal(r.certificate.kind,'nonnegative-linear-combination-contradiction');assert.ok(BigInt(r.certificate.rhs)>0n);assert.equal(r.actualForce,null);
});
test('exact rational back substitution and scale normalization of strict conditions',()=>{
 const r=run([v('a'),v('b','unknown')],[],[c('ratio',{b:2,a:-1}),c('reverse',{a:1,b:-2})]);
 assert.equal(r.feasible,true);assert.deepEqual(r.witness,{a:{numerator:'1',denominator:'1'},b:{numerator:'1',denominator:'2'}});
 assert.equal(run([v('a','unknown')],[],[c('strict-zero',{a:0},true)]).feasible,false);
 assert.equal(run([v('a','unknown'),v('b','unknown')],[],[c('a>b',{a:1,b:-1},true),c('b>a',{b:1,a:-1},true)]).feasible,false);
});
test('zero weak domain, impossible signs, identity and budget',()=>{
 assert.equal(run([],[],[]).feasible,true);
 assert.equal(run([v('a','positive'),v('b','zero')],[o('a','b')],[]).feasible,false);
 assert.equal(run([v('a')],[],[c('foreign',{b:1})]).status,'invalid-input');
 assert.equal(run(Array.from({length:17},(_,i)=>v('x'+i)),[],[]).status,'unavailable');
});
const route=(from,to,available=true)=>({from,to,available});
test('joint Hall feasibility agrees with prior union-cut refutation and supplies a certificate',()=>{
 const input={supplies:[v('s'),v('t')],demands:['a','b','d','e'].map(id=>v(id)),orders:[o('s','d'),o('t','a')],routes:[route('s','a'),route('s','b'),route('t','d'),route('t','e')]};
 const prior=previous(input);assert.equal(prior.classification,'infeasible-in-all-modeled-scenarios');
 assert.deepEqual([...prior.impossibleCut.demandIds].sort(),['a','b','d','e']);
 const r=joint(input);assert.equal(r.classification,'infeasible-in-all-modeled-scenarios');assert.equal(r.existence.feasible,false);
});
test('ordered joint solver distinguishes all, none, some and budget',()=>{
 const input={supplies:[v('s')],demands:[v('a')],orders:[o('a','s')],routes:[route('s','a')]};
 assert.equal(joint(input).classification,'feasible-in-all-modeled-scenarios');
 assert.equal(joint({...input,routes:[route('s','a',null)]}).classification,'scenario-dependent');
 assert.equal(joint({...input,routes:[]}).classification,'infeasible-in-all-modeled-scenarios');
 assert.equal(joint({...input,orders:[]}).classification,'scenario-dependent');
});
test('independent exhaustive two-variable sign/order/constraint oracle',()=>{
 const signs=['zero','positive','unknown'],coeff=[-1,0,1],cs=coeff.flatMap(a=>coeff.map(b=>({a,b})));let cases=0;
 // Bound 3 suffices here: nonnegative two-variable coefficients -1/0/1
 // constrain only zero, ordering, equality, strict ordering, or a+b>0.
 for(const sa of signs)for(const sb of signs)for(const orders of [[],[o('a','b')],[o('b','a')]])for(const A of cs)for(const B of cs)for(const strictA of [false,true])for(const strictB of [false,true]){
  const variables=[v('a',sa),v('b',sb)],constraints=[c('A',A,strictA),c('B',B,strictB)];
  const valid=(x,s)=>s==='zero'?x===0:s==='positive'?x>0:true;
  let possible=false;
  for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){
   const x={a,b};if(!valid(a,sa)||!valid(b,sb)||orders.some(r=>x[r.lower]>x[r.upper]))continue;
   if(constraints.every(r=>r.terms.reduce((sum,t)=>sum+x[t.id]*t.coefficient,0)>=(r.strict?1:0)))possible=true;
  }
  const r=run(variables,orders,constraints);assert.equal(r.status,'diagnostic');assert.equal(r.feasible,possible,JSON.stringify({variables,orders,constraints}));cases++;
 }
 assert.equal(cases,8748);console.log('JOINT_HOMOGENEOUS_ORACLE '+JSON.stringify({cases}));
});
