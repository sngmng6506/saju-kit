import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {analyzeUsefulElementObjectives} from './useful-element-objectives-v1.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const corpus=new Map();
for(const file of ['./following-intake-v1.json','./cross-author-following-intake-v1.json','./ordinary-strength-contrast-intake-v1.json'])for(const c of read(file).cases)corpus.set(c.pillars.join(' '),c.pillars);
const totals={complete:0,partial:0,objectives:0,conditions:0,scenarios:0,contacts:0,contactRefs:0,methods:{},withContacts:0};
for(const [k,ps] of corpus)for(const partial of [false,true]){
 test(k+(partial?' partial':' complete'),()=>{
  const saju=chartFromReference(ps);if(partial)saju.pillars.hour=null;
  const args={saju,birthBasis:'verified-chart'},before=JSON.stringify(args),{synthesis:s,formation:f,objectiveReview:r}=analyzeUsefulElementObjectives(args);
  assert.equal(JSON.stringify(args),before);assert.equal(r.status,partial?'partial':'diagnostic');
  assert.equal(r.decisionAuthority,false);assert.equal(r.formationApplicability.ordinary,null);assert.equal(r.formationApplicability.special,null);
  for(const k of ['usefulElement','favorableElements','unfavorableElements','methodOrder'])assert.equal(r[k],null);
  const conditions=new Map(r.conditions.map(c=>[c.id,c])),objectives=new Map(r.objectives.map(o=>[o.id,o])),contacts=new Map(r.contacts.map(c=>[c.id,c]));
  assert.equal(conditions.size,r.conditions.length);assert.equal(objectives.size,r.objectives.length);assert.equal(contacts.size,r.contacts.length);
  const ordinary=r.formationApplicability.ordinaryConditionId;assert.equal(conditions.get(ordinary).truth,null);
  assert.ok(r.conditions.every(c=>c.truth===null));
  for(const o of r.objectives){
   assert.ok(o.prerequisites.every(c=>conditions.has(c)));
   assert.equal(o.prerequisites.includes(ordinary),['balance','pattern'].includes(o.method));
   for(const k of ['necessityConfirmed','adequacyConfirmed','effective','usefulnessConfirmed'])assert.equal(o[k],null);
   if(partial)assert.notEqual(o.method,'balance');
   totals.methods[o.method]=(totals.methods[o.method]??0)+1;
  }
  for(const c of r.contacts){
   assert.equal(c.interferenceConfirmed,null);assert.equal(objectives.get(c.patternObjectiveId).method,'pattern');
   assert.ok(c.climateObjectiveIds.every(id=>objectives.get(id).method==='climate'));
   const p=s.priorityReview.candidates.find(q=>q.candidateId===c.sourceRef.candidateId);
   assert.ok(p.contacts.some(q=>q.ruleId===c.sourceRef.ruleId&&q.witnessId===c.sourceRef.witnessId&&q.climateOccurrenceId===c.sourceRef.occurrenceId&&q.scope===c.sourceRef.scope&&q.anchorId===c.sourceRef.anchorId&&q.from===c.sourceRef.from&&q.to===c.sourceRef.to&&q.edgeKind===c.sourceRef.edgeKind));
  }
  const expected=s.selectionReview.conditionalInterpretation.scenarios;
  assert.equal(r.scenarios.length,expected.length);
  for(const q of r.scenarios){
   assert.equal(q.selectedElement,null);assert.equal(q.ordinaryConditionId,ordinary);assert.deepEqual(q.additionalReviewObligations,['validate-ordinary-applicability']);
   assert.ok(q.objectiveIds.every(id=>objectives.has(id)));assert.ok(q.contactIds.every(id=>contacts.has(id)));
   assert.equal(new Set(q.objectiveIds).size,q.objectiveIds.length);
   const pattern=q.objectiveIds.map(id=>objectives.get(id)).filter(o=>o.method==='pattern');
   assert.equal(pattern.length,1);assert.equal(pattern[0].sourceRef.candidateId,q.candidateId);
   const balance=q.objectiveIds.map(id=>objectives.get(id)).filter(o=>o.method==='balance');
   assert.ok(balance.every(o=>o.sourceRef.assumedDirection===q.assumedDirection));
   assert.equal(balance.length,q.assumedDirection==='strong'?3:q.assumedDirection==='weak'?2:0);
  }
  assert.equal(s.usefulElement,null);assert.equal(f.selectedFamily,null);
  totals[partial?'partial':'complete']++;totals.objectives+=r.objectives.length;totals.conditions+=r.conditions.length;totals.scenarios+=r.scenarios.length;totals.contacts+=r.contacts.length;totals.contactRefs+=r.scenarios.reduce((n,q)=>n+q.contactIds.length,0);if(r.contacts.length)totals.withContacts++;
 });
}
test('provisional does not manufacture objectives',()=>{
 const saju=chartFromReference([...corpus.values()][0]);
 const {objectiveReview:r}=analyzeUsefulElementObjectives({saju,birthBasis:'provisional-chart'});
 assert.equal(r.status,'unavailable');assert.deepEqual(r.objectives,[]);assert.deepEqual(r.conditions,[]);assert.deepEqual(r.scenarios,[]);assert.equal(r.formationApplicability,null);
});
test.after(()=>console.log('D5_OBJECTIVE_TOTALS '+JSON.stringify(totals)));
