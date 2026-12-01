import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewGenerationExcess as review,reviewSharedGenerationExcess as shared} from './generation-excess-review.mjs';
const pairs=[['wood','fire'],['fire','earth'],['earth','metal'],['metal','water'],['water','wood']];
const fixture=(from='wood',to='fire',completeHour=true)=>({edge:{edgeId:'visible:year>visible:day',from:'visible:year',to:'visible:day',sourceElement:from,recipientElement:to,completeHour,selectionAuthority:false,effective:null,actualReceptionState:'unresolved',recipientCapacityState:'unresolved'},sourceId:'test',premises:[]});
const add=(f,role,state)=>f.premises.push({id:JSON.stringify([f.edge.edgeId,['generation-'+role+'-excess',f.edge.sourceElement,f.edge.recipientElement].join(':'),'excessive']),sourceId:f.sourceId,state,ref:'fixture'});
const find=(r,role)=>r.clauses.find(c=>c.role===role);
for(const [from,to] of pairs)test(from+' -> '+to+' separates source and target',()=>{
 const f=fixture(from,to);add(f,'source','supported');const r=review(f);
 assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.clauses.length,2);
 assert.equal(find(r,'source').subjectElement,from);assert.equal(find(r,'source').applicability,'supported');
 assert.equal(find(r,'source').conditionalConsequence,'target-adverse-condition');
 assert.equal(find(r,'target').subjectElement,to);assert.equal(find(r,'target').applicability,'unresolved');
 assert.equal(find(r,'target').conditionalConsequence,'source-depletion-condition');
 assert.equal(r.adverseExcessExcluded,'unresolved');assert.equal(r.actualAdverseEffect,null);assert.equal(r.actualReception,null);assert.equal(r.actualSourceDepletion,null);
});
test('target excess is not source excess',()=>{const f=fixture();add(f,'target','supported');const r=review(f);assert.equal(find(r,'target').applicability,'supported');assert.equal(find(r,'source').applicability,'unresolved');});
test('opposition is not clearance',()=>{const f=fixture();add(f,'source','opposed');add(f,'target','opposed');const r=review(f);assert.ok(r.clauses.every(c=>c.applicability==='opposed'));assert.equal(r.adverseExcessExcluded,'unresolved');});
test('conflict remains explicit',()=>{const f=fixture();add(f,'source','conflicting');assert.equal(find(review(f),'source').applicability,'conflicting');});
test('partial scope cannot apply conditional',()=>{const f=fixture('wood','fire',false);add(f,'source','supported');assert.ok(review(f).clauses.every(c=>c.applicability==='unresolved'));});
test('no premises remains open',()=>assert.ok(review(fixture()).clauses.every(c=>c.applicability==='unresolved')));
for(const [name,mutate] of [
 ['non-generation pair',f=>f.edge.recipientElement='water'],
 ['wrong identity',f=>f.edge.edgeId='other'],
 ['actual effect promoted',f=>f.edge.effective=true],
 ['duplicate assumption',f=>{add(f,'source','supported');add(f,'source','opposed');}],
 ['foreign source',f=>{add(f,'source','supported');f.premises[0].sourceId='other';}],
 ['foreign edge',f=>{add(f,'source','supported');f.premises[0].id=JSON.stringify(['other','generation-source-excess:wood:fire','excessive']);}],
 ['verified assumption',f=>{add(f,'source','supported');f.premises[0].verified=true;}]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});

const sharedFixture=(completeHour=true)=>{
 const a=fixture('wood','fire',completeHour).edge;
 const b={...a,to:'visible:month',edgeId:'visible:year>visible:month'};
 const c={...a,from:'visible:hour',to:'visible:year',edgeId:'visible:hour>visible:year',sourceElement:'water',recipientElement:'wood'};
 return {recipientContext:{status:completeHour?'diagnostic':'partial',completeHour,decisionAuthority:false,actualCapacity:null,actions:completeHour?[a,b,c]:[a,b]},sourceId:'test',premises:[]};
};
const elementPremise=(element,state='supported')=>({id:JSON.stringify(['element',element,'excessive']),sourceId:'test',state,ref:'fixture'});
test('shared source and target roles reuse the same premise identity',()=>{
 const f=sharedFixture();f.premises=[elementPremise('wood')];const r=shared(f);
 assert.equal(r.status,'diagnostic',r.reason);
 const p=find(r.actions[0],'source').assumption;
 assert.equal(p,find(r.actions[1],'source').assumption);
 assert.equal(p,find(r.actions[2],'target').assumption);
 assert.equal(find(r.actions[2],'source').applicability,'unresolved');
 assert.equal(r.providedPremiseIds.length,1);assert.equal(r.actualEffect,null);
});
test('shared conflicting signs preserved across roles',()=>{
 const f=sharedFixture();f.premises=[elementPremise('wood','conflicting')];const r=shared(f);
 assert.equal(r.status,'diagnostic',r.reason);
 assert.equal(find(r.actions[0],'source').applicability,'conflicting');
 assert.equal(find(r.actions[2],'target').applicability,'conflicting');
});
test('shared duplicate premises blocked',()=>{const f=sharedFixture();f.premises=[elementPremise('wood'),elementPremise('wood','opposed')];assert.equal(shared(f).status,'invalid-evidence');});
test('shared duplicate edges blocked',()=>{const f=sharedFixture();f.recipientContext.actions.push(f.recipientContext.actions[0]);assert.equal(shared(f).reason,'edge-inventory');});
test('shared mixed completeness blocked',()=>{const f=sharedFixture();f.recipientContext.actions[0].completeHour=false;assert.equal(shared(f).reason,'edge-inventory');});
test('shared partial conditions remain unapplied',()=>{const f=sharedFixture(false);f.premises=[elementPremise('wood')];const r=shared(f);assert.equal(r.status,'partial');assert.ok(r.actions.every(a=>a.clauses.every(c=>c.applicability==='unresolved')));});
test('shared context with no generation remains diagnostic',()=>{const f=sharedFixture();f.recipientContext.actions=[];assert.deepEqual(shared(f).actions,[]);assert.equal(shared(f).status,'diagnostic');});
test('isolated compatibility entry point cannot accept a shared binding injection',()=>{const f=fixture();f.sharedBinding={status:'bound',read:()=>elementPremise('wood')};assert.ok(review(f).clauses.every(c=>c.applicability==='unresolved'));});
