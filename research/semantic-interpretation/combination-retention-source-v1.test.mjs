import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternOutcomeV10 as analyze} from '../../src/index.js';

// 論十干合而不合, paragraphs 03-05, and marked Xu commentary.
// First chart is a completion of a partial clause, not a historical birth.
// All source readings are development evidence, not independent labels.
const cases=[
 ['officer-one-retained',['병인','신묘','갑자','신미'],'정관','visible:month','visible:hour'],
 ['killing-one-retained',['신유','병신','경자','병술'],'편관','visible:month','visible:hour'],
 ['permuted-officer',['신묘','병인','갑자','신미'],'정관','visible:year','visible:hour'],
 ['single-officer',['병인','신묘','갑자','정묘'],'정관','visible:month',null]
];
const pairId=(a,b)=>JSON.stringify([a,b].sort());
const run=(ps,partial)=>{
 const r=analyze({saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))},birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
 assert.equal(r.integrity.status,'consistent');assert.equal(r.selectionAuthority,false);assert.equal(r.formed,null);assert.equal(r.rescued,null);
 const m=r.efficacyReview.mechanismReview;
 assert.equal(m.combinationResidualContext.status,partial?'partial':'diagnostic');assert.equal(m.combinationPolicyReview.status,partial?'partial':'diagnostic');
 for(const p of m.combinationPolicyReview.pairs){assert.equal(p.actualRestrictionState,'unresolved');assert.equal(p.actualRetentionState,'unresolved');assert.equal(p.actualTransformationState,'unresolved');assert.equal(p.effective,null);}
 return {r,m};
};
for(const [name,ps,god,target,other] of cases)test('source retention boundary '+name,()=>{
 for(const partial of [false,true]){
  const {m}=run(ps,partial),ctx=m.combinationResidualContext,helper=target==='visible:year'?'visible:month':'visible:year';
  const p=ctx.pairs.find(p=>p.id===pairId(helper,target));assert.ok(p);assert.equal(p.dayReferenceInvolved,false);
  assert.equal(p.contactHypothesis,partial?'unresolved':'local-contact-hypothesis');
  const t=ctx.participants.find(a=>a.id===target);assert.equal(t.tenGod,god);
  const others=t.alternatives.filter(a=>a.layer==='visible');
  if(partial||!other){assert.deepEqual(others,[]);assert.equal(p.competitors.length,0);}
  else{
   assert.equal(others.length,1);const a=others[0],remote=pairId(helper,other);
   assert.equal(a.id,other);assert.equal(a.access,'other-contact-review');assert.deepEqual(a.contactPairIds,[remote]);assert.equal(a.substitutionConfirmed,null);
   assert.ok(p.competitors.some(c=>c.pairId===remote&&c.positionRelation==='farther'));
   assert.ok(ctx.pairs.find(q=>q.id===remote).competitors.some(c=>c.pairId===p.id&&c.positionRelation==='closer'));
   const remaining=m.groundedSupply.actions.find(e=>e.from===other&&e.to==='visible:day'&&e.kind==='control');assert.ok(remaining);assert.equal(remaining.effective,null);
  }
  const current=m.groundedSupply.actions.find(e=>e.from===target&&e.to==='visible:day'&&e.kind==='control');assert.ok(current);assert.equal(current.effective,null);
  assert.equal(t.retentionConfirmed,null);assert.equal(t.restrictionConfirmed,null);
 }
});
test('same competing pair geometry does not define a single role objective',()=>{
 for(const [ps,expected] of [[['경오','을유','갑자','을해'],['편관','겁재']],[['경신','을유','계미','을묘'],['정인','식신']]])for(const partial of [false,true]){
  const {r,m}=run(ps,partial),ctx=m.combinationResidualContext,p=ctx.pairs.find(q=>q.id===pairId('visible:year','visible:month'));
  assert.equal(p.contactHypothesis,partial?'unresolved':'local-contact-hypothesis');
  assert.deepEqual(p.participants.map(id=>ctx.participants.find(a=>a.id===id).tenGod),expected);
  if(!partial)assert.ok(p.competitors.some(c=>c.partnerId==='visible:hour'&&c.positionRelation==='farther'));
  if(expected[0]==='편관'){
   const q=r.reviews.find(q=>q.family==='officer');assert.ok(q.anchorIds.includes('hidden:month:신'));
   const rs=q.rules.find(x=>x.id==='officer-combine-killing').witnesses;
   assert.equal(rs.filter(w=>w.roles.obstacle==='visible:year'&&w.roles.target==='hidden:month:신').length,partial?1:2);
   const a=m.groundedSupply.actions.find(e=>e.from==='hidden:month:신'&&e.to==='visible:day'&&e.kind==='control');assert.ok(a);assert.equal(a.sourceBasis,partial?'partial':'hidden-access-review');assert.equal(a.effective,null);
  }
 }
});
test('day-reference combination is not external removal even with a closer competing partner',()=>{
 for(const partial of [false,true]){
  const {m}=run(['경인','을유','을미','병자'],partial),ctx=m.combinationResidualContext;
  const self=ctx.pairs.find(p=>p.id===pairId('visible:year','visible:day')),ext=ctx.pairs.find(p=>p.id===pairId('visible:year','visible:month'));
  assert.equal(self.scope,'self-combination-not-external-removal');assert.equal(ext.scope,'external-role-restriction-review');
  assert.ok(self.competitors.some(c=>c.pairId===ext.id&&c.positionRelation==='closer'));
  const policy=m.combinationPolicyReview.pairs.find(p=>p.pairId===self.id).conditionals.find(c=>c.policyId==='external-role-restriction');
  assert.equal(policy.applicability,partial?'unresolved':'opposed');assert.equal(policy.actualEffectState,'unresolved');
 }
});
