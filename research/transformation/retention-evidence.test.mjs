import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewRetentionEvidence as review} from './retention-evidence.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
const data=loadClassicalDevelopment();
const fixture=(pillars,partial=false)=>{
 const saju=chartFromReference(pillars);
 if(partial)saju.pillars.hour=null;
 const r=reviewIntegratedTransformation({saju});
 assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 return {competition:r.competition,stages:r.stages};
};
const chart=id=>data.cases.find(x=>x.id===id).pillars;
const participant=(r,id,stem)=>r.reviews.find(x=>x.candidateId===id).participants.find(x=>x.stem===stem);
const fact=(p,k)=>p.facts.find(f=>f.kind===k);
test('G01/G02 distinguish literal residual slot from unchanged substantial root',()=>{
 const a=review(fixture(chart('G01'))),b=review(fixture(chart('G02')));
 assert.equal(a.status,'diagnostic',a.reason);assert.equal(b.status,'diagnostic',b.reason);
 const x=participant(a,'year:month','계'),y=participant(b,'year:month','계');
 assert.ok(x.matchingSlots.some(s=>s.id==='hidden:year:계'&&s.role==='residual'));
 assert.ok(!y.matchingSlots.some(s=>s.id==='hidden:year:계'));
 for(const p of [x,y]){
  assert.equal(fact(p,'uncontested-substantial-slot-observed').state,'supported');
  assert.deepEqual(fact(p,'uncontested-substantial-slot-observed').refs,['hidden:hour:계']);
  assert.equal(p.effectiveSupport,'unresolved');assert.equal(p.actualRetention,null);
 }
});
test('literal root absence and substantial root absence are not equivalent',()=>{
 // Gui's only water slot is residual in Chou; hour has no water.
 const r=review(fixture(['癸丑','戊午','丙午','乙未']));
 assert.equal(r.status,'diagnostic',r.reason);const p=participant(r,'year:month','계');
 assert.equal(fact(p,'literal-element-slot-absent').state,'opposed');
 assert.equal(fact(p,'substantial-element-slot-absent').state,'supported');
 assert.equal(p.rootDefinitionDivergence,true);assert.equal(p.actualRetention,null);
});
test('T03/T04 original Ren root observation differs without changing actual retention',()=>{
 const a=review(fixture(chart('T03'))),b=review(fixture(chart('T04')));
 const x=participant(a,'month:day','임'),y=participant(b,'month:day','임');
 assert.equal(fact(x,'literal-exact-slot-absent').state,'supported');
 assert.equal(fact(x,'literal-element-slot-absent').state,'opposed');
 assert.equal(fact(y,'literal-element-slot-absent').state,'supported');
 assert.equal(x.actualRetention,null);assert.equal(y.actualRetention,null);
});
test('partial absence remains unresolved while observed presence survives',()=>{
 const r=review(fixture(['癸丑','戊午','丙午','乙未'],true));
 assert.equal(r.status,'partial',r.reason);const p=participant(r,'year:month','계');
 assert.equal(fact(p,'literal-element-slot-absent').state,'opposed');
 assert.equal(fact(p,'substantial-element-slot-absent').state,'unresolved');
 assert.equal(fact(p,'direct-root-path-observed').state,'unresolved');
});
test('Ding-Ren source rootlessness premise cannot be bound from literal absence',()=>{
 const r=review(fixture(['壬子','甲寅','丁卯','庚辰']));
 assert.equal(r.status,'diagnostic',r.reason);
 const q=r.reviews.find(x=>x.candidateId==='year:day'),a=q.sourcePremiseAudit.find(x=>x.kind==='ambiguous-rootlessness');
 assert.ok(a);assert.equal(a.automaticBinding,false);assert.equal(a.state,'unresolved');
 assert.ok(a.relatedObservationIds.length===3);
});
test('outgoing generation is not measured loss; incoming control not proven injury',()=>{
 const r=review(fixture(chart('G01'))),p=participant(r,'year:month','계');
 assert.ok(p.incomingControl.length);assert.equal(fact(p,'incoming-control-observed').state,'supported');
 assert.equal(p.effectiveInjury,'unresolved');assert.equal(p.effectiveDrain,'unresolved');
});
test('all classical cases audit existing source premises without adding or asserting any',()=>{
 const compact=[];
 for(const c of data.cases){
  const f=fixture(c.pillars),r=review(f);assert.equal(r.status,'diagnostic',r.reason);
  let n=0,structural=0,open=0,divergences=0;
  for(const q of r.reviews){
   const fs=f.stages.formationScenarios.reviews.find(x=>x.candidateId===q.candidateId),qs=f.stages.qualityScenarios.reviews.find(x=>x.candidateId===q.candidateId);
   const ids=[...new Set([...(fs.reading?[fs.reading.adoption.id]:[]),...fs.exceptions.flatMap(x=>x.assumptions.map(p=>p.id)),...qs.arguments.flatMap(x=>[x.adoption.id,...x.assumptions.map(p=>p.id)])])].sort();
   assert.deepEqual(q.sourcePremiseAudit.map(x=>x.premiseId).sort(),ids);
   assert.deepEqual(q.automaticallyBoundPremiseIds,[]);
   assert.ok(q.sourcePremiseAudit.every(x=>x.state==='unresolved'&&!x.automaticBinding));
   n+=ids.length;
   for(const p of q.participants){structural+=p.facts.filter(x=>x.state!=='unresolved').length;open+=p.facts.filter(x=>x.state==='unresolved').length;divergences+=Number(p.rootDefinitionDivergence);}
  }
  compact.push({id:c.id,sourcePremises:n,resolvedStructuralFacts:structural,openStructuralFacts:open,rootDefinitionDivergences:divergences,automaticallyBound:0});
 }
 console.log('RETENTION_AUDIT '+JSON.stringify(compact));
});
for(const [name,mutate] of [
 ['missing participant',f=>f.stages.environmentalRootAccess.reviews[0].participants.pop()],
 ['altered slot role',f=>f.stages.branchEnvironment.branches[0].slots[0].role='principal'],
 ['missing control',f=>f.stages.natalActions.context.retention.reviews[0].participants[0].controlling.pop()],
 ['promoted access',f=>f.stages.environmentalRootAccess.reviews[0].participants[0].actualAccess=true],
 ['asserted quality premises',f=>f.stages.qualityScenarios.providedPremiseIds=['fake']]
])test(name+' rejected',()=>{const f=structuredClone(fixture(chart('G01')));mutate(f);assert.equal(review(f).status,'invalid-evidence');});
