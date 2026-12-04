import test from 'node:test';
import assert from 'node:assert/strict';
import {observeAssistantNecessity} from '../../src/features/pattern/outcome-assistant.js';

function review(helpers,{differentRules=false,complete=true}={}){
 const target='visible:day';
 const rules=helpers.map((helper,i)=>({id:differentRules?'support:'+i:'support',kind:'support',witnesses:[{
  id:'w:'+i,roles:{target,helper},edges:[{from:helper,to:target,kind:'generate'}]
 }]}));
 const grouped=differentRules?rules:[{...rules[0],witnesses:rules.flatMap(r=>r.witnesses)}];
 const result=observeAssistantNecessity({candidateId:'c',status:'support-observed',anchorIds:[target],rules:grouped},
 {candidateId:'c',violations:[],threatCoverage:[],supportDamage:[],rescueCollateral:[],rescueInteractions:[]},complete);
 return result;
}
test('one helper is necessary only for its observed support group',()=>{
 const r=review(['a']);
 assert.equal(r.candidates[0].classification,'observed-route-dependent');
 assert.equal(r.candidates[0].observedRouteDependencyKeys.length,1);
 assert.equal(r.candidates[0].necessityConfirmed,null);
 assert.equal(r.selectionAuthority,false);
});
test('two alternative helpers have a joint-only observed dependency',()=>{
 const r=review(['a','b']);
 assert.ok(r.candidates.every(c=>c.observedRouteDependencyKeys.length===0));
 assert.equal(r.pairDependencies.length,1);
 assert.deepEqual(r.pairDependencies[0].occurrenceIds,['a','b']);
 assert.equal(r.pairDependencies[0].necessityConfirmed,null);
});
test('three alternatives expose the current pair-only coverage boundary',()=>{
 const r=review(['a','b','c']);
 assert.ok(r.candidates.every(c=>c.observedRouteDependencyKeys.length===0));
 assert.deepEqual(r.pairDependencies,[]);
 assert.equal(r.necessityConfirmed,null);
 // Empty pair dependencies do not mean no higher-order dependency.
 const rows=r.candidates[0].mask.supportGroups;
 assert.equal(rows[0].remaining.length,2);
});
test('different rule families are not silently treated as substitutes',()=>{
 const r=review(['a','b'],{differentRules:true});
 assert.ok(r.candidates.every(c=>c.observedRouteDependencyKeys.length===1));
 assert.deepEqual(r.pairDependencies,[]);
});
test('partial chart retains diagnostic masks but never confirms necessity',()=>{
 const r=review(['a'],{complete:false});
 assert.equal(r.status,'partial');
 assert.equal(r.necessityConfirmed,null);
 assert.equal(r.candidates[0].necessityConfirmed,null);
});
