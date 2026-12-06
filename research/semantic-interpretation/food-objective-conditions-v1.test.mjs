import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {analyzePatternOutcomeV10} from '../../src/index.js';
import {projectFoodRoleTransitions} from './food-role-transition-v1.mjs';

// Hypothetical, plan-scoped premises, never claims about actual force.
// Required in one plan is not required in every feasible alternative.
const L=(propositionId,sign='for')=>({propositionId,sign});
const neg=x=>L(x.propositionId,x.sign==='for'?'against':'for');
const specs={
 transition:[L('replacement-feasible'),L('food-required-after-replacement','against'),L('burden'),L('mediation'),L('resource-retained'),L('residual-pressure-addressed'),L('wealth-compatible'),L('new-injury','against')],
 protection:[L('food-required-in-protection-plan'),L('restraint'),L('food-retained'),L('new-injury-in-protection-plan','against')],
 moderation:[L('food-excess'),L('excess-reduced'),L('necessary-food-retained'),L('necessary-killing-control-retained'),L('new-injury-in-moderation-plan','against')]
};
const joint=['same-plan','same-food-use','incompatible-use','joint-feasible'];
const inputs=[...new Set(['applicable',...Object.values(specs).flat().map(t=>t.propositionId),...joint])];
const outputs=[...Object.keys(specs),'competition','coexistence'];
const refs=id=>[{owner:'M1-K01-3-assumption',id,field:'plan-scoped-premise'}];
const rule=(id,target,premises,sign='for')=>({id,policyId:'food-objective-conditions-research-v1',premises,conclusion:L(target,sign),refs:refs(id),applicability:'complete-only'});
const rules=Object.entries(specs).flatMap(([id,terms])=>[
 rule(id+'-positive',id,[L('applicable'),...terms]),
 ...terms.map((t,i)=>rule(id+'-negative:'+i,id,[L('applicable'),neg(t)],'against'))]);
// Competition/coexistence below concerns transition vs protection in one
// proposed joint plan, not whether the alternative plans are each feasible.
const pair=[L('transition'),L('protection'),L('same-plan'),L('same-food-use')];
rules.push(rule('competition','competition',[...pair,L('incompatible-use')]),rule('compatible','competition',[...pair,L('incompatible-use','against')],'against'),rule('coexistence','coexistence',[...pair,L('incompatible-use','against'),L('joint-feasible')]),rule('incompatible','coexistence',[...pair,L('incompatible-use')],'against'),rule('joint-infeasible','coexistence',[...pair,L('joint-feasible','against')],'against'));
function run(a,scope='complete'){
 const r=evaluateArguments({scope,propositions:[...inputs.map(id=>({id,kind:'hypothetical-premise',subject:'same-bound-food-objectives',level:'observation'})),...outputs.map(id=>({id,kind:'conditional-objective',subject:'same-bound-food-objectives',level:'structural-hypothesis'})),{id:'actual-effect',kind:'effect',subject:'same-bound-food-objectives',level:'effect-hypothesis'}],evidence:Object.entries(a).flatMap(([id,signs])=>signs.map(sign=>({id:id+':'+sign,...L(id,sign),refs:refs(id),applicability:'complete-only'}))),rules});
 assert.equal(r.status,scope==='complete'?'diagnostic':'partial');assert.equal(r.selectionAuthority,false);assert.equal(r.effective,null);
 const j=Object.fromEntries(r.judgments.map(x=>[x.id,x.state]));assert.equal(j['actual-effect'],'unresolved');return j;
}
const yes=['for'],no=['against'],both=['for','against'];
const satisfy=terms=>Object.fromEntries(terms.map(t=>[t.propositionId,[t.sign]]));
const full={applicable:yes,...satisfy(Object.values(specs).flat())};
const state=(p,n)=>p?n?'conflicting':'supported':n?'opposed':'unresolved';
const states=[[],yes,no,both];
// Vary one and two premises against the other satisfied terms. This is
// pairwise coverage, not a full Cartesian product of all premises.
for(const [id,terms] of Object.entries(specs))test('signed objective gates '+id,()=>{
 const ts=[L('applicable'),...terms];let count=0;
 for(let i=0;i<ts.length;i++)for(let k=i+1;k<ts.length;k++)for(const a of states)for(const b of states){
  const facts={...satisfy(ts),[ts[i].propositionId]:a,[ts[k].propositionId]:b};
  const app=facts.applicable.includes('for');
  const p=app&&terms.every(t=>facts[t.propositionId].includes(t.sign));
  const n=app&&terms.some(t=>facts[t.propositionId].includes(neg(t).sign));
  assert.equal(run(facts)[id],state(p,n));assert.equal(run(facts,'partial')[id],'unresolved');count++;
 }
 assert.equal(count,ts.length*(ts.length-1)/2*16);
});
test('alternative plans are not inherently contradictory',()=>{
 const j=run(full);for(const id of Object.keys(specs))assert.equal(j[id],'supported');
 assert.equal(j.competition,'unresolved');assert.equal(j.coexistence,'unresolved');
 assert.equal(run({...full,'food-required-after-replacement':yes}).transition,'opposed');
 assert.equal(run({...full,'food-required-after-replacement':yes}).protection,'supported');
});
test('explicit same-plan conflict, compatibility and joint feasibility',()=>{
 const a={...full,'same-plan':yes,'same-food-use':yes};
 for(const conflict of states)for(const feasible of states){
  const j=run({...a,'incompatible-use':conflict,'joint-feasible':feasible});
  assert.equal(j.competition,state(conflict.includes('for'),conflict.includes('against')));
  assert.equal(j.coexistence,state(conflict.includes('against')&&feasible.includes('for'),conflict.includes('for')||feasible.includes('against')));
 }
 assert.equal(run({...full,'incompatible-use':yes}).competition,'unresolved');
 assert.equal(run({...a,'same-food-use':[],'incompatible-use':yes}).competition,'unresolved');
});
const charts=[['chang',['신묘','신묘','계유','기미'],[2,0]],['tuo',['임진','갑진','병술','무술'],[4,1]],['synthetic-wealth',['정묘','신묘','계유','기미'],[1,0]]];
for(const [name,ps,counts] of charts)test('native premise boundary '+name,()=>{
 for(const partial of [false,true]){
  const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))};
  const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),before=JSON.stringify(r),o=projectFoodRoleTransitions(r);
  assert.equal(o.rows.length,counts[Number(partial)]);
  for(const x of o.rows){
   // No mapping of native structural observations to hypothetical efficacy.
   assert.ok(x.requirements.every(p=>p.state==='unresolved'));assert.ok(x.competingObjectives.every(c=>c.requirements.every(p=>p.state==='unresolved')));
   assert.equal(x.mediationConfirmed,null);assert.equal(x.competitionConfirmed,null);
   const j=run({},partial?'partial':'complete');for(const id of outputs)assert.equal(j[id],'unresolved');
   if(name==='synthetic-wealth'){
    const rescue=x.competingObjectives[0].alternatives[0];assert.equal(rescue.helperId,'visible:year');
    assert.ok(x.wealthPressure.some(e=>e.from===rescue.helperId&&e.to===x.resourceId));
    // Same-resource pressure is an observed potential conflict, not actual
    // incompatible use. The necessary mediation function could survive.
    assert.equal(run(full).competition,'unresolved');
   }
  }
  assert.equal(JSON.stringify(r),before);
 }
});
