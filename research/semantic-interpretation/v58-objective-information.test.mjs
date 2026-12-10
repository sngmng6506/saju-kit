import test from 'node:test';
import assert from 'node:assert/strict';
import {compareJointObjectives} from '../../src/features/pattern/formation-joint-compatibility.js';
import {evaluateObjectiveInformation} from './v62-objective-information-audit.mjs';
const f={candidateId:'c',variables:['s','t','u'],supports:['s','t','u'],threats:[]};
const o=(id,routeId,effective=true)=>({id,clauses:[[[{routeId,effective}]]],reference:null});
test('equivalence, containment and distinct context contribution',()=>{
 const q=evaluateObjectiveInformation(compareJointObjectives(f,[o('a','s'),o('b','s'),o('c','t')]));
 assert.equal(q.baseline,'7');assert.equal(q.joint,'2');assert.equal(q.pairs[0].relation,'equivalent-on-formation-set');assert.equal(q.pairs[1].relation,'overlap-with-unique-exclusions');
 assert.equal(q.methods[0].solo.state,'partial-exclusion');assert.equal(q.methods[0].leaveOneOut.state,'no-additional-exclusion');assert.equal(q.methods[0].contextSensitive,true);assert.equal(q.methods[2].leaveOneOut.state,'partial-exclusion');assert.deepEqual(q.maximalCompatible,[{ids:['a','b','c'],count:'2'}]);
 const z=evaluateObjectiveInformation(compareJointObjectives(f,[o('a','s'),{id:'b',clauses:[[[{routeId:'s',effective:true}],[{routeId:'t',effective:true}]]],reference:null}]));
 assert.equal(z.pairs[0].relation,'left-contained-in-right');
});
test('joint-only obstruction and maximal compatible alternatives are not empty-context redundancy',()=>{
 const q=evaluateObjectiveInformation(compareJointObjectives(f,[o('a','s'),o('b','s',false),o('c','t')]));
 assert.equal(q.joint,'0');assert.equal(q.pairs[0].relation,'disjoint-nonempty');assert.deepEqual(q.minimalConflicts,[['a','b']]);assert.deepEqual(q.maximalCompatible.map(x=>x.ids),[['a','c'],['b','c']]);
 assert.equal(q.methods[0].decisiveOnlyInContext,true);assert.equal(q.methods[2].leaveOneOut.state,'empty-context');
 const empty=evaluateObjectiveInformation(compareJointObjectives({...f,supports:[],variables:[]},[{id:'empty',clauses:[[]]}]));assert.equal(empty.methods[0].solo.state,'empty-context');assert.equal(empty.methods[0].redundantWithinAllNonemptyContexts,false);assert.equal(empty.maximalCompatible,null);
 const incomplete=evaluateObjectiveInformation(compareJointObjectives(f,[o('a','s'),o('b','t')],new Map(),[],1));assert.equal(incomplete.exact,false);assert.equal(incomplete.methods[0].solo.state,'unknown');assert.equal(incomplete.maximalCompatible,null);
});
