import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewHiddenSourceCommand} from './v57-hidden-source-command.mjs';
const h={id:'h',nativeActorId:'hidden',stem:'갑',element:'wood',role:'residual',monthAnchorPosition:true,clashRefs:[],branchContactIds:[],exactProjectionActorIds:[]};
const v={actorId:'visible',element:'fire',basis:'direct-root-observed',rootIds:['r'],rootedGenerationIds:[],combinationContactIds:[]};
const w={ruleId:'r',witnessId:'w',kind:'support',state:'basis-unresolved',edges:[{edgeId:'e',kind:'generate',fromActorId:'hidden',toActorId:'visible',protections:[]}]};
const scope={complete:true,profiles:[v],hidden:[h]};
const variant=(sourceId,mode,match,available=true)=>({id:sourceId+':'+mode,sourceId,mode,command:available?{stem:'갑'}:null,members:[{hiddenId:'h',match}]});
const exact=[variant('a','literal-days','exact-command-stem'),variant('a','normalized-30','exact-command-stem')];
test('literal command can match a residual constituent without making it an effective actor',()=>{
 const r=reviewHiddenSourceCommand(w,null,scope,{variants:[...exact,variant('b','literal-days','command-unavailable',false)]});
 assert.equal(r.state,'source-mode-stable-conditional-context');assert.equal(r.novelContext,true);assert.equal(r.actualAccess,null);assert.equal(r.actualEffect,null);assert.equal(r.sources[0].role,'residual');assert.equal(r.bySource[1].state,'unavailable');
});
test('one computational mode or same element does not imply stable literal command',()=>{
 const r=reviewHiddenSourceCommand(w,null,scope,{variants:[exact[0],variant('a','normalized-30','same-command-element')]});
 assert.equal(r.state,'mode-dependent-or-incomplete-command-context');assert.equal(r.novelContext,false);
 assert.equal(reviewHiddenSourceCommand(w,null,scope,{variants:[variant('a','literal-days','same-command-element')]}).state,'no-exact-command-context');
});
test('actual access remains unresolved with clash, combination, incomplete scope or an existing grounded projection',()=>{
 assert.equal(reviewHiddenSourceCommand(w,null,{...scope,hidden:[{...h,clashRefs:['c']}]},{variants:exact}).state,'exact-command-with-other-blockers');
 assert.equal(reviewHiddenSourceCommand(w,null,{...scope,profiles:[{...v,combinationContactIds:['c']}]},{variants:exact}).novelContext,false);
 assert.equal(reviewHiddenSourceCommand(w,null,{...scope,complete:false},{variants:exact}).state,'scope-incomplete');
 assert.equal(reviewHiddenSourceCommand(w,{alternatives:[{state:'projected-route-grounded'}]},scope,{variants:exact}).novelContext,false);
});

test('one missing registered mode is not source-mode stable and source disagreement is retained',()=>{
 const single=reviewHiddenSourceCommand(w,null,scope,{variants:[exact[0]]});
 assert.equal(single.novelContext,false);assert.equal(single.bySource[0].state,'available-modes-exact-incomplete');
 const r=reviewHiddenSourceCommand(w,null,scope,{variants:[...exact,variant('b','literal-days','same-command-element'),variant('b','normalized-30','command-unavailable',false)]});
 assert.equal(r.novelContext,true);assert.deepEqual(r.sourceAgreement.exactSourceIds,['a']);assert.deepEqual(r.sourceAgreement.opposedSourceIds,['b']);assert.deepEqual(r.sourceAgreement.incompleteSourceIds,['b']);assert.equal(r.sourceAgreement.allListedSourcesExact,false);
});
