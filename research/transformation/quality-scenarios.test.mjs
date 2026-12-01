import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewQualityScenarios as review} from './quality-scenarios.mjs';
const key=(...xs)=>JSON.stringify(xs);
const ORIGINAL='ditiansui-chanwei-original-note-literal-v2',REN='ren-jiahua-restricted-motifs-v1',CASE='ren-jiahua-ding-ren-case-v1';
const chart=({partial=false,wood=false,month}={})=>{
 const stems=wood?['임','갑','정','경']:['계','병','무','경'],branches=wood?['자',month??'인','묘','진']:['해',month??'오','자','진'];
 return {pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&i===3?null:{stem:stems[i],branch:branches[i],text:stems[i]+branches[i]}]))};
};
const fixture=opts=>{const r=reviewIntegratedTransformation({saju:chart(opts)});assert.equal(r.status,opts?.partial?'partial':'diagnostic',JSON.stringify(r.issues));return {competition:r.competition,stages:r.stages,sourceId:'test',premises:[]};};
const row=r=>r.reviews.find(c=>c.candidateId==='year:day');
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const adoption=(f,source,rule,state='supported')=>add(f,key('year:day',source,rule,'adopt-quality-argument'),state);
const predicate=(f,source,p,state='supported')=>add(f,key('year:day',source,'predicate',p),state);
const genuine=f=>adoption(f,ORIGINAL,'four-pairs-season-solitary-dragon-reading-v1');
const fake=f=>{adoption(f,REN,'deficient-target-day-no-qi');predicate(f,REN,'target-deficient');predicate(f,REN,'day-without-qi');};
const non=f=>{adoption(f,CASE,'ding-day-spring-ren-rootless');predicate(f,CASE,'ren-without-root');predicate(f,CASE,'wood-effectively-supports-ding');};
test('no baseline quality verdict or positive argument',()=>{const r=review(fixture()),c=row(r);assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(c.supportedAxes,[]);assert.equal(c.quality.classification,null);});
test('literal quality argument needs its own adoption, not formation adoption',()=>{const f=fixture();genuine(f);const r=review(f),c=row(r);assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(c.supportedAxes,['genuine']);assert.equal(c.quality.genuine,'unresolved');assert.equal(c.actualTransformation,null);});
test('literal mismatch does not imply non-transformation',()=>{const f=fixture({month:'자'});genuine(f);const c=row(review(f));assert.equal(c.arguments.find(a=>a.axis==='genuine').argumentState,'opposed');assert.deepEqual(c.supportedAxes,[]);assert.ok(c.sourceReviews.every(s=>s.claims.every(q=>q.status==='unresolved')));});
test('jiahua motif requires its own positive premises and adoption',()=>{const f=fixture();predicate(f,REN,'target-deficient');predicate(f,REN,'day-without-qi');assert.deepEqual(row(review(f)).supportedAxes,[]);adoption(f,REN,'deficient-target-day-no-qi');assert.deepEqual(row(review(f)).supportedAxes,['partial']);});
test('same candidate and source share combined-context premise',()=>{const f=fixture();predicate(f,REN,'combined-transformed-context');predicate(f,REN,'day-peer-resource-effective-support');predicate(f,REN,'external-effective-target-injury');adoption(f,REN,'day-supported-after-combination');adoption(f,REN,'external-injury-after-combination');const c=row(review(f)),a=c.arguments.filter(a=>a.ruleId.endsWith('after-combination'));assert.equal(a.length,2);assert.equal(a[0].assumptions[0],a[1].assumptions[0]);assert.deepEqual(c.supportedAxes,['partial']);assert.equal(c.sourceReviews.find(x=>x.sourceId===REN).claims.find(x=>x.axis==='partial').support.length,2);});
test('supported genuine and jiahua arguments retain cross-reading tension',()=>{const f=fixture();genuine(f);fake(f);const c=row(review(f));assert.deepEqual(c.supportedAxes,['genuine','partial']);assert.equal(c.crossReadingTension,true);assert.equal(c.quality.classification,null);});
test('conflicting premise does not become clean support or axis opposition',()=>{const f=fixture();fake(f);f.premises.find(p=>p.id===key('year:day',REN,'predicate','target-deficient')).state='conflicting';const c=row(review(f));assert.equal(c.conflictingArgumentIds.length,1);assert.deepEqual(c.supportedAxes,[]);assert.equal(c.sourceReviews.find(x=>x.sourceId===REN).claims.find(x=>x.axis==='partial').status,'unresolved');});
test('Ding-Ren example supplies a separate case-specific nontransformation argument',()=>{const f=fixture({wood:true});non(f);const r=review(f),c=row(r);assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(c.supportedAxes,['non-transformation']);assert.equal(c.quality.nonTransformation,'unresolved');assert.equal(c.actualTransformation,null);});
test('case cannot be applied outside spring or Ding day context',()=>{const f=fixture({wood:true,month:'자'});non(f);assert.deepEqual(row(review(f)).supportedAxes,[]);const g=fixture();non(g);assert.equal(review(g).status,'invalid-evidence');});
test('partial scope blocks all conditional quality arguments',()=>{const f=fixture({partial:true});genuine(f);fake(f);const r=review(f),c=row(r);assert.equal(r.status,'partial',r.reason);assert.ok(c.arguments.every(a=>a.argumentState==='unresolved'));assert.deepEqual(c.supportedAxes,[]);});
for(const [name,mutate] of [
 ['actual verdict premise',f=>add(f,key('year:day','actual-formation'))],
 ['maintenance premise',f=>add(f,key(key('assume-transformation','year:day'),'target-sustained'))],
 ['duplicate adoption',f=>{genuine(f);genuine(f);}],
 ['foreign source',f=>{genuine(f);f.premises[0].sourceId='foreign';}],
 ['promoted premise',f=>{genuine(f);f.premises[0].verified=true;}],
 ['promoted formation',f=>row(f.stages.formationScenarios).actualTransformation=true],
 ['changed literal conjunction',f=>row(f.stages.formationScenarios).reading.conjunction='opposed'],
 ['missing candidate',f=>f.stages.formationScenarios.reviews.pop()]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
