import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewGenerationExcess as review} from './generation-excess-review.mjs';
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
