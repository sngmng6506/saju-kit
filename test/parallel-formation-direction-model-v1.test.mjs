import test from 'node:test';
import assert from 'node:assert/strict';
import {solveDirectionalCoexistence as solve} from '../src/features/service/parallel-formation-direction-model-v1.js';
const candidate=(id,support=[],opposition=[],mixed=[])=>({id,directions:{support,opposition,mixed}});
test('conflicts are conditional, and unconstrained candidates do not imply compatibility',()=>{
 const r=solve([candidate('a',['water']),candidate('b',[],['water']),candidate('c',['metal']),candidate('d',[],[],['fire'])]);
 assert.deepEqual(r.minimalConflictSets,[{candidateIds:['a','b'],conflictingElements:['water']}]);
 assert.equal(r.maximumCompatibleSize,2);
 assert.equal(r.maximalCompatibleSubsets.length,2);
 assert.deepEqual(r.unconstrainedCandidateIds,['d']);
 assert.equal(r.actualCompatibility,null);
 assert.equal(r.selectionAuthority,false);
});
test('maximal subsets agree with brute force for 256 deterministic fixtures',()=>{
 const elements=['wood','fire','earth','metal','water'];
 for(let seed=0;seed<256;seed++){
  const cs=Array.from({length:5},(_,i)=>{
   const s=[],o=[];
   elements.forEach((e,j)=>{const x=((seed*(i+3)+j*7+i*j)%13)%3;if(x===1)s.push(e);if(x===2)o.push(e);});
   return candidate('c'+i,s,o);
  });
  const active=cs.filter(c=>c.directions.support.length||c.directions.opposition.length);
  const brute=[];
  for(let mask=1;mask<(1<<active.length);mask++){
   const rows=active.filter((_,i)=>mask&(1<<i));
   if(!rows.some(a=>rows.some(b=>a.directions.support.some(e=>b.directions.opposition.includes(e)))))brute.push(rows.map(c=>c.id).sort());
  }
  const maximal=brute.filter(a=>!brute.some(b=>b.length>a.length&&a.every(id=>b.includes(id)))).map(x=>JSON.stringify(x)).sort();
  assert.deepEqual(solve(cs).maximalCompatibleSubsets.map(x=>JSON.stringify(x.candidateIds)).sort(),maximal);
 }
});
test('empty, mixed-only and malformed evidence are handled explicitly',()=>{
 assert.equal(solve([]).status,'no-directional-evidence');
 assert.deepEqual(solve([candidate('a',[],[],['earth'])]).unconstrainedCandidateIds,['a']);
 assert.throws(()=>solve([candidate('a',['wood'],['wood'])]));
 assert.throws(()=>solve([candidate('a'),candidate('a')]));
});
