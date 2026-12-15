import test from 'node:test';
import assert from 'node:assert/strict';
import {solveAllocationCoexistence as solve} from '../src/features/service/parallel-formation-allocation-v1.js';
import {projectNativeFormationEvidence as project} from '../src/features/service/parallel-formation-native-evidence-v1.js';
const plan=(id,...partnerPairs)=>({id,partnerPairs});
const row=(id,plans,exhaustive=true)=>({id,modeled:true,exhaustive,plans});
const pairs=(...choices)=>choices.map(c=>plan(c,['x',c]));
test('three-way conflict invisible to all pairwise tests',()=>{
 const r=solve([row('A',pairs('a','b')),row('B',pairs('a','c')),row('C',pairs('b','c'))]);
 assert.equal(r.status,'exact-within-allocation-model');
 assert.deepEqual(r.minimalConflictSets,[['A','B','C']]);
 assert.equal(r.maximumCompatibleSize,2);
 assert.equal(r.maximalCompatibleSubsets.length,3);
 assert.ok(r.subsets.filter(s=>s.candidateIds.length===2).every(s=>s.state==='compatible-in-model'&&s.witness.length===2));
 assert.equal(r.actualCompatibility,null);
});
test('sharing the same exact combination does not create conflict',()=>{
 const r=solve([row('ordinary',pairs('a')),row('huaqi',[plan('same',['a','x'])])]);
 assert.equal(r.maximumCompatibleSize,2);
 assert.deepEqual(r.minimalConflictSets,[]);
});
test('incomplete samples do not prove incompatibility; positive witnesses still count',()=>{
 const r=solve([row('A',pairs('a'),false),row('B',pairs('b')),row('C',pairs('a'))]);
 assert.equal(r.status,'incomplete-model-search');
 assert.equal(r.subsets.find(s=>s.candidateIds.join()==='A,B').state,'unresolved');
 assert.equal(r.subsets.find(s=>s.candidateIds.join()==='A,C').state,'compatible-in-model');
 assert.deepEqual(r.minimalConflictSets,[['B','C']]);
 assert.equal(r.maximumCompatibleSize,null);
 assert.equal(r.maximalCompatibleSubsets,null);
});
test('unmodeled candidates are separate, not implicitly feasible or blocked',()=>{
 const r=solve([row('A',pairs('a')),{id:'follow',modeled:false,reason:'not-modeled'}]);
 assert.deepEqual(r.unmodeled,[{candidateId:'follow',reason:'not-modeled'}]);
 assert.equal(r.maximumCompatibleSize,1);
 assert.equal(r.subsets.length,1);
});
test('visit and candidate budgets do not produce false negative results',()=>{
 assert.equal(solve([row('A',pairs('a'))],{visitLimit:0}).subsets[0].state,'unresolved');
 assert.equal(solve(Array.from({length:11},(_,i)=>row('C'+i,pairs('a')))).status,'candidate-budget-exceeded');
 assert.throws(()=>solve([row('A',[plan('bad',['a','b'],['a','c'])])]));
});
test('exhaustive empty modeled allocation blocks singleton and supersets',()=>{
 const r=solve([row('A',[]),row('B',pairs('b'))]);
 assert.deepEqual(r.minimalConflictSets,[['A']]);
 assert.equal(r.subsets.find(s=>s.candidateIds.join()==='A,B').reason,'known-blocked-subset');
});
test('native projection preserves obligations and exact day-pair actor identity',()=>{
 const candidates=[{id:'ordinary:a',kind:'ordinary',family:'officer',nativeCandidateId:'a'},
  {id:'special:huaqi:id',kind:'special',family:'huaqi',nativeScreen:{formationId:'id',requirements:['pair-transformation']}},
  {id:'special:follow',kind:'special',family:'follow-wealth'}];
 const w={ruleId:'r',witnessId:'w',screen:'unresolved',hypothesis:'supported',requires:['effective'],unresolvedConditions:['force']};
 const p={id:'p',partnerPairs:[['visible:day','visible:year']],support:w,rescues:[],anchorAssignments:[]};
 const bundle={formationScope:{hypotheses:[{family:'ordinary',obligations:[{id:'applicable',status:'unresolved'}]},{family:'huaqi',obligations:[{id:'effective-h7',status:'unresolved'}]}],
  formations:[{id:'id',layer:'stem',dayParticipates:true,positions:['month','day']}],actors:[{id:'visible:month'},{id:'visible:day'}],h7:{status:'not-evaluated'}},
  compoundEvidence:{decisionReview:{candidates:[{candidateId:'a',decisions:{formation:{blockers:['no-policy']}},jointHypothesis:{search:{observed:{allocationReview:{status:'conditional-allocations-observed',exhaustive:true,samples:[p]}}}}}],
  conditionalInterpretation:{candidates:[{candidateId:'a',status:'conditional',formationRoutes:[w],breakageRoutes:[],rescueRoutes:[],regulationRoutes:[],exceptionRoutes:[]}]}}}};
 const r=project(candidates,bundle);
 assert.deepEqual(r.conditions[0].support[0].unresolvedConditions,['force']);
 assert.deepEqual(r.conditions[0].decisionBlockers.formation,['no-policy']);
 assert.equal(r.conditions[1].h7Status,'not-evaluated');
 assert.deepEqual(r.allocationEvidence[1].plans[0].partnerPairs,[['visible:month','visible:day']]);
 assert.deepEqual(r.allocationCoexistence.minimalConflictSets,[['ordinary:a','special:huaqi:id']]);
 assert.equal(r.allocationCoexistence.unmodeled[0].candidateId,'special:follow');
 assert.equal(r.actualFormation,null);
});
test('differential exhaustive reference for 256 deterministic small plan populations',()=>{
 let seed=42;const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>16)%n;
 for(let run=0;run<256;run++){
  const n=1+rand(5),rows=Array.from({length:n},(_,i)=>row('c'+i,Array.from({length:rand(4)},(_,j)=>plan('p'+j,...(rand(3)?[['x','v'+rand(4)]]:[])))));
  const result=solve(rows);
  assert.equal(result.status,'exact-within-allocation-model');
  const yes=new Map();
  function brute(remaining,chosen=[]){
   if(!remaining.length){
    const all=chosen.flatMap(x=>x.partnerPairs);
    return all.every(([a,b])=>all.every(([c,d])=>a!==c||b===d));
   }
   return remaining[0].plans.some(p=>brute(remaining.slice(1),[...chosen,p]));
  }
  for(let m=1;m<(1<<n);m++){
   const selected=rows.filter((_,i)=>m&(1<<i)),ids=selected.map(x=>x.id),expected=brute(selected);
   yes.set(m,expected);
   assert.equal(result.subsets.find(s=>JSON.stringify(s.candidateIds)===JSON.stringify(ids)).state==='compatible-in-model',expected);
  }
  const expected=[...yes].filter(([m,v])=>!v&&[...yes].every(([k,q])=>m===k||(m&k)!==k||q)).map(([m])=>JSON.stringify(rows.filter((_,i)=>m&(1<<i)).map(r=>r.id))).sort();
  assert.deepEqual(result.minimalConflictSets.map(x=>JSON.stringify(x)).sort(),expected);
 }
});
