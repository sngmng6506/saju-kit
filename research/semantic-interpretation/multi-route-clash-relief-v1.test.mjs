import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

// Lu Zongyu source-shaped chart from E6-7. The second half-pair is
// an observed contact only, not a source-authorized relief route.
const pillars=['병자','갑오','갑술','무진'];
const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,{stem:pillars[i][0],branch:pillars[i][1],text:pillars[i]}]))};
const formation=analyzeFormationEvidence({saju});
const clash=formation.clashes.find(c=>c.id==='branch.clash:year-month');
const routes=['branch.threeHarmonyCandidate:month-day','branch.threeHarmonyCandidate:year-hour'];
assert.ok(clash);
assert.equal(formation.effectsConfirmed,false);
for(const id of routes){
 const f=formation.formations.find(x=>x.id===id);
 assert.equal(f.classification,'cardinal-three-pair');
 assert.equal(f.positions.filter(p=>clash.positions.includes(p)).length,1);
 assert.equal(f.transformationConfirmed,null);
}
const ids=[...routes.map(r=>JSON.stringify([r,clash.id])),'coverage','prior-relief','aggregate-relief','reactivation-review','actual-clash-effect'];
const states=[[],['for'],['against'],['for','against']];
const lit=(propositionId,sign='for')=>({propositionId,sign});
const refs=(id,field)=>[{owner:'multi-route-clash-relief-research-v1',id,field}];
const state=(p,n)=>p?n?'conflicting':'supported':n?'opposed':'unresolved';
function packet(scope,assignments){
 const propositions=ids.map((id,i)=>({id,kind:i<2?'route-sufficient-relief':id,subject:clash.id,level:i<4?'observation':i===6?'effect-hypothesis':'structural-hypothesis'}));
 // Every sign here is a hypothetical premise, including coverage and
 // sufficient relief. A structural contact supplies none of these signs.
 const evidence=assignments.flatMap((signs,i)=>signs.map(sign=>({id:ids[i]+':'+sign,...lit(ids[i],sign),refs:refs(ids[i],'hypothetical-gate'),applicability:'complete-only'})));
 const rule=(id,premises,conclusion)=>({id,policyId:'multi-route-clash-relief-research-v1',premises,conclusion,refs:refs(id,'conditional-rule'),applicability:'complete-only'});
 const rules=[...ids.slice(0,2).map((id,i)=>rule('route:'+i,[lit(id)],lit('aggregate-relief'))),
  rule('covered-failure',[lit('coverage'),...ids.slice(0,2).map(id=>lit(id,'against'))],lit('aggregate-relief','against')),
  rule('reactivation-candidate',[lit('prior-relief'),lit('aggregate-relief','against')],lit('reactivation-review')),
  rule('remaining-relief',[lit('prior-relief'),lit('aggregate-relief')],lit('reactivation-review','against'))];
 return {scope,propositions,evidence,rules};
}
for(const scope of ['complete','partial'])for(const a of states)for(const b of states)for(const coverage of states)for(const prior of states){
 test(`${scope}: ${[a,b,coverage,prior].map(x=>x.join('+')||'?').join(' / ')}`,()=>{
  const input=packet(scope,[a,b,coverage,prior]),out=evaluateArguments(input);
  assert.equal(out.status,scope==='complete'?'diagnostic':'partial');
  const complete=scope==='complete';
  const p=complete&&(a.includes('for')||b.includes('for'));
  const n=complete&&coverage.includes('for')&&a.includes('against')&&b.includes('against');
  const h=complete&&prior.includes('for');
  const get=id=>out.judgments.find(j=>j.id===id);
  assert.equal(get('aggregate-relief').state,state(p,n));
  assert.equal(get('reactivation-review').state,state(h&&n,h&&p));
  assert.equal(get('actual-clash-effect').state,'unresolved');
  assert.equal(out.selectionAuthority,false);assert.equal(out.effective,null);
  assert.ok(out.judgments.every(j=>j.effective===null));
  const reversed=evaluateArguments({...input,evidence:[...input.evidence].reverse(),rules:[...input.rules].reverse()});
  assert.deepEqual(reversed.judgments.map(j=>[j.id,j.state]),out.judgments.map(j=>[j.id,j.state]));
 });
}
