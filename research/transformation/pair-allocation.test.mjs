import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPairAllocation as review,projectExistentialGroup as project} from './pair-allocation.mjs';
const group=stems=>review(stems).groups[0];
const p=(candidateId,formation)=>({candidateId,formation,scope:'unconditional-candidate-prediction'});
const g=group(['경','을','계','을']);
test('separated rival is observed without deleting the remote alternative',()=>{
 assert.equal(g.candidateIds.length,2);
 const a=g.candidates.find(c=>c.candidateId==='year:month');
 assert.equal(a.adjacent,true);assert.equal(a.allRivalsRemoteSeparated,true);
 assert.deepEqual(a.remoteSeparatedRivalIds,['year:hour']);assert.equal(g.maxPairs,1);
 assert.deepEqual(new Set(g.allocations.map(a=>a.join(','))),new Set(['','year:month','year:hour']));
});
test('bilateral adjacent competition is distinguishable from separated competition',()=>{
 const x=group(['병','병','신','병']);
 assert.equal(x.candidateIds.length,3);
 assert.ok(x.contests.some(c=>c.topology==='bilateral'&&c.bothAdjacent));
 assert.equal(x.maxPairs,1);assert.equal(x.selectedAllocation,null);
});
test('two-by-two alternatives include both maximal pairings and no pair',()=>{
 const x=group(['갑','갑','기','기']);
 assert.equal(x.allocations.length,7);assert.equal(x.maximalAllocations.length,2);assert.equal(x.maxPairs,2);
 assert.ok(x.allocations.some(a=>a.length===0));assert.equal(x.formation,null);
});
test('independent targets remain separate groups',()=>{
 assert.equal(review(['갑','기','병','신']).groups.length,2);
});
test('partial hour never establishes group formation',()=>{
 const r=review(['갑','기','병',null]);assert.equal(r.status,'partial');
 assert.equal(project(r.groups[0],[p('year:month','transformed')],{completeHour:false}).formation,null);
});
test('one unconditional positive supports existence but not universal or selected allocation',()=>{
 const x=project(g,[p('year:month','transformed')],{completeHour:true});
 assert.equal(x.formation,'transformed');assert.equal(x.selectedAllocation,null);assert.equal(x.quality,null);
 assert.deepEqual(x.unresolvedCandidateIds,['year:hour']);
});
test('incomplete rejection never establishes group nonformation',()=>{
 assert.equal(project(g,[p('year:month','not-transformed')],{completeHour:true}).formation,null);
});
test('all explicit negatives support group nonformation',()=>{
 assert.equal(project(g,g.candidateIds.map(id=>p(id,'not-transformed')),{completeHour:true}).formation,'not-transformed');
});
test('incompatible positives abstain under exclusivity hypothesis',()=>{
 const x=project(g,g.candidateIds.map(id=>p(id,'transformed')),{completeHour:true});
 assert.equal(x.formation,null);assert.equal(x.exclusiveHypothesisConflict,true);
});
test('conditional assertions and foreign or duplicate candidates are rejected',()=>{
 for(const ps of [[{...p('year:month','transformed'),scope:'conditional'}],[p('day:hour','transformed')],[p('year:month',null),p('year:month',null)]])assert.throws(()=>project(g,ps,{completeHour:true}));
});
