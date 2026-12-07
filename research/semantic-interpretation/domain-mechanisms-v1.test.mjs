import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDomainMechanisms} from './domain-mechanisms-v1.mjs';
const actor=(id,tenGod,element)=>({id,tenGod,element});
const food=actor('visible:year','식신','fire'),wealth=actor('visible:month','정재','earth'),killing=actor('hidden:day:경','편관','metal');
const route=(ruleId,witnessId,roles,structuralState='unresolved')=>({ruleId,witnessId,roles,structuralState,conditions:['effective-action'],source:'source'});
const p={pattern:{candidateIds:['p']},specialInterpretation:null};
const c={candidateId:'p',support:[route('food-wealth','w1',{target:food,helper:wealth})],damage:[route('wealth-killing','w2',{target:wealth,obstacle:killing},'opposed')],rescue:[{threat:{ruleId:'food-owl',witnessId:'w3'},alternatives:[route('food-wealth-rescue','w4',{helper:wealth,target:food})]}]};
test('exact witness roles, structural states and rescue binding survive projection',()=>{
 const before=JSON.stringify(c),r=projectDomainMechanisms(p,[c,{...c,candidateId:'other'}],[food,wealth,killing]);
 assert.equal(r.length,3);assert.equal(r[0].mechanism,'output-generates-wealth');
 assert.equal(r[1].structuralState,'opposed');assert.deepEqual(r[2].threat,{ruleId:'food-owl',witnessId:'w3'});
 assert.ok(r.every(x=>x.candidateId==='p'&&x.effective===null));
 assert.deepEqual(r[0].participants.map(a=>a.actorId),[food.id,wealth.id]);
 assert.equal(JSON.stringify(c),before);
});
test('special or unresolved family cannot borrow ordinary mechanism judgments',()=>{
 assert.deepEqual(projectDomainMechanisms({...p,specialInterpretation:{}},[c],[]),[]);
 assert.deepEqual(projectDomainMechanisms({pattern:null},[c],[]),[]);
});
test('unmapped rule is not invented and known witnesses retain distinct identities',()=>{
 const r=projectDomainMechanisms(p,[{...c,support:[...c.support,route('food-wealth','w5',{target:food,helper:wealth}),route('unknown','w6',{})]}],[]);
 assert.equal(r.length,4);assert.equal(r[1].witnessId,'w5');
 assert.ok(r[0].participants.every(a=>!a.observedActor));
});
