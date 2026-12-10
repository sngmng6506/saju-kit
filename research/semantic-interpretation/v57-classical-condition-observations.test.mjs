import test from 'node:test';
import assert from 'node:assert/strict';
import {observeClassicalCondition} from './v57-classical-condition-observations.mjs';
const p=(actorId,element,slot,rootIds=[])=>({actorId,element,slot,rootIds,basis:rootIds.length?'direct-root-observed':'no-covered-supply-observed',combinationContactIds:[]});
const row=(actorId,substantialRootIds=[],unclashedSubstantialRootIds=[])=>({actorId,substantialRootIds,unclashedSubstantialRootIds,clashExposedSubstantialRootIds:substantialRootIds.filter(id=>!unclashedSubstantialRootIds.includes(id))});
const scope={complete:true,profiles:[p('i','water','year'),p('k','fire','month'),p('f','water','hour',['rf'])],rootRows:[row('i',['ri'],[]),row('k'),row('f',['rf'],['rf'])],contacts:[]};
test('literal rooting is observed even when all substantial roots are exposed',()=>{
 const r=observeClassicalCondition('resource-rooted','hurting-resource',{helper:'i'},scope);
 assert.equal(r.truth,true);assert.equal(r.unclashedTruth,false);assert.deepEqual(r.clashExposedRootIds,['ri']);assert.equal(r.classicalConditionState,'unresolved');
 assert.equal(observeClassicalCondition('resource-rooted','hurting-resource',{helper:'hidden'},scope).truth,null);
 assert.equal(observeClassicalCondition('resource-rooted','hurting-resource',{helper:'k'},{...scope,complete:false}).truth,null);
 assert.equal(observeClassicalCondition('resource-rooted','resource-officer',{helper:'i'},scope),null);
});
test('month contact absence needs complete scope and exact month occurrence',()=>{
 const read=s=>observeClassicalCondition('month-disruption-absence','officer-wealth',{},s);
 assert.equal(read(scope).truth,true);assert.equal(read({...scope,complete:false}).truth,null);
 assert.equal(read({...scope,contacts:[{id:'x',type:'branch.clash',slots:['year','hour']}]}).truth,true);
 const c=read({...scope,complete:false,contacts:[{id:'x',type:'branch.clash',slots:['month','hour']}]});
 assert.equal(c.truth,false);assert.deepEqual(c.refs,['x']);assert.equal(c.actualEffect,null);
});
test('literal control contact does not establish actual killing control',()=>{
 const r=observeClassicalCondition('killing-uncontrolled','wealth-killing',{obstacle:'k'},scope);
 assert.equal(r.truth,false);assert.deepEqual(r.groundedControllerActorIds,['f']);assert.equal(r.classicalConditionState,'unresolved');
 const same=observeClassicalCondition('killing-uncontrolled','killing-wealth',{target:'k'},scope);
 assert.deepEqual(same.controllers,r.controllers);
 const only={...scope,profiles:[scope.profiles[1]],rootRows:[scope.rootRows[1]]};
 assert.equal(observeClassicalCondition('killing-uncontrolled','wealth-killing',{obstacle:'k'},only).truth,true);
 assert.equal(observeClassicalCondition('killing-uncontrolled','wealth-killing',{obstacle:'k'},{...only,complete:false}).truth,null);
 const combo=observeClassicalCondition('killing-uncontrolled','wealth-killing',{obstacle:'k'},{...only,contacts:[{id:'c',type:'stem.combine',slots:['month','year']}]});
 assert.equal(combo.truth,false);assert.deepEqual(combo.combinationContactIds,['c']);
});
