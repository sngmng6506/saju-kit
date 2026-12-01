import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
import {compareFormationHypotheses as compare,reviewFormationComparison as review} from './formation-comparison.mjs';
const full={completeHour:true,competing:false};
const baseline={targetMonthPrincipal:true,bothOwnTargetPrincipals:false,targetSubstantialSlot:true,targetPressure:false,originalRetentionAnchor:false,allOriginalsWithoutSubstantialSlot:true,originalIndependentSupply:false};
test('target anchor and absence of observed competing retention support the positive hypothesis',()=>{
 const x=compare(baseline,full);assert.equal(x.prediction,'transformed');assert.equal(x.quality,null);assert.equal(x.actualTransformation,null);
});
test('own original principal and target absence support a separate negative hypothesis',()=>{
 const x=compare({...baseline,targetMonthPrincipal:false,targetSubstantialSlot:false,originalRetentionAnchor:true,allOriginalsWithoutSubstantialSlot:false},full);
 assert.equal(x.prediction,'not-transformed');assert.equal(x.opposition,true);
});
test('failed positive condition alone does not imply nonformation',()=>{
 for(const change of [{targetMonthPrincipal:false},{originalIndependentSupply:true},{targetPressure:true},{allOriginalsWithoutSubstantialSlot:false}]){
  assert.equal(compare({...baseline,...change},full).prediction,null);
 }
});
test('mixed target anchor and original retention without pressure stay unresolved',()=>{
 const x=compare({...baseline,originalRetentionAnchor:true,allOriginalsWithoutSubstantialSlot:false},full);
 assert.equal(x.prediction,null);assert.equal(x.support,false);assert.equal(x.opposition,false);
});
test('target pressure combined with original retention can oppose despite target support',()=>{
 const x=compare({...baseline,targetPressure:true,originalRetentionAnchor:true,allOriginalsWithoutSubstantialSlot:false},full);
 assert.equal(x.prediction,'not-transformed');assert.equal(x.targetAnchor,true);
});
test('unknown opposite argument, partial chart and allocation conflict block classification',()=>{
 assert.equal(compare({...baseline,originalRetentionAnchor:null,targetSubstantialSlot:null},full).prediction,null);
 assert.equal(compare(baseline,{...full,completeHour:false}).prediction,null);
 assert.equal(compare(baseline,{...full,competing:true}).prediction,null);
});
test('malformed evidence cannot be coerced into boolean facts',()=>{
 assert.throws(()=>compare({...baseline,targetPressure:'false'},full));
 assert.throws(()=>compare(baseline,{completeHour:true}));
});
const run=(pillars,partial=false)=>{
 const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;
 const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.decisionAuthority,false);return r;
};
test('same-target original is not counted as an opposing original',()=>{
 const r=run(['甲寅','丁丑','甲戌','己巳']);
 const c=r.reviews.find(x=>x.candidateId==='day:hour');
 assert.equal(c.target,'earth');assert.equal(c.participants.find(p=>p.element==='earth').sharesTargetElement,true);
 assert.equal(c.participants.find(p=>p.element==='wood').sharesTargetElement,false);
 assert.ok(c.observations.allOriginalsWithoutSubstantialSlot.refs.includes('visible:day'));
 assert.ok(!c.observations.allOriginalsWithoutSubstantialSlot.refs.includes('visible:hour'));
});
test('native target and original observations are bound to occurrence and slot IDs',()=>{
 const r=run(['甲辰','丁卯','壬辰','乙卯']);const c=r.reviews.find(x=>x.candidateId==='month:day');
 assert.equal(c.target,'wood');assert.ok(c.targetEnvironment.slotIds.includes('hidden:month:을'));
 assert.ok(c.participants.every(p=>p.nativeFactRefs.length>0&&p.actualRetention===null));
 assert.ok(c.targetEnvironment.monthClauses.length>0);
 assert.equal(c.targetEnvironment.actualTargetEffect,null);
});
test('partial chart retains observations but never a categorical hypothesis',()=>{
 const r=run(['甲辰','丁卯','壬辰','乙卯'],true);
 assert.ok(r.reviews.length);assert.ok(r.reviews.every(c=>c.comparison.prediction===null));
 assert.ok(r.reviews.every(c=>['targetMonthPrincipal','targetSubstantialSlot','targetPressure','originalRetentionAnchor','originalIndependentSupply'].every(k=>c.observations[k].state!==false)));
});
test('exposed corpora are audited without treating group labels as individual truth',()=>{
 const rows=[];
 for(const d of [loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()])for(const c of d.cases){
  const r=run(c.pillars),label=c.sourceReading??c;
  const eligible=label.scope==='candidate'&&label.certainty==='explicit'&&label.formation!==null&&c.candidateIds.length===1&&!c.exclusion;
  const p=r.reviews.find(x=>x.candidateId===c.candidateIds[0]);
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  rows.push({id:c.id,eligible,reference:eligible?label.formation:null,prediction:eligible?p.comparison.prediction:null,
   hypotheses:r.reviews.map(x=>({candidateId:x.candidateId,observations:Object.fromEntries(Object.entries(x.observations).map(([k,v])=>[k,v.state])),support:x.comparison.support,opposition:x.comparison.opposition,prediction:x.comparison.prediction,blocked:x.comparison.blocked}))});
 }
 console.log('FORMATION_COMPARISON_EXPOSED '+JSON.stringify(rows));
 assert.equal(rows.length,37);
});
