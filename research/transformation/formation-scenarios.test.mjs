import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewFormationScenarios as review} from './formation-scenarios.mjs';
const key=(...xs)=>JSON.stringify(xs);
const chart=({month='오',hour='진',partial=false,stem='경'}={})=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&i===3?null:{stem:['계','병','무',stem][i],branch:['해',month,'자',hour][i],text:['계해','병'+month,'무자',stem+hour][i]}]))});
const fixture=opts=>{
 const r=reviewIntegratedTransformation({saju:chart(opts)});
 assert.equal(r.status,opts?.partial?'partial':'diagnostic',JSON.stringify(r.issues));
 return {competition:r.competition,stages:r.stages,sourceId:'test',premises:[]};
};
const row=r=>r.reviews.find(c=>c.candidateId==='year:day');
const adoptId=key('year:day','four-pairs-season-solitary-dragon-reading-v1','adopt-restricted-reading-as-sufficient');
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const exceptionIds=['effective-fire-support','competition-resolution','source-exception-applicability'].map(k=>key('year:day','ren-heavenly-stems-wugui-visible-fire-v1',k));
test('literal match without adoption is not a formation argument',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);const c=row(r);assert.equal(c.reading.conjunction,'supported');assert.equal(c.reading.conditionalArgumentState,'unresolved');assert.equal(c.actualTransformation,null);});
test('explicit restricted adoption supports only a conditional argument',()=>{const f=fixture();add(f,adoptId);const r=review(f),c=row(r);assert.equal(r.status,'diagnostic',r.reason);assert.equal(c.reading.conditionalArgumentState,'supported');assert.equal(c.formationStatus,'unresolved');assert.equal(c.nonTransformationState,'unresolved');assert.equal(c.actualTransformation,null);});
test('literal mismatch opposes the particular argument, not transformation',()=>{const f=fixture({month:'자'});add(f,adoptId);const c=row(review(f));assert.equal(c.reading.conjunction,'opposed');assert.equal(c.reading.conditionalArgumentState,'opposed');assert.equal(c.nonTransformationState,'unresolved');});
test('opposed or conflicting adoption stays signed and source-scoped',()=>{for(const s of ['opposed','conflicting']){const f=fixture();add(f,adoptId,s);assert.equal(row(review(f)).reading.conditionalArgumentState,s);}});
test('visible fire motif without explicit premises is not applicable',()=>{const c=row(review(fixture()));assert.equal(c.exceptions[0].motifState,'supported');assert.equal(c.exceptions[0].conditionalApplicabilityState,'unresolved');});
test('exception gate needs all three premises and cannot imply formation',()=>{const f=fixture();for(const id of exceptionIds.slice(0,2))add(f,id);assert.equal(row(review(f)).exceptions[0].conditionalApplicabilityState,'unresolved');add(f,exceptionIds[2]);const c=row(review(f));assert.equal(c.exceptions[0].conditionalApplicabilityState,'supported');assert.equal(c.exceptions[0].formationState,'unresolved');assert.equal(c.exceptions[0].overridesOriginalRule,false);assert.equal(c.reading.conditionalArgumentState,'unresolved');});
test('matched exception does not erase a literal mismatch',()=>{const f=fixture({month:'자'});add(f,adoptId);exceptionIds.forEach(id=>add(f,id));const c=row(review(f));assert.equal(c.reading.conditionalArgumentState,'opposed');assert.equal(c.exceptions[0].conditionalApplicabilityState,'supported');assert.equal(c.formationStatus,'unresolved');});
test('conflicting exception premise remains conflicting',()=>{const f=fixture();exceptionIds.forEach((id,i)=>add(f,id,i===0?'conflicting':'supported'));assert.equal(row(review(f)).exceptions[0].conditionalApplicabilityState,'conflicting');});
test('partial scope never activates a conditional argument',()=>{const f=fixture({partial:true});add(f,adoptId);exceptionIds.forEach(id=>add(f,id));const r=review(f),c=row(r);assert.equal(r.status,'partial',r.reason);assert.equal(c.reading.conditionalArgumentState,'unresolved');assert.equal(c.exceptions[0].conditionalApplicabilityState,'unresolved');});
test('month clause match alone is not a formation rule',()=>{const c=row(review(fixture()));assert.ok(c.monthClauses.some(a=>a.monthMatchState==='supported'));assert.ok(c.monthClauses.every(a=>a.formationState==='unresolved'));});
for(const [name,mutate] of [
 ['foreign premise',f=>add(f,'other')],
 ['duplicate adoption',f=>{add(f,adoptId);add(f,adoptId,'opposed');}],
 ['formation assertion',f=>add(f,key('year:day','actual-formation'))],
 ['counterfactual premise',f=>add(f,key('assume-transformation','year:day'))],
 ['verified premise',f=>{add(f,adoptId);f.premises[0].verified=true;}],
 ['foreign source',f=>{add(f,adoptId);f.premises[0].sourceId='other';}],
 ['promoted ledger effect',f=>{f.stages.compoundObligations.actualTransformation=true;}],
 ['changed literal proof conclusion',f=>{f.stages.sources.base.base.reviews.find(x=>x.candidateId==='year:day').textualSufficiencyState='opposed';}],
 ['exception override',f=>{f.stages.sources.base.reviews.find(x=>x.candidateId==='year:day').exceptions[0].overridesOriginalRule=true;}]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
