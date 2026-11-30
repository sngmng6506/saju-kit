import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewHypotheticalRelationDelta} from './hypothetical-relation-delta.mjs';
import {elementRelation} from '../../src/core/elements.js';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';

const slots=['year','month','day','hour'];
const chart=(stems,missing=false)=>({pillars:Object.fromEntries(slots.map((slot,i)=>{
 const stem=stems[i],branch=BRANCHES[STEMS.indexOf(stem)%2];
 return [slot,missing&&slot==='hour'?null:{stem,branch,text:stem+branch}];
}))});
const fixtures=[['갑','기','earth'],['을','경','metal'],['병','신','water'],['정','임','wood'],['무','계','fire']];
for(const [a,b,target] of fixtures)for(const missing of [false,true]){
 test(a+b+' target '+target+' missingHour='+missing,()=>{
  const saju=chart([a,b,'병','임'],missing),before=structuredClone(saju);
  const result=reviewHypotheticalRelationDelta({saju});
  assert.equal(result.status,missing?'partial':'diagnostic');
  const row=result.reviews.find(r=>r.candidateId==='year:month');
  const base=result.base.reviews.find(r=>r.candidateId===row.candidateId);
  assert.equal(base.target.element,target);
  assert.equal(row.evidenceForFormation,false);
  assert.equal(row.actualTransformation,null);
  assert.equal(base.target.position,null);
  assert.equal(base.target.polarity,null);
  assert.equal(base.target.force,null);
  assert.deepEqual(saju,before);
  assert.ok(row.comparisons.length>0);
  for(const x of row.comparisons){
   assert.ok(!['visible:year','visible:month'].includes(x.externalId));
   assert.deepEqual(x.after.relation,elementRelation(x.externalElement,target));
   assert.equal(x.actualChange,null);
   assert.equal(x.before.length,2);
   for(const p of base.participants)assert.deepEqual(x.before.find(b=>b.participantId===p.occurrenceId).relation,elementRelation(x.externalElement,p.originalElement));
  }
  assert.equal(new Set(row.comparisons.map(x=>x.externalId)).size,row.comparisons.length);
  assert.deepEqual(reviewHypotheticalRelationDelta({saju}),result);
 });
}
test('competing pairs have distinct hypothetical identities and no inferred allocation',()=>{
 const result=reviewHypotheticalRelationDelta({saju:chart(['갑','기','갑','병'])});
 const a=result.base.reviews.find(r=>r.candidateId==='year:month');
 const b=result.base.reviews.find(r=>r.candidateId==='month:day');
 assert.notEqual(a.target.id,b.target.id);
 assert.notEqual(a.assumption.id,b.assumption.id);
 assert.ok(a.competingCandidateIds.includes(b.candidateId));
 assert.ok(b.competingCandidateIds.includes(a.candidateId));
 assert.equal(a.allocation,null);
 assert.equal(b.allocation,null);
});
