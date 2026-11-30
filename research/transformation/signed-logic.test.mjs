import test from 'node:test';
import assert from 'node:assert/strict';
import {signedAll,signedAny,signedStates} from './signed-logic.mjs';
const states=['supported','opposed','conflicting','unresolved'];
const and=[['supported','opposed','conflicting','unresolved'],['opposed','opposed','opposed','opposed'],['conflicting','opposed','conflicting','opposed'],['unresolved','opposed','opposed','unresolved']];
const or=[['supported','supported','supported','supported'],['supported','opposed','conflicting','unresolved'],['supported','conflicting','conflicting','supported'],['supported','unresolved','supported','unresolved']];
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 test('conjunction '+states[i]+' '+states[j],()=>assert.equal(signedAll([states[i],states[j]]),and[i][j]));
 test('complete disjunction '+states[i]+' '+states[j],()=>assert.equal(signedAny([states[i],states[j]],{complete:true}),or[i][j]));
 test('open disjunction '+states[i]+' '+states[j],()=>assert.equal(signedAny([states[i],states[j]]),['supported','conflicting'].some(s=>[states[i],states[j]].includes(s))?'supported':'unresolved'));
}
test('empty remains open',()=>{assert.equal(signedAll([]),'unresolved');assert.equal(signedAny([],{complete:true}),'unresolved');});
test('invalid state rejected',()=>assert.throws(()=>signedAll(['invalid']),TypeError));
test('invalid coverage rejected',()=>assert.throws(()=>signedAny(['supported'],{complete:1}),TypeError));
test('state inventory immutable',()=>assert.ok(Object.isFrozen(signedStates)));
