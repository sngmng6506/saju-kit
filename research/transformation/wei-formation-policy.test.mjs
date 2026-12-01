import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewWeiFormation as review} from './wei-formation-policy.mjs';
import {readFileSync} from 'node:fs';
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.decisionAuthority,false);return r;};
const row=(p,id)=>run(p).reviews.find(x=>x.candidateId===id);
test('seasonal adjacent day motif supports formation without requiring Chen',()=>{
 const r=row(['甲申','癸酉','乙丑','庚辰'],'day:hour');assert.equal(r.prediction.formation,'transformed');assert.equal(r.actualPattern,null);
});
test('formation and visible pattern pressure are separate',()=>{
 const r=row(['庚戌','戊子','辛未','丙申'],'day:hour');assert.equal(r.prediction.formation,'transformed');assert.ok(r.patternReview.visiblePressureIds.includes('visible:month'));assert.equal(r.patternReview.actualPattern,null);
});
test('wet earth exception only affects pattern pressure inventory',()=>{
 const r=row(['甲辰','丙子','辛丑','壬辰'],'month:day');assert.equal(r.prediction.formation,'transformed');assert.ok(r.patternReview.wetEarthExceptionIds.length>0);assert.equal(r.actualPattern,null);
});
test('remote uncontested day pair negative is source scoped',()=>{
 const r=row(['辛亥','庚子','丙寅','壬辰'],'year:day');assert.equal(r.prediction.formation,'not-transformed');
});
test('missing seasonal anchor alone is not negative',()=>{
 const r=row(['丙午','戊戌','丁亥','壬寅'],'day:hour');assert.equal(r.prediction.formation,null);
});
test('shared rivalry and partial hour abstain',()=>{
 assert.ok(run(['壬寅','丁未','壬子','丁未']).reviews.every(x=>x.prediction.formation===null));
 assert.ok(run(['甲辰','丙子','辛丑','壬辰'],true).reviews.every(x=>x.prediction.formation===null));
});
test('exposed Wei cases replay as development only, with group labels not projected to pairs',()=>{
 const d=JSON.parse(readFileSync(new URL('./classical-holdout-v3.json',import.meta.url),'utf8'));
 const rows=d.cases.map(c=>{
  const r=run(c.pillars),p=r.reviews.find(x=>x.candidateId===c.candidateIds[0]);
  const eligible=c.exclusion===null&&c.scope==='candidate';
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  return {id:c.id,eligible,reference:eligible?c.formation:null,prediction:eligible?p.prediction.formation:null,matched:eligible?p.readings.filter(x=>x.matched).map(x=>x.id):[]};
 });
 console.log('WEI_DEVELOPMENT_REPLAY '+JSON.stringify(rows));assert.equal(rows.length,15);
});
