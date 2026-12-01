import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
import {reconcileQualityReadings as reconcile,reviewQualityComparison as review} from './quality-comparison.mjs';
const full={completeHour:true,competing:false};
const reading=(sourceId,axis,condition=true,scope='categorical')=>({sourceId,axis,condition,scope});
test('quality prediction never creates a formation prediction',()=>{
 const x=reconcile([reading('a','jiahua')],full);assert.equal(x.quality,'jiahua');assert.equal(x.formation,null);assert.equal(x.actualTransformation,null);
});
test('failed genuine reading does not imply jiahua or nonformation',()=>{
 const x=reconcile([reading('a','genuine',false)],full);assert.equal(x.quality,null);assert.equal(x.formation,null);
});
test('contradictory categorical source readings abstain without majority vote',()=>{
 const x=reconcile([reading('a','genuine'),reading('b','genuine'),reading('c','jiahua')],full);assert.equal(x.quality,null);assert.equal(x.conflict,true);
});
test('conditional jiahua motif stays separate from categorical quality',()=>{
 const a=reading('a','jiahua',true,'conditional');
 assert.equal(reconcile([a],full).quality,null);
 const x=reconcile([a,reading('b','genuine')],full);assert.equal(x.quality,'genuine');assert.equal(x.conditionalTension,true);assert.equal(x.conflict,false);
});
test('unknown, out of scope, partial and competition cannot yield categorical quality',()=>{
 assert.equal(reconcile([reading('a','jiahua',null)],full).quality,null);
 assert.equal(reconcile([reading('a','jiahua',true,'out-of-scope')],full).quality,null);
 for(const scope of [{...full,completeHour:false},{...full,competing:true}])assert.equal(reconcile([reading('a','genuine')],scope).quality,null);
});
test('duplicate and invalid source readings rejected',()=>{
 assert.throws(()=>reconcile([reading('a','genuine'),reading('a','jiahua')],full));assert.throws(()=>reconcile([reading('a','not-transformed')],full));
});
const run=(pillars,partial=false)=>{const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));return r;};
const selected=(pillars,id='month:day')=>run(pillars).reviews.find(x=>x.candidateId===id);
test('F05 preserves Xu jiahua motif beside original genuine reading without source priority',()=>{
 const x=selected(['甲辰','丁卯','壬辰','辛亥']);const xu=x.readings.find(x=>x.sourceId.startsWith('xu-'));
 assert.equal(xu.conditions.find(x=>x.predicate==='external-visible-controller-with-no-literal-element-slot').state,true);
 assert.equal(xu.condition,true);assert.equal(xu.scope,'categorical');assert.equal(x.prediction.conflict,true);assert.equal(x.prediction.quality,null);
});
test('removing external controller disables Xu motif without asserting genuine',()=>{
 const x=selected(['甲辰','丁卯','壬辰','乙亥']);const xu=x.readings.find(x=>x.sourceId.startsWith('xu-'));
 assert.equal(xu.conditions.find(x=>x.predicate==='external-visible-controller-with-no-literal-element-slot').state,false);assert.equal(xu.condition,false);
});
test('rooted-day motif remains conditional and does not resolve competition',()=>{
 const x=selected(['甲寅','丁丑','甲戌','己巳'],'day:hour');const ren=x.readings.find(x=>x.sourceId.startsWith('ren-'));
 assert.equal(ren.scope,'conditional');assert.equal(ren.conditions.find(x=>x.predicate==='non-target-day-substantial-root-observed').state,true);
 assert.equal(x.competing,true);assert.equal(x.prediction.quality,null);assert.equal(x.prediction.formation,null);
});
test('partial native chart and non-day candidates never get new categorical jiahua',()=>{
 const r=run(['甲辰','丁卯','壬辰','辛亥'],true);assert.ok(r.reviews.every(x=>x.prediction.quality===null));
 const n=selected(['庚申','乙酉','癸未','乙卯'],'year:month');assert.ok(n.readings.filter(x=>x.axis==='jiahua').every(x=>x.scope==='out-of-scope'));
});
test('exposed quality replay keeps source-specific annotations and formation independent',()=>{
 const rows=[];
 for(const d of [loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()])for(const c of d.cases){
  const r=run(c.pillars),label=c.sourceReading??c,eligible=label.scope==='candidate'&&label.certainty==='explicit'&&label.quality!==null&&c.candidateIds.length===1&&!c.exclusion;
  const x=r.reviews.find(y=>y.candidateId===c.candidateIds[0]);
  if(eligible){assert.ok(x);assert.equal(x.target,c.target);}
  assert.ok(r.reviews.every(y=>y.prediction.formation===null&&y.actualQuality===null&&y.actualTransformation===null));
  rows.push({id:c.id,eligible,reference:eligible?label.quality:null,prediction:eligible?x.prediction.quality:null,conflict:x?.prediction.conflict??null,readings:x?.readings.map(y=>({sourceId:y.sourceId,condition:y.condition,scope:y.scope,axis:y.axis}))??[]});
 }
 console.log('QUALITY_COMPARISON_EXPOSED '+JSON.stringify(rows));assert.equal(rows.length,37);
});
