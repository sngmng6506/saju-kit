import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

// Assumption-only compatibility model; not a classical source rule.
// Distinct objectives may be supported without evidence of joint efficacy.
const inputs=['preserve','replace','shared-contact','incompatible-requirements','joint-conditions'];
const outputs=['competition','coexistence'];
const lit=(propositionId,sign='for')=>({propositionId,sign});
const refs=id=>[{owner:'research-assumption',id,field:'state'}];
function review(assumptions,scope='complete'){
 const propositions=[...inputs.map(id=>({id,kind:'scenario-assumption',subject:'food-role-objectives',level:'observation'})),
 ...outputs.map(id=>({id,kind:'conditional-objective-relation',subject:'food-role-objectives',level:'structural-hypothesis'})),
 {id:'actual-joint-effect',kind:'joint-efficacy',subject:'food-role-objectives',level:'effect-hypothesis'}];
 const evidence=Object.entries(assumptions).flatMap(([id,state])=>(state==='conflicting'?['for','against']:state==='supported'?['for']:state==='opposed'?['against']:[]).map(sign=>({id:id+':'+sign,...lit(id,sign),refs:refs(id),applicability:'complete-only'})));
 const rule=(id,target,premises,sign='for')=>({id,policyId:'research-objective-compatibility-v1',conclusion:lit(target,sign),premises,refs:refs(id),applicability:'complete-only'});
 return evaluateArguments({scope,propositions,evidence,rules:[
 rule('competition','competition',[lit('preserve'),lit('replace'),lit('incompatible-requirements')]),
 rule('compatible-requirements','competition',[lit('preserve'),lit('replace'),lit('incompatible-requirements','against')],'against'),
 rule('coexistence','coexistence',[lit('preserve'),lit('replace'),lit('incompatible-requirements','against'),lit('joint-conditions')]),
 rule('incompatibility','coexistence',[lit('preserve'),lit('replace'),lit('incompatible-requirements')],'against')
 ]});
}
const both={preserve:'supported',replace:'supported'};
const cases=[
 ['both supported alone',both,'unresolved','unresolved'],
 ['shared contact alone',{...both,'shared-contact':'supported'},'unresolved','unresolved'],
 ['explicit incompatible requirements',{...both,'incompatible-requirements':'supported'},'supported','opposed'],
 ['compatibility without joint conditions',{...both,'incompatible-requirements':'opposed'},'opposed','unresolved'],
 ['conditional coexistence',{...both,'incompatible-requirements':'opposed','joint-conditions':'supported'},'opposed','supported'],
 ['contradictory evidence',{...both,'incompatible-requirements':'conflicting','joint-conditions':'supported'},'conflicting','conflicting'],
 ['missing replacement',{preserve:'supported','incompatible-requirements':'supported'},'unresolved','unresolved'],
 ['partial',{...both,'incompatible-requirements':'opposed','joint-conditions':'supported'},'unresolved','unresolved','partial']
];
for(const [name,assumptions,competition,coexistence,scope] of cases)test(name,()=>{
 const r=review(assumptions,scope),j=Object.fromEntries(r.judgments.map(x=>[x.id,x.state]));
 assert.equal(r.status,scope==='partial'?'partial':'diagnostic');
 assert.equal(j.competition,competition);assert.equal(j.coexistence,coexistence);
 assert.equal(j['actual-joint-effect'],'unresolved');
 assert.equal(r.selectionAuthority,false);assert.equal(r.effective,null);
});
