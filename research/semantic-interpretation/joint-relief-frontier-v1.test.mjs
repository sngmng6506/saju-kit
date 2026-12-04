import assert from 'node:assert/strict';
import {test} from 'node:test';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {positiveProofFrontier} from '../../src/features/pattern/outcome-positive-frontier.js';

// Synthetic sufficiency families, not classical source claims.
const models=[
 {id:'alternative',terms:[['a','b'],['c']],cuts:[['a','c'],['b','c']]},
 {id:'shared',terms:[['a','b'],['a','c']],cuts:[['a'],['b','c']]},
];
const ids=['a','b','c','coverage'];
const states=[[],['for'],['against'],['for','against']];
const lit=(propositionId,sign='for')=>({propositionId,sign});
const refs=id=>[{owner:'joint-relief-frontier-v1',id,field:'hypothetical'}];
const subsets=xs=>Array.from({length:2**xs.length},(_,mask)=>xs.filter((_,i)=>mask&(1<<i)));
const subset=(a,b)=>a.every(x=>b.includes(x));
const minimal=xs=>xs.filter(a=>!xs.some(b=>b.length<a.length&&subset(b,a)));
const state=(p,n)=>p?n?'conflicting':'supported':n?'opposed':'unresolved';
function packet(model,scope,assignments,positiveOnly=false){
 const propositions=[...ids.map(id=>({id,kind:id,subject:model.id,level:'observation'})),{id:'relief',kind:'relief',subject:model.id,level:'structural-hypothesis'}];
 if(!positiveOnly)propositions.push({id:'actual-effect',kind:'actual-effect',subject:model.id,level:'effect-hypothesis'});
 const evidence=assignments.flatMap((signs,i)=>signs.map(sign=>({id:ids[i]+':'+sign,...lit(ids[i],sign),refs:refs(ids[i]),applicability:'complete-only'})));
 const rule=(id,premises,sign)=>({id,policyId:'joint-relief-frontier-v1',premises,conclusion:lit('relief',sign),refs:refs(id),applicability:'complete-only'});
 const rules=model.terms.map((term,i)=>rule('support:'+i,term.map(id=>lit(id)),'for'));
 if(!positiveOnly)for(const [i,cut] of model.cuts.entries())rules.push(rule('opposition:'+i,[lit('coverage'),...cut.map(id=>lit(id,'against'))],'against'));
 return {scope,propositions,evidence,rules};
}
for(const model of models){
 test(model.id+' exact minimal terms and cuts',()=>{
  const out=positiveProofFrontier(packet(model,'complete',[],true));
  assert.equal(out.status,'diagnostic');
  const terms=out.frontiers.find(x=>x.id==='relief').terms;
  const all=subsets(ids.slice(0,3));
  const truth=xs=>model.terms.some(t=>subset(t,xs));
  assert.deepEqual(new Set(terms.map(JSON.stringify)),new Set(minimal(all.filter(truth)).map(JSON.stringify)));
  assert.deepEqual(new Set(model.cuts.map(JSON.stringify)),new Set(minimal(all.filter(c=>!truth(ids.slice(0,3).filter(x=>!c.includes(x))))).map(JSON.stringify)));
 });
 for(const scope of ['complete','partial'])for(const a of states)for(const b of states)for(const c of states)for(const k of states){
  test(model.id+' '+scope+' '+JSON.stringify([a,b,c,k]),()=>{
   const assignment=[a,b,c,k],input=packet(model,scope,assignment),out=evaluateArguments(input);
   assert.equal(out.status,scope==='complete'?'diagnostic':'partial');
   const has=(id,sign)=>assignment[ids.indexOf(id)].includes(sign);
   // Independent DNF semantics: negative means every sufficient term
   // contains an explicit contrary premise, never absence of support.
   const p=scope==='complete'&&model.terms.some(t=>t.every(id=>has(id,'for')));
   const n=scope==='complete'&&has('coverage','for')&&model.terms.every(t=>t.some(id=>has(id,'against')));
   assert.equal(out.judgments.find(j=>j.id==='relief').state,state(p,n));
   assert.equal(out.judgments.find(j=>j.id==='actual-effect').state,'unresolved');
   assert.equal(out.selectionAuthority,false);assert.equal(out.effective,null);
   const rev=evaluateArguments({...input,evidence:[...input.evidence].reverse(),rules:[...input.rules].reverse()});
   assert.deepEqual(rev.judgments.map(j=>j.state),out.judgments.map(j=>j.state));
  });
 }
}
