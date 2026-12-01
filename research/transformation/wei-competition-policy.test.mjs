import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewWeiCompetition as review} from './wei-competition-policy.mjs';
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.actualTransformation,null);return r;};
const pick=(r,id)=>r.reviews.find(x=>x.candidateId===id);
const k11=['甲戌','丁丑','甲申','己巳'],k13=['丁丑','辛亥','丙午','辛卯'],k12=['壬寅','丁未','壬子','丁未'],k07=['甲戌','丁卯','壬午','丁未'];
test('separated rival with drain-supply route permits scoped candidate positive',()=>{
 const r=run(k11),p=pick(r,'day:hour');assert.equal(p.prediction.formation,'transformed');assert.equal(p.previousPrediction.formation,null);assert.equal(pick(r,'year:hour').prediction.formation,null);
 assert.ok(p.readings.some(x=>x.ruleId==='adjacent-pair-with-separated-draining-rival'&&x.matched));
});
test('direct local control of one bilateral rival permits other candidate positive',()=>{
 const r=run(k13),p=pick(r,'day:hour');assert.equal(p.prediction.formation,'transformed');assert.equal(pick(r,'month:day').prediction.formation,null);
 assert.ok(p.readings.some(x=>x.ruleId==='bilateral-day-rival-controlled'&&x.matched));
});
test('absence of controlling helper removes controlled-rival motif',()=>{
 const p=pick(run(['己丑','辛亥','丙午','辛卯']),'day:hour');assert.equal(p.prediction.formation,null);assert.ok(!p.readings.some(x=>x.matched));
});
test('balanced group positive does not classify an individual edge',()=>{
 const r=run(k12),g=r.groups[0];assert.equal(g.formation,'transformed');assert.equal(g.candidateIds.length,4);assert.equal(g.selectedAllocation,null);assert.ok(g.possibleFullAdjacentAllocations.length>0);assert.ok(r.reviews.every(x=>x.prediction.formation===null));
});
test('bilateral jealousy yields group-only negative under source hypothesis',()=>{
 const r=run(k07);assert.equal(r.groups[0].formation,'not-transformed');assert.ok(r.reviews.every(x=>x.prediction.formation===null));assert.equal(r.groups[0].selectedAllocation,null);
});
test('different disjoint targets preserve conditional cross-pair pressure',()=>{
 const r=run(['壬辰','丁未','甲子','己巳']);assert.equal(pick(r,'day:hour').prediction.formation,'transformed');assert.ok(r.crossPairRelations.some(x=>x.controllerCandidateId==='year:month'&&x.targetCandidateId==='day:hour'&&x.actualInjury===null&&!x.formationVeto));
});
test('missing hour cannot classify candidates or groups',()=>{for(const p of [k07,k12,k13,k11]){const r=run(p,true);assert.ok(r.reviews.every(x=>x.prediction.formation===null));assert.ok(r.groups.every(g=>g.formation===null));}});
test('all exposed Wei rows preserve exact candidate/group scope and separate quality',()=>{
 const d=JSON.parse(readFileSync(new URL('./classical-holdout-v3.json',import.meta.url),'utf8'));
 const rows=d.cases.map(c=>{
  const r=run(c.pillars),p=c.scope==='candidate'?pick(r,c.candidateIds[0]):r.groups.find(g=>g.candidateIds.length===c.candidateIds.length&&g.candidateIds.every(id=>c.candidateIds.includes(id)));
  const eligible=c.exclusion===null;
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  assert.ok(r.reviews.every(x=>x.prediction.quality===null&&x.actualTransformation===null));assert.ok(r.groups.every(g=>g.selectedAllocation===null));
  return {id:c.id,scope:c.scope,eligible,reference:eligible?c.formation:null,prediction:eligible?(c.scope==='candidate'?p.prediction.formation:p.formation):null,matched:p?.readings.filter(x=>x.matched).map(x=>x.ruleId)??[]};
 });
 console.log('WEI_COMPETITION_EXPOSED '+JSON.stringify(rows));assert.equal(rows.length,15);
});
