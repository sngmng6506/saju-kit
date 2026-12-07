import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRetention} from './v29-retention.mjs';
const r=(id,state,required,options=[])=>({id,state,required,options});
test('shared dependency and conditional substitution',()=>{
 const x=analyzeRetention([r('a','supported',['A','C']),r('b','unresolved',['B','C']),r('d','opposed',['D']),r('e','conflicting',['E'])]);
 assert.deepEqual(x.supported.commonActors,['A','C']);
 assert.deepEqual(x.conditional.commonActors,['C']);
 assert.deepEqual(x.conditional.minimalLossSets,[['C'],['A','B']]);
 assert.equal(x.excluded.length,2);assert.equal(x.effectiveNecessity,null);
});
test('anchor alternatives, absorption, duplicate rejection and empty scope',()=>{
 const x=analyzeRetention([r('a','supported',['A'],[['B'],['C'],['B','D']])]);
 assert.deepEqual(x.supported.minimalRetainingSets,[['A','B'],['A','C']]);
 assert.deepEqual(x.supported.minimalLossSets,[['A'],['B','C']]);
 assert.equal(analyzeRetention([]).supported.commonActors,null);
 assert.deepEqual(analyzeRetention([r('x','supported',[])]).supported.minimalLossSets,[]);
 assert.throws(()=>analyzeRetention([r('x','supported',[]),r('x','supported',[])]));
 assert.equal(analyzeRetention([r('x','supported',['A','B'])],{maxActors:1}).supported.status,'budget-exceeded');
});
test('exhaustive small universe truth table and minimality',()=>{
 const actors=['A','B','C'];const sets=Array.from({length:8},(_,i)=>actors.filter((_,j)=>i&(1<<j)));
 const sub=(a,b)=>a.every(x=>b.includes(x));
 for(let mask=1;mask<256;mask++){
  const terms=sets.filter((_,i)=>mask&(1<<i));
  const x=analyzeRetention(terms.map((t,i)=>r(String(i),'supported',t))).supported;
  for(const s of sets){
   assert.equal(x.minimalRetainingSets.some(t=>sub(t,s)),terms.some(t=>sub(t,s)));
   assert.equal(x.minimalLossSets.some(t=>sub(t,s)),!terms.some(t=>t.every(a=>!s.includes(a))));
  }
  for(const t of x.minimalLossSets)assert.ok(t.every(a=>!terms.every(u=>u.some(b=>b!==a&&t.includes(b)))));
 }
});
