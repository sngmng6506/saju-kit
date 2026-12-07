import test from 'node:test';
import assert from 'node:assert/strict';
import {projectUsefulRoleKnowledge} from '../../src/features/interpretation/useful-role-knowledge-v1.js';
const packet={formation:{ordinaryApplicability:'assumed'},pattern:{candidateIds:['a']},specialInterpretation:null,useful:{status:'preferred',method:'balance',element:'water',reason:'ordinary-resource-first',candidateElements:['water']},assistant:null,favorableElements:['wood'],unfavorableElements:['metal'],mixedElements:['fire']};
const role={id:'visible:month',element:'water',tenGod:'정인',evidence:[]};
test('useful purpose and five element directions follow the packet',()=>{
 const p=projectUsefulRoleKnowledge(packet,[role],[],'interpreted','갑');
 assert.equal(p.useful.methodMeaning,'일간의 생조 또는 발산을 통한 균형 조절');
 assert.equal(p.elements.length,5);
 assert.deepEqual(p.elements.find(e=>e.element==='water').directions,['preferred-useful','useful-candidate']);
 assert.equal(p.elements.find(e=>e.element==='water').dayRelation,'인성');
 assert.deepEqual(p.elements.find(e=>e.element==='earth').directions,['unassigned']);
 assert.deepEqual(p.elements.find(e=>e.element==='fire').directions,['mixed']);
});
test('restricted scope retains no useful or element role verdicts',()=>{
 const p=projectUsefulRoleKnowledge(packet,[role],[],'partial','갑');
 assert.equal(p.useful,null);assert.deepEqual(p.elements,[]);
});
test('ordinary route evidence does not transfer to special formation',()=>{
 const special={...packet,pattern:null,formation:{ordinaryApplicability:'alternative-only'},specialInterpretation:{conditionalElements:['earth'],roles:[{element:'water',role:'resource',stance:'useful',actorIds:[role.id]}]}};
 const p=projectUsefulRoleKnowledge(special,[role],[{candidateId:'a'}],'special-preferred','갑');
 assert.deepEqual(p.patternAnchors,[]);
 assert.equal(p.elements.find(e=>e.element==='water').specialRole.role,'resource');
 assert.deepEqual(p.elements.find(e=>e.element==='earth').directions,['conditional']);
});
