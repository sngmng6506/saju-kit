import test from 'node:test';
import assert from 'node:assert/strict';
import {observeAssistantNecessity} from '../../src/features/pattern/outcome-assistant.js';
import {projectTripleSupportDependencies,reviewTripleSupportDependencies} from './assistant-triple-v1.mjs';
const ids=['visible:year','visible:month','visible:hour'],target='visible:day';
function fixture(){
 const witnesses=ids.map(id=>({id:'controller:'+id,roles:{target,controller:id},edges:[{from:id,to:target,kind:'control'}],effective:null}));
 const review={candidateId:'blade',status:'support-observed',anchorIds:[target],rules:[{id:'blade-controller',kind:'support',witnesses}]};
 const compound={candidateId:'blade',violations:[],threatCoverage:[],supportDamage:[],rescueCollateral:[],rescueInteractions:[]};
 return {review,compound};
}
test('canonical masks compose with the triple projection without changing input',()=>{
 const {review,compound}=fixture(),before=JSON.stringify({review,compound});
 const canonical=observeAssistantNecessity(review,compound,true);
 assert.deepEqual(canonical.pairDependencies,[]);
 const q=reviewTripleSupportDependencies(review,compound,true);
 assert.deepEqual(q,projectTripleSupportDependencies(review,canonical));
 assert.equal(q.status,'diagnostic');assert.equal(q.dependencies.length,1);
 assert.deepEqual(q.dependencies[0].occurrenceIds,ids);assert.equal(q.necessityConfirmed,null);
 assert.equal(JSON.stringify({review,compound}),before);
});
test('canonical partial masks never confirm triple dependence',()=>{
 const {review,compound}=fixture();review.rules[0].witnesses.pop();
 const q=reviewTripleSupportDependencies(review,compound,false);
 assert.equal(q.status,'partial');assert.deepEqual(q.dependencies,[]);
});
test('omitting the same group from every mask is invalid',()=>{
 const {review,compound}=fixture(),a=observeAssistantNecessity(review,compound,true);
 for(const c of a.candidates)c.mask.supportGroups=[];
 const q=projectTripleSupportDependencies(review,a);
 assert.equal(q.status,'invalid-evidence');assert.equal(q.reason,'incomplete-group-inventory');
});
test('canonical anchor alternatives remain explicitly outside scope',()=>{
 const {review,compound}=fixture();review.rules[0].witnesses[0].anchorBindings=[{anchorId:'hidden:month:을'}];
 const q=reviewTripleSupportDependencies(review,compound,true);
 assert.equal(q.status,'diagnostic');assert.deepEqual(q.dependencies,[]);assert.equal(q.skippedGroups[0].reason,'anchor-alternatives');
});
test('invalid compound and scope are rejected',()=>{
 const {review,compound}=fixture();
 assert.equal(reviewTripleSupportDependencies(review,{...compound,candidateId:'foreign'},true).status,'invalid-evidence');
 assert.equal(reviewTripleSupportDependencies(review,compound,null).status,'invalid-evidence');
});
