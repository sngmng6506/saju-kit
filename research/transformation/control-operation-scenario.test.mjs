import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewControlOperation as review,controlOperationPremiseIds} from './control-operation-scenario.mjs';
const key=(...xs)=>JSON.stringify(xs);
const fixture=(completeHour=true)=>{
 const edge=(from,to,sourceElement,targetElement)=>({edgeId:from+'>'+to,from,to,sourceElement,targetElement,completeHour,selectionAuthority:false,effective:null,actualControlState:'unresolved',actualReliefState:'unresolved',targetResistanceState:'unresolved',targetWeaknessState:'unresolved',modelScreens:Object.fromEntries(['possibleState','invariantState','directContextState','residualContextState'].map(k=>[k,completeHour?'supported':'unresolved']))});
 return {controlContext:{status:completeHour?'diagnostic':'partial',completeHour,decisionAuthority:false,actualControl:null,actions:[edge('visible:year','visible:day','wood','earth'),edge('visible:month','visible:day','wood','earth')]},sourceId:'test',premises:[]};
};
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const operation=(f,i=0,state='supported')=>add(f,key(f.controlContext.actions[i].edgeId,'source-operation'),state);
const predicate=(f,p,state='supported')=>add(f,key('element','earth',p),state);
test('native model support does not establish operation',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.ok(r.actions.every(a=>a.operationState==='unresolved'&&a.directModelState==='unresolved'&&a.residualModelState==='unresolved'));});
test('operation scoped to exact edge',()=>{const f=fixture();operation(f);const r=review(f);assert.equal(r.actions[0].directModelState,'supported');assert.equal(r.actions[1].directModelState,'unresolved');assert.equal(r.actions[0].actualControl,null);});
test('shared target predicate is not shared operation',()=>{const f=fixture();predicate(f,'resistant');operation(f);const r=review(f);assert.equal(r.actions[0].adverseSourceConditionState,'supported');assert.equal(r.actions[1].adverseSourceConditionState,'unresolved');assert.equal(r.actions[1].sourceAdverseTextualCondition,true);assert.equal(r.actions[0].actualSourceInjury,null);assert.equal(r.actions[0].reverseOperationState,'unresolved');});
test('weak target condition is not necessary for native model support',()=>{const f=fixture();operation(f);const a=review(f).actions[0];assert.equal(a.directModelState,'supported');assert.equal(a.weakTargetConditionState,'unresolved');});
test('textual weakness cannot establish native model support',()=>{const f=fixture();operation(f);predicate(f,'weak');f.controlContext.actions[0].modelScreens.directContextState='unresolved';const a=review(f).actions[0];assert.equal(a.weakTargetConditionState,'supported');assert.equal(a.directModelState,'unresolved');assert.equal(a.actualTargetInjury,null);});
test('direct and residual model conditions remain distinct',()=>{const f=fixture();operation(f);f.controlContext.actions[0].modelScreens.residualContextState='opposed';const a=review(f).actions[0];assert.equal(a.directModelState,'supported');assert.equal(a.residualModelState,'opposed');assert.equal(a.actualRelief,null);});
test('resistance does not negate target weakness or reverse direction',()=>{const f=fixture();operation(f);predicate(f,'resistant');predicate(f,'weak');const a=review(f).actions[0];assert.equal(a.concurrentConditions,true);assert.equal(a.weakTargetConditionState,'supported');assert.equal(a.adverseSourceConditionState,'supported');assert.equal(a.actualReverseOperation,null);assert.equal(a.reverseOperationState,'unresolved');});
test('opposed operation is conditional not actual failure',()=>{const f=fixture();operation(f,0,'opposed');predicate(f,'weak');const a=review(f).actions[0];assert.equal(a.directModelState,'opposed');assert.equal(a.weakTargetConditionState,'opposed');assert.equal(a.actualControl,null);});
test('conflicting operation retained in independent conjunctions',()=>{const f=fixture();operation(f,0,'conflicting');predicate(f,'resistant');const a=review(f).actions[0];assert.equal(a.operationState,'conflicting');assert.equal(a.directModelState,'conflicting');assert.equal(a.adverseSourceConditionState,'conflicting');});
test('possible and invariant screens are not operation assumptions',()=>{const f=fixture();f.controlContext.actions[0].modelScreens.possibleState='supported';f.controlContext.actions[0].modelScreens.invariantState='supported';assert.equal(review(f).actions[0].operationState,'unresolved');});
test('partial never applies asserted premises',()=>{const f=fixture(false);operation(f);predicate(f,'resistant');predicate(f,'weak');const r=review(f);assert.equal(r.status,'partial',r.reason);assert.ok(r.actions.every(a=>a.operationState==='unresolved'&&a.directModelState==='unresolved'&&a.weakTargetConditionState==='unresolved'&&a.adverseSourceConditionState==='unresolved'&&!a.concurrentConditions));});
test('empty edge inventory remains diagnostic without effects',()=>{const f=fixture();f.controlContext.actions=[];const r=review(f);assert.equal(r.status,'diagnostic');assert.deepEqual(r.actions,[]);assert.equal(r.actualControl,null);});
test('operation IDs stable, distinct and exact',()=>{const f=fixture();assert.deepEqual(controlOperationPremiseIds(f.controlContext.actions),f.controlContext.actions.map(e=>key(e.edgeId,'source-operation')));});
test('input snapshot unchanged',()=>{const f=fixture();operation(f);predicate(f,'resistant');const before=structuredClone(f),r=review(f);assert.equal(r.status,'diagnostic');assert.deepEqual(f,before);assert.ok(Object.isFrozen(r.actions[0].operation));});
for(const [name,mutate] of [
 ['duplicate operation',f=>{operation(f);operation(f,0,'opposed');}],
 ['foreign edge',f=>add(f,key('visible:day>visible:year','source-operation'))],
 ['reverse operation assumption',f=>add(f,key(f.controlContext.actions[0].edgeId,'reverse-operation'))],
 ['unknown predicate',f=>predicate(f,'strong')],
 ['promoted premise',f=>{operation(f);f.premises[0].verified=true;}],
 ['promoted resistance',f=>f.controlContext.actions[0].targetResistanceState='supported'],
 ['promoted weakness',f=>f.controlContext.actions[0].targetWeaknessState='supported'],
 ['promoted actual relief',f=>f.controlContext.actions[0].actualReliefState='supported'],
 ['missing model screen',f=>delete f.controlContext.actions[0].modelScreens.directContextState],
 ['invalid model screen',f=>f.controlContext.actions[0].modelScreens.directContextState='invented'],
 ['duplicate edge',f=>f.controlContext.actions.push(f.controlContext.actions[0])],
 ['wrong edge identity',f=>f.controlContext.actions[0].edgeId='other'],
 ['wrong element direction',f=>f.controlContext.actions[0].targetElement='water'],
 ['foreign source',f=>{operation(f);f.premises[0].sourceId='other';}]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
test('partial model promotion rejected',()=>{const f=fixture(false);f.controlContext.actions[0].modelScreens.directContextState='supported';assert.equal(review(f).status,'invalid-evidence');});
