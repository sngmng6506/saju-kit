import test from 'node:test';
import assert from 'node:assert/strict';
import {observeCompetition} from './competition.mjs';
import {evaluateObservedTransformation} from './competition-argument.mjs';

test('enumerates all physical occurrences and connected competition',()=>{
 const r=observeCompetition(['갑','갑','기','기']);
 assert.equal(r.candidates.length,4);
 assert.equal(r.conflicts.length,4);
 assert.equal(r.components.length,1);
 assert.equal(r.components[0].candidateIds.length,4);
 assert.ok(r.conflicts.every(e=>e.sharedSlots.length===1&&e.resolution===null));
});
test('disjoint candidates do not compete',()=>{
 const r=observeCompetition(['갑','기','병','신']);
 assert.equal(r.candidates.length,2);
 assert.equal(r.conflicts.length,0);
 assert.equal(r.components.length,2);
});
test('missing hour is distinct from a complete negative observation',()=>{
 const r=observeCompetition(['갑','기','병',null]);
 assert.equal(r.candidates.length,1);
 assert.equal(r.coverage.visibleStemPairsComplete,false);
 assert.deepEqual(r.coverage.unknownSlots,['hour']);
});
test('reject malformed slots',()=>{
 for(const s of [[],['갑','기','병',undefined],['갑',null,'병','정'],Array(4),['X','기','병','정']])
  assert.throws(()=>observeCompetition(s));
});
function input(stems){
 const propositions=[],evidence=[],coverage=[];
 for(const c of observeCompetition(stems).candidates){
  for(const [kind,deps] of [['candidate',[]],['formation',['candidate']],['maintenance',['formation']],['special-pattern',['formation','maintenance']]]){
   const id=c.id+'/'+kind;
   propositions.push({id,candidateId:c.id,kind,dependencies:deps.map(d=>c.id+'/'+d),support:[id],opposition:[]});
   evidence.push({id,candidateId:c.id,source:'synthetic',observation:id});
  }
  coverage.push({candidateId:c.id,threatIds:[],complete:true,basis:'synthetic'});
 }
 return {stems,policy:'test',propositions,evidence,coverage};
}
test('competition propagates abstention without erasing evidence',()=>{
 const a=input(['갑','기','기','정']),before=JSON.stringify(a);
 const r=evaluateObservedTransformation(a);
 for(const p of r.propositions.filter(p=>p.kind!=='candidate')){
  assert.equal(p.status,'unresolved');assert.equal(p.ungatedStatus,'supported');assert.equal(p.support.length,1);
 }
 assert.equal(r.decisionAuthority,false);assert.equal(JSON.stringify(a),before);
});
test('complete isolated candidates preserve independent arguments',()=>{
 const r=evaluateObservedTransformation(input(['갑','기','병','신']));
 assert.ok(r.propositions.every(p=>p.status==='supported'));
});
test('unknown hour blocks formation',()=>{
 const r=evaluateObservedTransformation(input(['갑','기','병',null]));
 assert.equal(r.propositions.find(p=>p.kind==='formation').status,'unresolved');
});
test('candidate omission rejected',()=>{
 const a=input(['갑','기','기','정']);a.propositions=a.propositions.filter(p=>p.candidateId!=='year:month');
 assert.throws(()=>evaluateObservedTransformation(a),/candidate coverage mismatch/);
});
test('competition does not erase opposition or contest',()=>{
 const a=input(['갑','기','기','정']);const p=a.propositions.find(p=>p.kind==='formation');
 p.opposition=[p.support[0]];
 const r=evaluateObservedTransformation(a);
 assert.equal(r.propositions.find(q=>q.id===p.id).status,'contested');
});
