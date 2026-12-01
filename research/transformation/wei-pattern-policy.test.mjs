import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewWeiPattern} from './wei-pattern-policy.mjs';
import {reviewWeiFormation} from './wei-formation-policy.mjs';
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=reviewWeiPattern({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic');return r;};
const row=(p,id)=>run(p).reviews.find(x=>x.candidateId===id);
test('Wei preserves literal month qi under branch contact without promoting native root access',()=>{
 const r=reviewWeiFormation({saju:chartFromReference(['甲辰','丙子','辛丑','壬辰'])}).reviews.find(x=>x.candidateId==='month:day');
 assert.equal(r.prediction.formation,'transformed');
 assert.ok(r.monthAnchorObservations.some(x=>x.nativeState==='formation-contested'&&x.actualAccess===null));
});
test('wet earth exceptions are not classified as actual relief',()=>{
 const x=row(['甲辰','丙子','辛丑','壬辰'],'month:day');assert.equal(x.formation,'transformed');assert.ok(x.wetEarthExceptionIds.length);assert.equal(x.conditionalPattern,'no-restricted-pressure');assert.equal(x.patternPrediction,null);
});
test('dry earth and visible pressure retained after positive formation',()=>{
 const x=row(['庚戌','戊子','辛未','丙申'],'day:hour');assert.equal(x.formation,'transformed');assert.equal(x.conditionalPattern,'unrelieved-in-restricted-model');assert.ok(x.pressureRows.some(p=>p.pressureId==='visible:month'));assert.equal(x.patternPrediction,null);
});
test('external combination tether distinct from transformation of that pair',()=>{
 const x=row(['辛酉','丙申','乙丑','庚辰'],'day:hour');assert.ok(x.pressureRows.find(p=>p.pressureId==='visible:month').routes.some(r=>r.kind==='combination-tether'));assert.equal(x.crossPairTransformationUnresolved,true);assert.equal(x.actualPattern,null);
});
test('adjacent control of controller is a relief motif not confirmed restoration',()=>{
 const x=row(['甲子','戊辰','丙申','辛卯'],'day:hour');assert.ok(x.pressureRows.find(p=>p.pressureId==='visible:month').routes.some(r=>r.kind==='control-controller'));assert.equal(x.conditionalPattern,'relief-motif-observed');assert.equal(x.patternPrediction,null);
});
test('drain and supply motif remains conditional on unresolved competition',()=>{
 const x=row(['甲戌','丁丑','甲申','己巳'],'day:hour');assert.equal(x.formation,null);assert.equal(x.applicability,'conditional-on-formation');assert.ok(x.pressureRows.find(p=>p.pressureId==='visible:year').routes.some(r=>r.kind==='drain-and-supply'));
});
test('partial native scope remains unresolved',()=>{const x=run(['甲辰','丙子','辛丑','壬辰'],true);assert.ok(x.reviews.every(p=>p.formation===null&&p.conditionalPattern==='unresolved'&&p.patternPrediction===null));});
