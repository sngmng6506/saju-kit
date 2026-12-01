import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewCandidateCompoundObligations as review} from './candidate-compound-obligations.mjs';
const chart=(partial=false)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&i===3?null:{stem:['갑','기','갑','경'][i],branch:['인','축','자','신'][i],text:['갑인','기축','갑자','경신'][i]}]))});
const fixture=(partial=false)=>{
 const r=reviewIntegratedTransformation({saju:chart(partial)});
 assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 return structuredClone({competition:r.competition,stages:r.stages});
};
test('competing candidates retain separate candidate-scoped obligations',()=>{
 const f=fixture(),r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.reviews.length,2);
 assert.ok(r.reviews.every(c=>c.competingIds.length===1&&c.competingIds[0]!==c.candidateId));
 assert.equal(new Set(r.reviews.flatMap(c=>c.obligations.map(o=>o.id))).size,12);
 assert.ok(r.reviews.every(c=>c.obligations.every(o=>o.refs.every(ref=>ref.candidateId===c.candidateId))));
});
test('native facts are partitioned by observation state, not formation votes',()=>{
 const f=fixture(),r=review(f);for(const c of r.reviews){
  const facts=f.stages.natalEvidence.reviews.find(q=>q.candidateId===c.candidateId).facts;
  const ids=['supportedIds','opposedIds','conflictingIds','unresolvedIds'].flatMap(k=>c.observations[k]);
  assert.deepEqual(ids.sort(),facts.map(x=>x.id).sort());
  assert.ok(c.sourceReview.observationBindings.every(x=>x.independentEvidence===false));
  assert.equal(c.formationStatus,'unresolved');
 }
});
test('exact action role coverage and counterfactual separation',()=>{
 const f=fixture(),before=structuredClone(f),r=review(f);
 assert.equal(r.status,'diagnostic',r.reason);
 for(const c of r.reviews){
  const n=f.stages.natalActions.reviews.find(q=>q.candidateId===c.candidateId);
  assert.deepEqual(c.actionRefs.map(a=>a.edgeId).sort(),n.bindings.map(a=>a.edgeId).sort());
  assert.ok(c.actionRefs.every(a=>a.roles.length&&a.actualEffect===null));
  assert.equal(c.counterfactual.evidenceForFormation,false);
  assert.equal(c.actualTransformation,null);
  assert.ok(c.routeRefs.every(a=>a.actualRelief===null));
 }
 assert.deepEqual(f,before);
});
test('partial observations never resolve candidate obligations',()=>{const r=review(fixture(true));assert.equal(r.status,'partial',r.reason);assert.ok(r.reviews.every(c=>c.coverageComplete===false&&c.obligations.every(o=>o.state==='unresolved')));});
for(const [name,mutate] of [
 ['missing stage',f=>delete f.stages.rootAccess],
 ['foreign candidate',f=>f.stages.natalEvidence.reviews[0].candidateId='foreign'],
 ['missing action binding',f=>f.stages.natalActions.reviews[0].bindings.pop()],
 ['promoted action',f=>f.stages.natalActions.reviews[0].bindings[0].actualEffect=true],
 ['counterfactual authority',f=>f.stages.hypotheticalRelations.reviews[0].evidenceForFormation=true],
 ['hypothetical assumption mismatch',f=>f.stages.hypotheticalResiduals.reviews[0].assumptionId='foreign'],
 ['natal observation authority',f=>f.stages.natalEvidence.reviews[0].facts[0].effective=true],
 ['source override',f=>f.stages.sources.reviews[0].priority='first'],
 ['joint sufficiency promotion',f=>f.stages.natalActions.unifiedActionBaseline.dependencies.jointSufficiencyState='supported']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
