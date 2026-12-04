import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';

// Two partial clauses in 論相神緊要, using existing assistant-extension
// fixture completions. The omitted source positions are not historical data.
const pairId=JSON.stringify(['visible:hour','visible:month']);
const edgeId='visible:month>visible:year';
const run=(family,ps)=>{
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))};
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const q=r.reviews.find(c=>c.family===family),m=r.efficacyReview.mechanismReview;
 const p=m.combinationPolicyReview.pairs.find(p=>p.pairId===pairId);
 const e=m.combinationPolicyReview.actions.find(e=>e.edgeId===edgeId);
 assert.ok(p&&e);
 assert.equal(p.contactHypothesis,'intervening-control-review');
 assert.ok(p.conditionals.every(x=>x.applicability==='unresolved'&&x.actualEffectState==='unresolved'));
 assert.equal(p.actualRestrictionState,'unresolved');assert.equal(p.actualRetentionState,'unresolved');assert.equal(p.actualTransformationState,'unresolved');
 assert.ok(e.fromPairIds.includes(pairId));assert.equal(e.actualEffectState,'unresolved');assert.deepEqual(e.actualUndercuts,[]);
 assert.equal(m.groundedSupply.actions.find(x=>x.edgeId===edgeId).effective,null);
 assert.equal(r.selectionAuthority,false);assert.equal(r.formed,null);assert.equal(r.rescued,null);
 return {q,r,w:id=>q.rules.find(x=>x.id===id).witnesses};
};
test('same external pair and control edge are a threat in killing but rescue in officer',()=>{
 const k=run('killing',['정묘','계유','을축','무인']);
 const o=run('officer',['정묘','계유','갑자','무진']);
 const damage=k.w('killing-resource-blocks-food').find(w=>w.edges.some(e=>e.edgeId===edgeId));
 const rescue=k.w('killing-combine-resource').find(w=>w.threatWitnessId===damage.id);
 assert.equal(rescue.roles.helper,'visible:hour');
 const support=o.w('officer-resource-rescue').find(w=>w.edges.some(e=>e.edgeId===edgeId));
 const injury=o.r.extensionReview.find(c=>c.candidateId===o.q.candidateId).combinationInjury.find(x=>x.rescue.witnessId===support.id);
 assert.equal(injury.assistantId,'visible:month');assert.equal(injury.obstacleId,'visible:hour');assert.equal(injury.rescueLost,null);
 assert.equal(injury.assistantInjuryConfirmed,null);
});
