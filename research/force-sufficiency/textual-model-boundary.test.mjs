import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceEffectClauses,evaluateSourceClauseScenario} from '../../src/features/pattern/outcome-source-effect-policy.js';
import {elementRelation} from '../../src/core/elements.js';
import {reviewResourceSufficiency} from './resource-sufficiency-envelope.mjs';
const families={
 'generation-source-excess':['generate','source','excessive','target-adverse-condition'],
 'generation-target-excess':['generate','target','excessive','source-depletion-condition'],
 'generation-strong-source-release':['generate','source','strong','source-moderation-condition'],
 'control-target-resistance':['control','target','resistant','source-adverse-condition'],
 'control-weak-target':['control','target','weak','target-injury-condition']
};
test('existing textual owner preserves all five distinct conditional families across all elements',()=>{
 const rows=sourceEffectClauses();assert.equal(rows.length,25);assert.equal(new Set(rows.map(r=>r.id)).size,25);
 for(const [family,expected] of Object.entries(families)){
  const xs=rows.filter(x=>x.family===family);assert.equal(xs.length,5);assert.equal(new Set(xs.map(x=>x.fromElement)).size,5);
  for(const x of xs){
   assert.deepEqual([x.kind,x.role,x.predicate,x.consequence],expected);
   assert.deepEqual(elementRelation(x.fromElement,x.toElement),{type:x.kind,direction:'left-to-right'});
   assert.equal(x.authority,'source-conditional-only');assert.equal(x.actualEffectRule,false);
  }
 }
});
test('all signed source scenarios preserve actual efficacy as unresolved',()=>{
 const states=['supported','opposed','conflicting','unresolved'];let cases=0;
 for(const c of sourceEffectClauses())for(const scope of ['complete','partial'])for(const relationState of states)for(const predicateState of states){
  const r=evaluateSourceClauseScenario(c.id,{scope,relationState,predicateState});
  assert.equal(r.status,scope==='complete'?'diagnostic':'partial');
  assert.equal(r.actualEffectState,'unresolved');assert.equal(r.effectConfirmed,null);assert.equal(r.selectionAuthority,false);
  cases++;
 }
 console.log('TEXTUAL_CONDITIONAL_BOUNDARY '+JSON.stringify({cases}));assert.equal(cases,800);
});
test('optional resource feasibility is monotone in capacity and cannot encode adverse excess as infeasibility',()=>{
 let cases=0;
 for(let d=0;d<=5;d++)for(let s=0;s<=5;s++)for(let t=s;t<=10;t++){
  const fixed=(id,n)=>({id,min:n,max:n});
  const run=n=>reviewResourceSufficiency({supplies:[fixed('s',n)],demands:[fixed('d',d)],routes:[{from:'s',to:'d',available:true}]});
  const a=run(s),b=run(t);
  assert.equal(a.status,'diagnostic');assert.equal(b.status,'diagnostic');
  if(a.adverse.feasible)assert.equal(b.adverse.feasible,true);
  assert.equal(b.actualSufficiency,null);cases++;
 }
 console.log('OPTIONAL_CAPACITY_MONOTONICITY '+JSON.stringify({cases}));assert.equal(cases,306);
});
