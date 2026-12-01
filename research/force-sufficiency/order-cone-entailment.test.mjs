import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewOrderEntailment as review} from './order-cone-entailment.mjs';
import {reviewOrderedResourceSufficiency as resource} from './ordered-resource-sufficiency.mjs';
const v=(id,sign='positive')=>({id,sign}),o=(lower,upper)=>({lower,upper}),t=(id,coefficient)=>({id,coefficient});
const run=(variables,orders,terms)=>review({variables,orders,terms});
test('weak order entails one demand, not sum of two demands',()=>{
 const vs=['s','a','b'].map(id=>v(id)),orders=[o('a','s'),o('b','s')];
 assert.equal(run(vs,orders,[t('s',1),t('a',-1)]).classification,'entailed');
 const r=run(vs,orders,[t('s',1),t('a',-1),t('b',-1)]);
 assert.equal(r.classification,'scenario-dependent');assert.ok(r.violatingWitness.margin<0);assert.ok(r.satisfyingWitness.margin>=0);
 assert.equal(r.actualForce,null);
});
test('positive strictness yields refutation despite zero being in closed cone',()=>{
 const r=run([v('s'),v('a'),v('b')],[o('s','a')],[t('s',1),t('a',-1),t('b',-1)]);
 assert.equal(r.classification,'refuted');assert.equal(r.satisfyingWitness,null);assert.equal(r.certificate.maxIndicatorMargin,0);
 const q=run([v('s'),v('a'),v('b','unknown')],[o('s','a')],[t('s',1),t('a',-1),t('b',-1)]);
 assert.equal(q.classification,'scenario-dependent');
 assert.equal(q.satisfyingWitness.values.b,0);
});
test('transitive order, equality cycles and impossible positivity are explicit',()=>{
 const vs=['a','b','c'].map(id=>v(id));
 assert.equal(run(vs,[o('a','b'),o('b','c')],[t('c',1),t('a',-1)]).classification,'entailed');
 assert.equal(run(vs,[o('a','b'),o('b','a')],[t('b',1),t('a',-1)]).classification,'entailed');
 assert.equal(run([v('a'),v('b','unknown'),v('c','zero')],[o('a','b'),o('b','c')],[]).status,'inconsistent-assumptions');
});
test('invalid model cannot manufacture sufficiency',()=>{
 assert.equal(run([v('a'),v('a')],[],[]).status,'invalid-input');
 assert.equal(run([v('a')],[o('a','missing')],[]).status,'invalid-input');
 assert.equal(run([v('a')],[],[t('a',0.2)]).status,'invalid-input');
 assert.equal(run(Array.from({length:17},(_,i)=>v('v'+i)),[],[]).status,'unavailable');
});
const route=(from,to,available=true)=>({from,to,available});
test('ordered joint resource certificates respect shared budgets and unknown routes',()=>{
 const a=resource({supplies:[v('s')],demands:[v('a'),v('b')],orders:[o('a','s'),o('b','s')],routes:[route('s','a'),route('s','b')]});
 assert.equal(a.classification,'scenario-dependent');assert.ok(a.feasibleWitness);assert.ok(a.infeasibleWitness);
 const b=resource({supplies:[v('s'),v('t')],demands:[v('a'),v('b')],orders:[o('a','s'),o('b','t')],routes:[route('s','a'),route('t','b')]});
 assert.equal(b.classification,'feasible-in-all-modeled-scenarios');
 const c=resource({supplies:[v('s')],demands:[v('a'),v('b')],orders:[o('s','a')],routes:[route('s','a'),route('s','b',null)]});
 assert.equal(c.classification,'infeasible-in-all-modeled-scenarios');assert.ok(c.impossibleCut);
 const d=resource({supplies:[v('s')],demands:[v('a')],orders:[o('a','s')],routes:[route('s','a',null)]});
 assert.equal(d.classification,'scenario-dependent');
});
test('independent exhaustive integer witness oracle on three-variable order cones',()=>{
 const names=['a','b','c'],signs=['zero','positive','unknown'],cs=[-1,0,1],pairs=[['a','b'],['b','c'],['a','c']];
 let cases=0;
 for(let g=0;g<27;g++){
  const orders=pairs.flatMap(([a,b],i)=>{const x=Math.floor(g/3**i)%3;return x===0?[]:[x===1?o(a,b):o(b,a)];});
  for(let s=0;s<27;s++){
   const variables=names.map((id,i)=>v(id,signs[Math.floor(s/3**i)%3]));
   const values=[];
   for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let c=0;c<=5;c++){
    const x={a,b,c};if(variables.some(q=>q.sign==='zero'&&x[q.id]!==0||q.sign==='positive'&&x[q.id]===0)||orders.some(q=>x[q.lower]>x[q.upper]))continue;values.push(x);
   }
   for(let k=0;k<27;k++){
    const terms=names.map((id,i)=>t(id,cs[Math.floor(k/3**i)%3])),r=run(variables,orders,terms);
    if(!values.length)assert.equal(r.status,'inconsistent-assumptions');
    else{
     const outcomes=new Set(values.map(x=>terms.reduce((n,q)=>n+x[q.id]*q.coefficient,0)>=0));
     assert.equal(r.classification,outcomes.size===2?'scenario-dependent':outcomes.has(true)?'entailed':'refuted');
    }
    cases++;
   }
  }
 }
 assert.equal(cases,19683);console.log('ORDER_CONE_ORACLE '+JSON.stringify({cases,domain:'three variables; integer 0..5 representatives; coefficients -1,0,1'}));
});
