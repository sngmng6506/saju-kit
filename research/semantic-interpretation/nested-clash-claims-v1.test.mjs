import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

// Use existing authored, occurrence-bound source claims. The middle
// interruption mechanism is an explicit hypothesis, not a source label.
const rows=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./audit-directed-clash-claims.mjs',import.meta.url))],{encoding:'utf8'}));
const states=[[],['for'],['against'],['for','against']];
const literal=(propositionId,sign='for')=>({propositionId,sign});
const refs=(id,field)=>[{owner:'nested-clash-research-v1',id,field}];
function packet(row,relief,interruption,scope){
 const [h,d]=row.claims;
 assert.equal(h.kind,'conditional-relief');assert.equal(d.kind,'reactivation');
 assert.equal(h.binding,'exact-occurrence');assert.equal(d.binding,'exact-occurrence');assert.equal(h.edge.to,d.edge.to);
 const ids=['relief-claim','reactivation-claim','relief-available','interruption','route-relief','route-reactivation'];
 const propositions=ids.map((id,i)=>({id,kind:id,level:i<4?'observation':'structural-hypothesis',subject:JSON.stringify([row.id,h.edge.from,d.edge.from,h.edge.to])}));
 const evidence=[];
 for(const [id,signs,field] of [['relief-claim',['for'],'authored-source-binding'],['reactivation-claim',['for'],'authored-source-binding'],['relief-available',relief,'hypothetical-gate'],['interruption',interruption,'hypothetical-mediated-gate']]){
  for(const sign of signs)evidence.push({id:id+':'+sign,...literal(id,sign),refs:refs(row.id,field),applicability:'complete-only'});
 }
 const rule=(id,premises,conclusion)=>({id,policyId:'nested-clash-research-v1',premises,conclusion,refs:refs(row.id,'conditional-research-rule'),applicability:'complete-only'});
 const base=[literal('relief-claim'),literal('reactivation-claim'),literal('relief-available')];
 const rules=[rule('preserved-relief',[...base,literal('interruption','against')],literal('route-relief')),
  rule('blocked-relief',[...base,literal('interruption')],literal('route-relief','against')),
  rule('route-reactivation',[...base,literal('interruption')],literal('route-reactivation'))];
 return {scope,propositions,evidence,rules};
}
const state=(p,n)=>p?n?'conflicting':'supported':n?'opposed':'unresolved';
for(const id of ['lu-zongyu','qi']){
 const row=rows.find(r=>r.id===id);assert.ok(row);
 for(const scope of ['complete','partial'])for(const relief of states)for(const interruption of states){
  test(`${id} ${scope} H=${relief.join('+')||'unknown'} D=${interruption.join('+')||'unknown'}`,()=>{
   const input=packet(row,relief,interruption,scope),out=evaluateArguments(input);
   assert.equal(out.status,scope==='complete'?'diagnostic':'partial');
   assert.equal(out.effective,null);assert.equal(out.selectionAuthority,false);
   const get=id=>out.judgments.find(j=>j.id===id);
   const h=scope==='complete'&&relief.includes('for'),d=interruption.includes('for'),n=interruption.includes('against');
   assert.equal(get('route-relief').state,state(h&&n,h&&d));
   assert.equal(get('route-reactivation').state,h&&d?'supported':'unresolved');
   assert.ok(out.judgments.every(j=>j.effective===null));
   // A source claim or missing gate cannot be treated as actual effect.
   assert.ok(!out.judgments.some(j=>j.level==='effect-hypothesis'));
   const reversed=evaluateArguments({...input,rules:[...input.rules].reverse(),evidence:[...input.evidence].reverse()});
   assert.deepEqual(reversed.judgments.map(j=>[j.id,j.state]),out.judgments.map(j=>[j.id,j.state]));
  });
 }
}
