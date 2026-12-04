import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {describeSemanticBridge} from '../../src/features/pattern/outcome-semantic-bridges.js';

// Existing adjudication clauses, not new gold. The full pillars are
// existing structural completions; positions omitted by the text stay
// interpreted, even when an engine relation can be uniquely bound.
const source=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-adjudication-v1.json',import.meta.url)));
const cases=[
 ['assistant-killing-remove-resource','killing',['정묘','계유','을축','무인'],'killing-resource-blocks-food','killing-combine-resource','계','정','무','explicit-order'],
 ['assistant-officer-injury','officer',['정묘','계유','갑자','무진'],'officer-resource-rescue',null,'계','정','무','completion-only'],
 ['assistant-wealth-injury','wealth',['계묘','기유','정축','갑진'],'wealth-food-controls-killing',null,'기','계','갑','completion-only']
];
const positions=['year','month','day','hour'];
const pairId=JSON.stringify(['visible:hour','visible:month']);
const edgeId='visible:month>visible:year';
for(const [id,family,ps,ruleId,rescueRule,from,to,partner,scope] of cases)test(id,()=>{
 const clause=source.sourceClauses.find(c=>c.id===id);
 assert.ok(clause);assert.equal(clause.adjudication.status,'pending');assert.equal(clause.finalOutcome,null);
 assert.equal(ps[2][0],clause.day);assert.equal(ps[1][1],clause.month);
 assert.deepEqual([ps[1][0],ps[0][0],ps[3][0]],[from,to,partner]);
 assert.ok([from,to,partner].every(s=>clause.visible.includes(s)));
 const order=Object.fromEntries(positions.map((p,i)=>[p,ps[i][0]]));
 if(scope==='explicit-order')assert.deepEqual(clause.explicitOrder,{year:to,month:from,hour:partner});
 else assert.equal(clause.explicitOrder,null);
 if(clause.explicitOrder)assert.ok(Object.entries(clause.explicitOrder).every(([p,s])=>order[p]===s));
 const saju={pillars:Object.fromEntries(positions.map((p,i)=>[p,{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))};
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const q=r.reviews.find(c=>c.family===family),m=r.efficacyReview.mechanismReview;
 const w=q.rules.find(x=>x.id===ruleId).witnesses.find(w=>w.edges.some(e=>e.edgeId===edgeId));
 assert.ok(w);assert.equal(w.effective,null);
 if(rescueRule){
  assert.ok(q.rules.find(x=>x.id===rescueRule).witnesses.some(x=>x.threatWitnessId===w.id&&x.roles.helper==='visible:hour'&&x.roles.obstacle==='visible:month'));
 }else{
  const injury=r.extensionReview.find(x=>x.candidateId===q.candidateId).combinationInjury.find(x=>x.rescue.witnessId===w.id);
  assert.equal(injury.assistantId,'visible:month');assert.equal(injury.obstacleId,'visible:hour');assert.equal(injury.rescueLost,null);
 }
 const e=m.combinationPolicyReview.actions.find(x=>x.edgeId===edgeId);
 assert.ok(e.fromPairIds.includes(pairId));assert.equal(e.actualEffectState,'unresolved');assert.deepEqual(e.actualUndercuts,[]);
 const bridge=describeSemanticBridge('pair-restricts-leg',[pairId,edgeId]);
 assert.equal(bridge.state,'unresolved');assert.equal(bridge.authority,'review-obligation-only');assert.deepEqual(bridge.sources,[]);
 // A registry description is not a generated assumption for this leg.
 assert.equal(m.conditionalJoint.status,'diagnostic');
 assert.ok(!m.conditionalJoint.assumptionBridges.some(b=>b.kind==='pair-restricts-leg'&&b.subject[0]===pairId&&b.subject[1]===edgeId));
 assert.equal(r.selectionAuthority,false);assert.equal(r.formed,null);assert.equal(r.rescued,null);
});
