import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewControlResistance as review,controlPremiseIds} from './control-resistance-scenario.mjs';
const key=(...xs)=>JSON.stringify(xs);
const pairs=[['wood','earth'],['fire','metal'],['earth','water'],['metal','wood'],['water','fire']];
const edge=(sourceElement,targetElement,completeHour=true,from='visible:year',to='visible:day')=>({edgeId:from+'>'+to,from,to,sourceElement,targetElement,completeHour,selectionAuthority:false,effective:null,actualControlState:'unresolved',actualReliefState:'unresolved'});
const fixture=(from='wood',to='earth',completeHour=true)=>({controlContext:{status:completeHour?'diagnostic':'partial',completeHour,decisionAuthority:false,actualControl:null,actions:[edge(from,to,completeHour)]},sourceId:'scenario',premises:[]});
const add=(f,e,p,state='supported')=>f.premises.push({id:key('element',e,p),sourceId:f.sourceId,state,ref:'fixture'});
for(const [from,to] of pairs)test(from+' controls '+to+' with distinct target predicates',()=>{
 const f=fixture(from,to);add(f,to,'resistant');const r=review(f);assert.equal(r.status,'diagnostic',r.reason);const a=r.actions[0];
 assert.equal(a.resistanceState,'supported');assert.equal(a.weaknessState,'unresolved');assert.equal(a.sourceAdverseCondition,true);assert.equal(a.targetInjuryCondition,false);
 assert.equal(a.clauses.find(c=>c.predicate==='resistant').conditionalConsequence,'source-adverse-condition');
 assert.equal(a.clauses.find(c=>c.predicate==='weak').conditionalConsequence,'target-injury-condition');
 assert.equal(a.actualSourceInjury,null);assert.equal(a.actualReverseOperation,null);assert.equal(a.actualControl,null);
});
test('ten unique canonical premise IDs',()=>{assert.equal(controlPremiseIds().length,10);assert.equal(new Set(controlPremiseIds()).size,10);});
test('baseline never assumes resistance or weakness',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic');assert.equal(r.actions[0].resistanceState,'unresolved');assert.equal(r.actions[0].weaknessState,'unresolved');});
test('weakness is not negation of resistance',()=>{const f=fixture();add(f,'earth','weak');const a=review(f).actions[0];assert.equal(a.weaknessState,'supported');assert.equal(a.resistanceState,'unresolved');assert.equal(a.targetInjuryCondition,true);assert.equal(a.actualTargetInjury,null);});
test('opposed resistance does not establish injury or clearance',()=>{const f=fixture();add(f,'earth','resistant','opposed');const a=review(f).actions[0];assert.equal(a.resistanceState,'opposed');assert.equal(a.weaknessState,'unresolved');assert.equal(a.actualControl,null);});
test('concurrent textual conditions remain distinct',()=>{const f=fixture();add(f,'earth','weak');add(f,'earth','resistant');const a=review(f).actions[0];assert.equal(a.concurrentConditions,true);assert.equal(a.resistanceState,'supported');assert.equal(a.weaknessState,'supported');assert.equal(a.actualReverseOperation,null);});
test('signed conflict remains visible',()=>{const f=fixture();add(f,'earth','resistant','conflicting');assert.equal(review(f).actions[0].resistanceState,'conflicting');});
test('partial scope never applies assumptions',()=>{const f=fixture('wood','earth',false);add(f,'earth','resistant');add(f,'earth','weak');const r=review(f);assert.equal(r.status,'partial',r.reason);assert.equal(r.actions[0].resistanceState,'unresolved');assert.equal(r.actions[0].targetInjuryCondition,false);});
test('shared target predicate has one assumption identity',()=>{const f=fixture();f.controlContext.actions.push(edge('wood','earth',true,'visible:month','visible:day'));add(f,'earth','resistant');const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.actions[0].clauses.find(c=>c.predicate==='resistant').assumption,r.actions[1].clauses.find(c=>c.predicate==='resistant').assumption);});
test('premises for source element cannot prove target predicate',()=>{const f=fixture();add(f,'wood','resistant');assert.equal(review(f).actions[0].resistanceState,'unresolved');});
test('empty context is not a control verdict',()=>{const f=fixture();f.controlContext.actions=[];const r=review(f);assert.equal(r.status,'diagnostic');assert.deepEqual(r.actions,[]);assert.equal(r.actualControl,null);});
for(const [name,mutate] of [
 ['wrong direction',f=>f.controlContext.actions[0].targetElement='water'],
 ['wrong edge identity',f=>f.controlContext.actions[0].edgeId='fake'],
 ['duplicate edge',f=>f.controlContext.actions.push(f.controlContext.actions[0])],
 ['mixed completeness',f=>f.controlContext.actions[0].completeHour=false],
 ['promoted effect',f=>f.controlContext.actions[0].actualControlState='supported'],
 ['foreign premise',f=>add(f,'earth','excessive')],
 ['duplicate premise',f=>{add(f,'earth','resistant');add(f,'earth','resistant','opposed');}],
 ['foreign source',f=>{add(f,'earth','weak');f.premises[0].sourceId='foreign';}],
 ['authority promotion',f=>{add(f,'earth','weak');f.premises[0].verified=true;}],
 ['inconsistent actor element',f=>f.controlContext.actions.push(edge('metal','wood',true,'visible:year','visible:month'))],
 ['sparse edges',f=>delete f.controlContext.actions[0]]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
