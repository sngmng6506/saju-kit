import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternOutcomeV10} from '../../src/index.js';
import {projectFoodRoleTransitions as project} from './food-role-transition-v1.mjs';
const cases=[
 ['chang',['신묘','신묘','계유','기미'],[2,0]],
 ['hu',['무술','임술','병자','무술'],[0,0]],
 ['shu',['정해','임자','신사','정유'],[0,0]],
 ['qian',['병오','계사','갑자','병인'],[0,0]],
 ['liu',['계유','신유','기묘','을해'],[0,0]],
 ['liang',['정미','계묘','계해','계축'],[0,0]],
 ['he',['병인','무술','임술','신축'],[0,0]],
 ['tuo',['임진','갑진','병술','무술'],[4,1]],
 ['synthetic-wealth',['정묘','신묘','계유','기미'],[1,0]]
];
const run=(ps,partial=false)=>analyzePatternOutcomeV10({saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))},birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
const mechanism=r=>r.efficacyReview.mechanismReview;
for(const [name,ps,expected] of cases)test('food transition objective '+name,()=>{
 for(const partial of [false,true]){
  const r=run(ps,partial),before=JSON.stringify(r),o=project(r),m=mechanism(r);
  assert.equal(o.rows.length,expected[Number(partial)]);assert.equal(new Set(o.rows.map(x=>x.id)).size,o.rows.length);
  assert.equal(o.status,partial?'partial':'diagnostic');assert.equal(o.selectionAuthority,false);assert.equal(o.selectedObjective,null);assert.equal(o.effective,null);
  assert.deepEqual(o.foodCandidates.map(x=>x.candidateId),r.reviews.filter(q=>q.family==='food').map(q=>q.candidateId));
  for(const x of o.foodCandidates){const q=r.reviews.find(q=>q.candidateId===x.candidateId),c=m.candidates.find(c=>c.candidateId===x.candidateId);for(const [field,id] of [['foodWealth','food-wealth'],['foodProtection','food-wealth-rescue']])assert.deepEqual(x[field],q.rules.find(t=>t.id===id).witnesses.map(w=>({ruleId:id,witnessId:w.id,status:c.routes.find(t=>t.ruleId===id&&t.witnessId===w.id).status})));}
  for(const x of o.rows){
   const q=r.reviews.find(q=>q.candidateId===x.candidateId),w=q.rules.find(t=>t.id==='food-owl').witnesses.find(w=>w.id===x.threat.witnessId);
   assert.equal(x.family,'food');assert.ok(q.anchorIds.includes(x.foodId));assert.deepEqual([x.foodId,x.resourceId],[w.roles.target,w.roles.obstacle]);
   assert.deepEqual(x.edges.map(e=>[e.from,e.to,e.kind]),[[x.resourceId,x.foodId,'control'],[x.foodId,x.killingId,'control'],[x.killingId,x.resourceId,'generate'],[x.resourceId,x.dayId,'generate'],[x.killingId,x.dayId,'control']]);
   for(const e of [...x.edges,...x.wealthPressure]){const a=m.groundedSupply.actions.find(a=>a.edgeId===e.edgeId);assert.ok(a);assert.deepEqual(e.contextBlockers,a.contextBlockers);assert.deepEqual(e.controlComparison,a.controlComparison);assert.equal(e.sourceBasis,a.sourceBasis);assert.equal(e.effective,null);}
   assert.deepEqual(x.competingObjectives[0].alternatives.map(a=>a.witnessId),q.rules.find(t=>t.id==='food-wealth-rescue').witnesses.filter(a=>a.threatWitnessId===w.id).map(a=>a.id));
   assert.equal(x.competingObjectives[1].id,'moderate-excess-food');assert.ok(x.competingObjectives.every(a=>a.conditionalStatus==='unresolved'&&a.requirements.every(p=>p.state==='unresolved')));
   assert.equal(x.conditionalStatus,'unresolved');assert.ok(x.requirements.every(p=>p.state==='unresolved'));assert.equal(x.wealthScope.actualInterference,null);
   for(const k of ['foodUseAbandoned','mediationConfirmed','competitionConfirmed','formationConfirmed','effective'])assert.equal(x[k],null);
   assert.equal(x.selectionAuthority,false);
  }
  if(name==='chang'&&!partial){assert.equal(o.foodCandidates.length,1);assert.deepEqual(o.rows.map(x=>x.resourceId),['visible:year','visible:month']);assert.ok(o.rows.every(x=>x.wealthScope.visibleState==='not-observed'&&x.wealthScope.hiddenWealthIds.includes('hidden:hour:정')));}
  if(name==='tuo'&&partial)assert.equal(o.rows[0].wealthScope.visibleState,'unknown-partial');
  if(name==='synthetic-wealth'&&!partial){const x=o.rows[0];assert.equal(x.wealthScope.visibleState,'observed');assert.equal(x.competingObjectives[0].alternatives[0].helperId,'visible:year');assert.ok(x.wealthPressure.some(a=>a.from==='visible:year'&&a.to===x.resourceId));}
  assert.equal(JSON.stringify(r),before);
  if(o.rows.length){o.rows[0].edges[0].contextBlockers.push('mutation');o.rows[0].wealthScope.hiddenWealthIds.push('mutation');assert.equal(JSON.stringify(r),before);}
 }
});
test('reject inconsistent, missing or promoted exact evidence',()=>{
 const r=run(cases[0][1]);
 const mutations=[
  x=>{x.selectionAuthority=true;},x=>{x.integrity.status='invalid';},x=>{mechanism(x).candidates=[];},
  x=>{const a=mechanism(x).groundedSupply.actions;a.push(a[0]);},
  x=>{const m=mechanism(x);m.groundedSupply.actions=m.groundedSupply.actions.filter(e=>e.edgeId!=='visible:hour>visible:year');},
  x=>{mechanism(x).groundedSupply.actions.find(e=>e.edgeId==='visible:hour>visible:year').effective=true;},
  x=>{x.reviews[0].rules.find(r=>r.id==='food-owl').witnesses.pop();},
  x=>{x.reviews[0].rules.find(r=>r.id==='food-owl').witnesses[0].roles.target='hidden:year:을';}
 ];
 for(const change of mutations){const x=structuredClone(r);change(x);assert.throws(()=>project(x),/Invalid food role transition evidence/);}
 const x=run(cases.at(-1)[1]);x.reviews[0].rules.find(r=>r.id==='food-wealth-rescue').witnesses[0].threatWitnessId='foreign';assert.throws(()=>project(x),/Invalid food role transition evidence/);
});
