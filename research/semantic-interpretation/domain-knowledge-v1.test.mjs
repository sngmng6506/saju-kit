import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDomainKnowledge} from '../../src/features/interpretation/domain-knowledge-v1.js';
const result={status:'interpreted',packet:{formation:{ordinaryApplicability:'assumed'},pattern:{candidateIds:['a']},specialInterpretation:null}};
const role=(id,tenGod,stance)=>({id,tenGod,stance,element:'wood',position:'month',layer:'visible',stem:'갑',evidence:[{candidateId:'a',purpose:'pattern-support-or-rescue',reference:'r',stance}]});
const w=(ruleId,kind,structuralState)=>({candidateId:'a',ruleId,witnessId:ruleId,kind,structuralState,knowledge:{label:ruleId},conditions:['effective'],threat:null});
const m={witnesses:[w('food-wealth','support','unresolved'),w('wealth-peer','damage','opposed'),w('officer-hurting','damage','conflicting')],objectives:[]};
test('six domains preserve distinct topics and exact evidence',()=>{
 const a=projectDomainKnowledge(result,[role('x','식신','support'),role('y','정재','adverse')],m);
 assert.equal(Object.keys(a.domains).length,6);
 assert.equal(a.domains.wealth.status,'mixed-roles');
 assert.equal(a.domains.wealth.support[0].ruleId,'food-wealth');
 assert.equal(a.domains.wealth.opposed[0].ruleId,'wealth-peer');
 assert.deepEqual(a.domains.wealth.pressure,[]);
 assert.equal(a.domains.career.pressure[0].structuralState,'conflicting');
 assert.ok(a.domains.wealth.topics.every(t=>t.label&&t.interpretiveQuestion));
 assert.equal(a.domains.wealth.actualOutcome,null);
});
test('partial and unavailable domains remain restricted',()=>{
 for(const status of ['partial','unavailable']){
  const a=projectDomainKnowledge({...result,status},[role('x','식신','support')],m);
  assert.deepEqual(a.domains,{});assert.equal(a.scope,'restricted');
 }
});
test('special roles do not acquire ordinary route explanations',()=>{
 const a=projectDomainKnowledge({...result,status:'special-preferred',packet:{formation:{ordinaryApplicability:'alternative-only'},pattern:null,specialInterpretation:{roles:[{actorIds:['x'],role:'output',stance:'favorable'}]}}},[role('x','식신','adverse')],{witnesses:[],objectives:[]});
 assert.equal(a.domains.wealth.status,'support-roles');assert.deepEqual(a.domains.wealth.pressure,[]);
});
