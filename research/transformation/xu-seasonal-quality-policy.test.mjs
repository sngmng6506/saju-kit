import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewXuSeasonalQuality as review} from './xu-seasonal-quality-policy.mjs';
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.decisionAuthority,false);return r;};
const pick=(p,id)=>run(p).reviews.find(x=>x.candidateId===id);
const l02=['癸亥','壬戌','辛酉','丙申'],l08=['己酉','戊辰','癸酉','丙辰'],m02=['戊子','庚申','乙丑','壬午'];
test('Xu autumn metal group supplies water without target month',()=>{const r=pick(l02,'day:hour');assert.equal(r.prediction.formation,'transformed');assert.equal(r.prediction.quality,null);assert.deepEqual(r.rootDistinction.exactBingSlotIds,[]);assert.ok(r.rootDistinction.otherFireSlots.some(s=>s.stem==='정'&&s.role==='middle'));assert.equal(r.rootDistinction.effectiveRoot,null);});
test('missing western group or additional water stem does not prove nonformation',()=>{for(const p of [['癸亥','壬戌','辛酉','丙子'],['己亥','壬戌','辛酉','丙申']])assert.equal(pick(p,'day:hour').prediction.formation,null);});
test('Chen month and Bing-Chen hour permit restricted fire formation without fire principal',()=>{const r=pick(l08,'month:day');assert.equal(r.prediction.formation,'transformed');assert.equal(r.prediction.quality,null);});
test('changing hour to Bing-Yin removes the restricted Chen-hour motif',()=>assert.equal(pick(['己酉','戊辰','癸酉','丙寅'],'month:day').prediction.formation,null));
test('Xu printed Yi-Geng chart yields only jiahua, not inferred formation',()=>{const r=pick(m02,'month:day');assert.equal(r.prediction.quality,'jiahua');assert.equal(r.prediction.formation,null);assert.equal(r.actualQuality,null);});
test('adding Chen or removing remote Zi contact leaves the restricted quality motif unmatched',()=>{for(const p of [['戊辰','庚申','乙丑','壬午'],['戊戌','庚申','乙丑','壬午']])assert.equal(pick(p,'month:day').prediction.quality,null);});
test('partial hour abstains on both axes',()=>{for(const p of [l02,l08,m02])assert.ok(run(p,true).reviews.every(x=>x.prediction.formation===null&&x.prediction.quality===null));});
test('exposed Xu replay reports separate scopes and axes without group promotion',()=>{
 const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
 const rows=[...load('./classical-holdout-v4.json').cases,...load('./classical-holdout-v4-supplement.json').cases].map(c=>{
  const r=run(c.pillars),eligible=c.exclusion===null&&c.scope==='candidate',p=eligible?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  return {id:c.id,eligible,reference:{formation:eligible?c.formation:null,quality:eligible?c.quality:null},prediction:p?.prediction??null,matched:p?.readings.filter(x=>x.matched).map(x=>x.id)??[]};
 });
 console.log('XU_SEASONAL_QUALITY_EXPOSED '+JSON.stringify(rows));assert.equal(rows.length,12);
});
