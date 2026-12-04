import test from 'node:test';
import assert from 'node:assert/strict';
import {projectTripleSupportDependencies as run} from './assistant-triple-v1.mjs';
const ids=['visible:year','visible:month','visible:hour'],target='visible:day';
function fixture(helpers=ids.map(id=>[id])){
 const witnesses=helpers.map((hs,i)=>({id:'w'+i,roles:{target,helper:hs[0]},edges:[],participants:hs}));
 const review={candidateId:'c',rules:[{id:'r',kind:'support',witnesses}]};
 const group=id=>({id:JSON.stringify(['r',target]),ruleId:'r',target,lost:witnesses.filter(w=>w.participants.includes(id)).map(w=>({ruleId:'r',witnessId:w.id})),remaining:witnesses.filter(w=>!w.participants.includes(id)).map(w=>({ruleId:'r',witnessId:w.id}))});
 const assistant={candidateId:'c',status:'diagnostic',selectionAuthority:false,necessityConfirmed:null,candidates:ids.map(id=>({occurrenceId:id,anchorAlias:false,mask:{supportGroups:[group(id)]}}))};
 return {review,assistant};
}
test('three singleton alternatives require the triple mask',()=>{
 const {review,assistant}=fixture(),r=run(review,assistant);
 assert.equal(r.status,'diagnostic');assert.equal(r.dependencies.length,1);
 assert.deepEqual(r.dependencies[0].occurrenceIds,ids);
 assert.equal(r.dependencies[0].dependencyOrder,3);assert.equal(r.necessityConfirmed,null);
});
test('a pair already sufficient is not a minimal triple',()=>{
 const {review,assistant}=fixture([[ids[0],ids[1]],[ids[2]]]);
 assert.deepEqual(run(review,assistant).dependencies,[]);
});
test('unmasked alternative prevents triple dependency',()=>{
 const {review,assistant}=fixture([...ids.map(id=>[id]),['other']]);
 assert.deepEqual(run(review,assistant).dependencies,[]);
});
test('anchor alternatives are explicitly outside projection scope',()=>{
 const {review,assistant}=fixture();review.rules[0].witnesses[0].anchorBindings=[{anchorId:'x'}];
 const r=run(review,assistant);assert.deepEqual(r.dependencies,[]);assert.equal(r.skippedGroups[0].reason,'anchor-alternatives');
});
test('partial and anchor-alias inputs abstain',()=>{
 const {review,assistant}=fixture();assert.equal(run(review,{...assistant,status:'partial'}).status,'partial');
 assistant.candidates[0].anchorAlias=true;assert.equal(run(review,assistant).status,'out-of-scope');
});
test('corrupted singleton witness partition is rejected',()=>{
 const {review,assistant}=fixture();assistant.candidates[0].mask.supportGroups[0].lost=[];
 assert.equal(run(review,assistant).status,'invalid-evidence');
});
