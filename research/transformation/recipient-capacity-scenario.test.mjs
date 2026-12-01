import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewRecipientCapacity as review} from './recipient-capacity-scenario.mjs';
const fixture=()=>({edge:{edgeId:'visible:year>visible:day',from:'visible:year',to:'visible:day',selectionAuthority:false,effective:null,actualReceptionState:'unresolved',recipientCapacityState:'unresolved',localContextState:'supported',completeHour:true},sourceId:'test',premises:[]});
const supply=(f,states)=>{f.premises=['recipient-context-compatible','adverse-excess-excluded'].map((k,i)=>({id:JSON.stringify([f.edge.edgeId,k]),state:states[i],sourceId:f.sourceId,ref:'fixture'}));return f;};
for(const [a,b,expected] of [['supported','supported','supported'],['supported','opposed','opposed'],['supported','unresolved','unresolved'],['conflicting','supported','conflicting'],['conflicting','unresolved','opposed']])test(a+' '+b,()=>{const r=review(supply(fixture(),[a,b]));assert.equal(r.capacityState,expected);assert.equal(r.receptionState,expected);assert.equal(r.actualCapacity,null);assert.equal(r.actualReception,null);});
test('no assumptions remain open',()=>assert.equal(review(fixture()).capacityState,'unresolved'));
test('partial remains open',()=>{const f=supply(fixture(),['supported','supported']);f.edge.completeHour=false;assert.equal(review(f).receptionState,'unresolved');});
test('source screen not recipient capacity',()=>{const f=supply(fixture(),['supported','supported']);f.edge.localContextState='opposed';const r=review(f);assert.equal(r.capacityState,'supported');assert.equal(r.receptionState,'opposed');});
test('actual effect rejected',()=>{const f=fixture();f.edge.effective=true;assert.equal(review(f).status,'invalid-evidence');});
test('foreign premise rejected',()=>{const f=supply(fixture(),['supported','supported']);f.premises[0].sourceId='foreign';assert.equal(review(f).status,'invalid-evidence');});
for(const [name,mutate] of [
 ['unbound edge identity',e=>e.edgeId='foreign'],
 ['empty source identity',e=>{e.from='';e.edgeId='>'+e.to;}],
 ['blank recipient identity',e=>{e.to=' ';e.edgeId=e.from+'> ';}],
 ['self edge',e=>{e.to=e.from;e.edgeId=e.from+'>'+e.to;}]
])test(name+' rejected',()=>{const f=fixture();mutate(f.edge);assert.equal(review(f).status,'invalid-evidence');});
