import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewXuSufficiency as review} from './xu-sufficiency-policy.mjs';
import {readFileSync} from 'node:fs';
const l01=['戊寅','乙卯','丁未','壬寅'],m01=['庚午','戊寅','己酉','甲子'];
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic');assert.equal(r.decisionAuthority,false);return r;};
const pick=(p,id)=>run(p).reviews.find(c=>c.candidateId===id);
test('Xu L01 restricted genuine quality without manufactured formation',()=>{const r=pick(l01,'day:hour');assert.equal(r.prediction.quality,'genuine');assert.equal(r.prediction.formation,null);assert.equal(r.actualQuality,null);});
test('visible controller or retained original principal blocks genuine motif',()=>{
 for(const p of [['庚寅','乙卯','丁未','壬寅'],['戊午','乙卯','丁未','壬寅']])assert.equal(pick(p,'day:hour').prediction.quality,null);
});
test('same target without source month/hour anchor is not a categorical quality label',()=>assert.equal(pick(['戊寅','乙卯','丁未','壬辰'],'day:hour').prediction.quality,null));
test('Mao month Ji day with adjacent Jia is explicitly opposed in Xu source',()=>{
 const x=pick(['戊辰','乙卯','己巳','甲子'],'day:hour');assert.equal(x.prediction.formation,'not-transformed');assert.equal(x.prediction.quality,null);
});
test('the Mao clause does not extend to Yin month M01 or infer useful-god reasoning',()=>assert.equal(pick(m01,'day:hour').prediction.formation,null));
test('clashed Mao principal or partial hour cannot activate restricted negative',()=>{
 assert.equal(pick(['辛酉','乙卯','己巳','甲子'],'day:hour').prediction.formation,null);
 assert.ok(run(l01,true).reviews.every(r=>r.prediction.quality===null&&r.prediction.formation===null));
});
test('exposed quality/formation replay uses independent axes',()=>{
 const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
 const rows=[...load('./classical-holdout-v4.json').cases,...load('./classical-holdout-v4-supplement.json').cases].map(c=>{
  const r=run(c.pillars),eligible=c.exclusion===null&&c.scope==='candidate',p=eligible?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  return {id:c.id,eligible,reference:{formation:eligible?c.formation:null,quality:eligible?c.quality:null},prediction:p?.prediction??null};
 });
 console.log('XU_SUFFICIENCY_EXPOSED '+JSON.stringify(rows));
});
