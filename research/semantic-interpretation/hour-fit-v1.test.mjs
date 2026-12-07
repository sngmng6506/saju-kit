import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHourFit} from '../../src/features/hour-exploration/hour-fit-v1.js';
const questions=['q1','q2','q3'].map(id=>({id,featureId:id,theme:id}));
const questionnaire={questions};
const c=(id,states)=>({id,hourBranch:id,features:Object.fromEntries(states.map((value,i)=>['q'+(i+1),{value,basis:'fixture'}]))});
const comparison={candidates:[c('a',['support-roles','pressure-roles','mixed-roles']),c('b',['support-roles',null,null]),c('c',['pressure-roles','support-roles','support-roles'])]};
const answers=[{questionId:'q1',answerId:'ease'},{questionId:'q2',answerId:'difficulty'},{questionId:'q3',answerId:'both'}];
test('unknown labels cannot create a uniquely superior candidate through normalization',()=>{
 const r=projectHourFit(comparison,questionnaire,answers);
 assert.equal(r.candidates[0].agreement,1);assert.equal(r.candidates[1].agreement,1);
 assert.equal(r.candidates[1].coverage,1/3);
 assert.deepEqual(r.candidates[1].agreementBounds,{lower:1/3,upper:1});
 assert.deepEqual(r.undominatedCandidateIds,['a','b']);
 assert.equal(r.selectedCandidateId,null);
 assert.equal(r.birthTimeVerified,false);
});
test('skipped and unknown responses contribute no evidence',()=>{
 const r=projectHourFit(comparison,questionnaire,[{questionId:'q1',answerId:'unknown'}]);
 assert.equal(r.status,'insufficient-responses');
 assert.equal(r.answeredCount,0);
 assert.ok(r.candidates.every(c=>c.agreement===null&&c.agreementBounds===null));
});
test('invalid or duplicate responses are rejected',()=>{
 for(const a of [[{questionId:'bad',answerId:'ease'}],[{questionId:'q1',answerId:'bad'}],[answers[0],answers[0]]])assert.throws(()=>projectHourFit(comparison,questionnaire,a));
});
test('strict dominance excludes only strictly worse upper bound',()=>{
 const r=projectHourFit(comparison,questionnaire,answers);
 assert.equal(r.candidates[2].agreementBounds.upper,0);
 assert.ok(!r.undominatedCandidateIds.includes('c'));
});
