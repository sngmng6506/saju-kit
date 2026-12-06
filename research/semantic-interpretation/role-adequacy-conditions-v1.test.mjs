import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

// Hypothetical source-scoped conditions, not observations of effective force.
const states=[[],['for'],['against'],['for','against']];
const lit=(propositionId,sign='for')=>({propositionId,sign});
const refs=id=>[{owner:'M1-3-assumption',id,field:'conditional-scenario'}];
const state=(p,n)=>p?n?'conflicting':'supported':n?'opposed':'unresolved';
function evaluate(inputs,assignments,outputs,rules,scope='complete'){
 const propositions=[...inputs.map(id=>({id,kind:'hypothetical-premise',subject:'R02-conditional-model',level:'observation'})),...outputs.map(id=>({id,kind:'conditional-interpretation',subject:'R02-conditional-model',level:'structural-hypothesis'})),{id:'actual-effect',kind:'effect',subject:'R02-conditional-model',level:'effect-hypothesis'}];
 const evidence=inputs.flatMap((id,i)=>assignments[i].map(sign=>({id:id+':'+sign,...lit(id,sign),refs:refs(id),applicability:'complete-only'})));
 const packet={scope,propositions,evidence,rules};
 const out=evaluateArguments(packet);
 assert.equal(out.status,scope==='complete'?'diagnostic':'partial');
 assert.equal(out.selectionAuthority,false);assert.equal(out.effective,null);
 assert.ok(out.judgments.every(j=>j.effective===null));
 const j=Object.fromEntries(out.judgments.map(j=>[j.id,j.state]));
 assert.equal(j['actual-effect'],'unresolved');
 return j;
}
const rule=(id,target,premises,sign='for')=>({id,policyId:'role-adequacy-conditions-research-v1',premises,conclusion:lit(target,sign),refs:refs(id),applicability:'complete-only'});
const supplyInputs=['light-root','coverage','a-operates','a-sufficient','b-operates','b-sufficient'];
const supplyOutputs=['a-qualifies','b-qualifies','individual-route-qualifies','light-root-challenge'];
const supplyRules=[...['a','b'].flatMap(k=>[
 rule(k+'-positive',k+'-qualifies',[lit(k+'-operates'),lit(k+'-sufficient')]),
 rule(k+'-blocked',k+'-qualifies',[lit(k+'-operates','against')],'against'),
 rule(k+'-insufficient',k+'-qualifies',[lit(k+'-sufficient','against')],'against'),
 rule(k+'-alternative','individual-route-qualifies',[lit(k+'-qualifies')])]),
 rule('all-covered-individual-routes-negative','individual-route-qualifies',[lit('coverage'),lit('a-qualifies','against'),lit('b-qualifies','against')],'against'),
 rule('light-root-positive','light-root-challenge',[lit('light-root'),lit('individual-route-qualifies')]),
 rule('light-root-negative','light-root-challenge',[lit('light-root'),lit('individual-route-qualifies','against')],'against')];
function* assignments(n,prefix=[]){if(!n){yield prefix;return;}for(const s of states)yield* assignments(n-1,[...prefix,s]);}
const has=(a,i,sign='for')=>a[i].includes(sign);
for(const scope of ['complete','partial'])test('exhaustive two-path signed replenishment '+scope,()=>{
 let count=0;
 for(const a of assignments(supplyInputs.length)){
  const j=evaluate(supplyInputs,a,supplyOutputs,supplyRules,scope),c=scope==='complete';
  const p=i=>c&&has(a,i)&&has(a,i+1),n=i=>c&&(has(a,i,'against')||has(a,i+1,'against'));
  const pos=p(2)||p(4),neg=c&&has(a,1)&&n(2)&&n(4);
  assert.equal(j['a-qualifies'],state(p(2),n(2)));assert.equal(j['b-qualifies'],state(p(4),n(4)));
  assert.equal(j['individual-route-qualifies'],state(pos,neg));
  assert.equal(j['light-root-challenge'],state(c&&has(a,0)&&pos,c&&has(a,0)&&neg));count++;
 }assert.equal(count,4096);
});
// Opposed is evidence against the declared conjunction, not a proof of
// the opposite objective. Applicability is a positive gate, not a verdict.
const objectiveInputs=['applicable','restriction','excess-reduced','post-adequate','additional-harm','needed','pre-adequate','loss-attributed'];
const specs={moderation:[lit('restriction'),lit('excess-reduced'),lit('post-adequate'),lit('additional-harm','against')],
 'necessary-function-loss':[lit('restriction'),lit('needed'),lit('pre-adequate'),lit('post-adequate','against'),lit('loss-attributed')]};
const objectiveRules=Object.entries(specs).flatMap(([id,terms])=>[
 rule(id+'-positive',id,[lit('applicable'),...terms]),
 ...terms.map((t,i)=>rule(id+'-negative:'+i,id,[lit('applicable'),lit(t.propositionId,t.sign==='for'?'against':'for')],'against'))]);
const objectiveOutputs=Object.keys(specs);
// Exhaust each objective's relevant assumptions separately; irrelevant
// premises remain unknown. No synthetic case is a labeled classical chart.
for(const [id,indices,signs] of [['moderation',[0,1,2,3,4],['for','for','for','for','against']],['necessary-function-loss',[0,1,5,6,3,7],['for','for','for','for','against','for']]])for(const scope of ['complete','partial'])test(id+' exhaustive relevant gates '+scope,()=>{
 let count=0;
 for(const a of assignments(indices.length)){
  const full=objectiveInputs.map((_,i)=>a[indices.indexOf(i)]??[]),j=evaluate(objectiveInputs,full,objectiveOutputs,objectiveRules,scope),app=scope==='complete'&&has(a,0);
  const p=app&&a.slice(1).every((x,i)=>x.includes(signs[i+1])),n=app&&a.slice(1).some((x,i)=>x.includes(signs[i+1]==='for'?'against':'for'));
  assert.equal(j[id],state(p,n));count++;
 }assert.equal(count,4**indices.length);
});
test('same restriction, different retained function; uncertainty and conflict preserved',()=>{
 const run=post=>evaluate(objectiveInputs,[[ 'for'],['for'],['for'],post,['against'],['for'],['for'],['for']],objectiveOutputs,objectiveRules);
 for(const [post,m,loss] of [[['for'],'supported','opposed'],[['against'],'opposed','supported'],[[],'unresolved','unresolved'],[['for','against'],'conflicting','conflicting']]){
  const j=run(post);assert.equal(j.moderation,m);assert.equal(j['necessary-function-loss'],loss);
 }
});
test('no coverage, no negative existential; no sufficiency from an operating path',()=>{
 const run=a=>evaluate(supplyInputs,a,supplyOutputs,supplyRules);
 assert.equal(run([['for'],[],['against'],[],['against'],[]])['light-root-challenge'],'unresolved');
 assert.equal(run([['for'],['for'],['for'],[],['against'],[]])['light-root-challenge'],'unresolved');
 assert.equal(run([['for'],['for'],['against'],[],['for'],['for']])['light-root-challenge'],'supported');
 assert.equal(run([['for'],['for'],['against'],[],['against'],[]])['light-root-challenge'],'opposed');
});
