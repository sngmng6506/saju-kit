import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewHiddenEndpointWitness} from './v57-hidden-endpoint-conditions.mjs';
const p={actorId:'v',element:'wood',basis:'direct-root-observed',rootIds:['r'],rootedGenerationIds:[],combinationContactIds:[]};
const h={id:'physical',nativeActorId:'h',element:'fire',monthAnchorPosition:true,role:'principal',clashRefs:[],branchContactIds:[],exactProjectionActorIds:[]};
const w={ruleId:'r',witnessId:'w',kind:'support',state:'basis-unresolved',edges:[{edgeId:'e',kind:'generate',fromActorId:'v',toActorId:'h',protections:[]}]};
const scope={complete:true,profiles:[p],hidden:[h]};
test('rooted visible source to literal hidden target adds a conditional context, not access',()=>{
 const r=reviewHiddenEndpointWitness(w,null,scope);
 assert.equal(r.state,'rooted-visible-to-month-hidden-target');assert.equal(r.novelContext,true);assert.equal(r.edges[0].targetHiddenId,'physical');assert.equal(r.actualEffect,null);assert.equal(r.actualAccess,null);
 assert.equal(reviewHiddenEndpointWitness(w,{alternatives:[{state:'projected-route-grounded'}]},scope).novelContext,false);
 assert.equal(reviewHiddenEndpointWitness(w,null,{...scope,complete:false}).state,'scope-incomplete');
});
test('hidden source is never promoted by a rooted target',()=>{
 const r=reviewHiddenEndpointWitness({...w,edges:[{edgeId:'e',kind:'generate',fromActorId:'h',toActorId:'v',protections:[]}]},null,{...scope,profiles:[{...p,element:'earth'}]});
 assert.equal(r.state,'hidden-source-access-required');assert.equal(r.novelContext,false);
});
test('clash, residual, unsupported source and combination remain separate blockers',()=>{
 for(const z of [{...h,role:'residual'},{...h,clashRefs:['clash']},{...h,monthAnchorPosition:false}]){
 const r=reviewHiddenEndpointWitness(w,null,{...scope,hidden:[z]});assert.equal(r.state,'hidden-target-context-review');assert.equal(r.novelContext,false);}
 assert.equal(reviewHiddenEndpointWitness(w,null,{...scope,profiles:[{...p,basis:'seasonal-context-only'}]}).state,'visible-source-supply-unresolved');
 assert.equal(reviewHiddenEndpointWitness(w,null,{...scope,profiles:[{...p,combinationContactIds:['c']}]}).state,'hidden-target-context-review');
});
test('visible-only edges do not create a hidden target review even if a contextual role exists',()=>{
 const r=reviewHiddenEndpointWitness({...w,edges:[{edgeId:'e',kind:'generate',fromActorId:'v',toActorId:'u',protections:[]}]},null,{...scope,profiles:[p,{...p,actorId:'u',element:'fire'}]});
 assert.equal(r,null);
});
