import test from 'node:test';
import assert from 'node:assert/strict';
import {describeTenGod,projectTenGodKnowledge} from '../../src/features/interpretation/ten-god-knowledge-v1.js';
const packet={formation:{ordinaryApplicability:'assumed'},pattern:{candidateIds:['a']},specialInterpretation:null};
const role=(id,stance,purpose,candidateId='a')=>({id,tenGod:'편인',stem:'임',element:'water',position:'month',layer:'visible',stance,evidence:[{candidateId,actorId:id,stance,purpose,reference:'ref'}]});
test('ten gods retain occurrence-specific conflicting purposes',()=>{
 const result=projectTenGodKnowledge(packet,[role('x','adverse','pattern-damage'),role('y','preferred','killing-resource-mediation'),role('z','conditional','regulation-candidate','b')],'interpreted');
 assert.equal(result.tenGods.length,10);
 const p=result.tenGods.find(g=>g.knowledge.tenGod==='편인');
 assert.deepEqual(p.stances,['adverse','preferred','conditional']);
 assert.equal(p.occurrences[0].evidence[0].meaning,'격국을 방해할 수 있는 작용');
 assert.equal(p.occurrences[1].evidence[0].meaning,'칠살을 인성으로 연결하는 역할 후보');
 assert.deepEqual(p.occurrences[2].evidence,[]);
 assert.equal(describeTenGod('constructor'),null);
});
test('special scope replaces ordinary stance without transferring ordinary evidence',()=>{
 const a=role('x','adverse','pattern-damage');
 const p={...packet,formation:{ordinaryApplicability:'alternative-only'},pattern:null,specialInterpretation:{roles:[{role:'resource',stance:'favorable',actorIds:['x']}]}};
 const result=projectTenGodKnowledge(p,[a],'special-preferred');
 const x=result.tenGods.find(g=>g.knowledge.tenGod==='편인').occurrences[0];
 assert.equal(x.stance,'support');assert.deepEqual(x.evidence,[]);assert.equal(x.specialRole.purpose,'preserve-selected-formation');
});
test('partial and provisional evidence is not promoted',()=>{
 for(const status of ['partial','unavailable','provisional']){
 const r=projectTenGodKnowledge(packet,[role('x','preferred','pattern-assistant')],status);
 assert.equal(r.scope,'restricted');assert.ok(r.tenGods.every(g=>g.observed===null&&!g.occurrences.length));
 }
});
