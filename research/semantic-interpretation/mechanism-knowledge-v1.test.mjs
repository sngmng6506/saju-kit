import test from 'node:test';
import assert from 'node:assert/strict';
import {projectMechanismKnowledge} from '../../src/features/interpretation/mechanism-knowledge-v1.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
const packet={formation:{ordinaryApplicability:'assumed'},pattern:{family:'food',candidateIds:['a'],reading:'mixed'},specialInterpretation:null};
const route=(ruleId,witnessId,state='unresolved')=>({ruleId,witnessId,structuralState:state,roles:{target:{id:'x',tenGod:'식신'}},conditions:['effective'],source:'source'});
const c={candidateId:'a',family:'food',support:[route('food-wealth','s')],damage:[route('food-owl','d','opposed')],rescue:[{threat:{ruleId:'food-owl',witnessId:'d'},alternatives:[route('food-wealth-rescue','r')]}],regulation:[],exceptions:[]};
test('exact witnesses, opposed state, and rescue threat remain separate',()=>{
 const p=projectMechanismKnowledge(packet,[c,{...c,candidateId:'b'}],[],[],'interpreted');
 assert.equal(p.witnesses.length,3);
 assert.equal(p.witnesses[0].knowledge.label,'식신생재');
 assert.equal(p.witnesses[1].structuralState,'opposed');
 assert.deepEqual(p.witnesses[2].threat,{ruleId:'food-owl',witnessId:'d'});
 assert.ok(p.witnesses.every(w=>w.effective===null));
});
test('all base rule ids have structural descriptions',()=>{
 for(const family of ['officer','wealth','resource','food','killing','hurting-officer','blade','peer']){
  const p=projectMechanismKnowledge({...packet,pattern:{...packet.pattern,family}},[{...c,family,support:outcomeRules(family).map(r=>route(r.id,r.id)),damage:[],rescue:[]}],[],[],'interpreted');
  assert.deepEqual(p.unmappedRuleIds,[]);
 }
});
test('special, partial and unresolved scopes never promote ordinary witnesses',()=>{
 for(const [p,s] of [[{...packet,specialInterpretation:{}},'special-preferred'],[packet,'partial'],[{...packet,pattern:null},'family-unresolved']]){
  assert.deepEqual(projectMechanismKnowledge(p,[c],[],[],s).witnesses,[]);
 }
});
