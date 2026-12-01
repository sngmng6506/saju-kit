import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewPairAllocation} from './pair-allocation.mjs';
import {predictOperationalTransformationV2 as v2} from './operational-policy-v2.mjs';
import {predictOperationalTransformationV3 as v3,reconcileIntegratedPredictions as reconcile,reconcileIntegratedGroup as group} from './operational-policy-v3.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
const full={completeHour:true};
const claim=(id,axis,value,scope='categorical')=>({id,sourceId:id,axis,value,scope});
test('unknown structural evidence does not erase a textual prediction',()=>{const x=reconcile([claim('a','formation','transformed'),claim('b','formation',null)],full);assert.equal(x.formation,'transformed');});
test('opposite structural claim creates conflict not priority or majority',()=>{const x=reconcile([claim('a','formation','transformed'),claim('b','formation','transformed'),claim('c','formation','not-transformed')],full);assert.equal(x.formation,null);assert.equal(x.formationConflict,true);});
test('quality conflict does not erase formation',()=>{const x=reconcile([claim('a','formation','transformed'),claim('b','quality','genuine'),claim('c','quality','jiahua')],full);assert.equal(x.formation,'transformed');assert.equal(x.quality,null);assert.equal(x.qualityConflict,true);});
test('jiahua is not positive formation evidence',()=>{const x=reconcile([claim('a','quality','jiahua')],full);assert.equal(x.quality,'jiahua');assert.equal(x.formation,null);});
test('genuine without compatible formation is withheld with provenance',()=>{const x=reconcile([claim('a','quality','genuine'),claim('b','formation','not-transformed')],full);assert.equal(x.quality,null);assert.equal(x.rawQuality,'genuine');assert.equal(x.crossAxisTension,true);});
test('conditional quality motif never becomes categorical',()=>{const x=reconcile([claim('a','formation','transformed'),claim('b','quality','jiahua','conditional')],full);assert.equal(x.quality,null);});
test('partial and malformed claims fail closed',()=>{assert.equal(reconcile([claim('a','formation','transformed')],{completeHour:false}).formation,null);assert.throws(()=>reconcile([claim('a','quality','transformed')],full));assert.throws(()=>reconcile([claim('a','quality','genuine'),claim('a','quality','jiahua')],full));});
const g=reviewPairAllocation(['경','을','계','을']).groups[0];
const row=(candidateId,formation,quality=null)=>({candidateId,prediction:{formation,quality}});
test('shared positive candidates both abstain without turning either negative',()=>{const x=group(g,g.candidateIds.map(id=>row(id,'transformed','genuine')),full);assert.equal(x.formation,null);assert.equal(x.allocationConflict,true);assert.ok(x.candidates.every(c=>c.prediction.formation===null&&c.prediction.quality===null));});
test('existential group positive never asserts a selected allocation',()=>{const x=group(g,[row('year:month','transformed'),row('year:hour',null)],full);assert.equal(x.formation,'transformed');assert.equal(x.selectedAllocation,null);assert.equal(x.selectedCandidateId,null);assert.deepEqual(x.feasibleAllocations,[['year:month']]);});
test('group negative requires every candidate negative',()=>{assert.equal(group(g,[row('year:month','not-transformed'),row('year:hour',null)],full).formation,null);assert.equal(group(g,g.candidateIds.map(id=>row(id,'not-transformed')),full).formation,'not-transformed');});
const run=(pillars,partial=false)=>{const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=v3({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.actualTransformation,null);assert.equal(r.decisionAuthority,false);return r;};
test('F05 formation retained but source quality disagreement abstains',()=>{const r=run(['甲辰','丁卯','壬辰','辛亥']).reviews.find(c=>c.candidateId==='month:day');assert.equal(r.prediction.formation,'transformed');assert.equal(r.prediction.quality,null);assert.equal(r.resolution.qualityConflict,true);assert.equal(r.previousPrediction.quality,'genuine');});
test('partial native chart yields no categorical result',()=>{const r=run(['甲辰','丁卯','壬辰','辛亥'],true);assert.ok(r.reviews.every(x=>x.prediction.formation===null&&x.prediction.quality===null));});
test('v3 exposed replay preserves v2 provenance and separate evaluation scopes',()=>{
 const rows=[];
 for(const d of [loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()])for(const c of d.cases){
  const r=run(c.pillars),old=v2({saju:chartFromReference(c.pillars)}),l=c.sourceReading??c;
  assert.ok(r.reviews.every(x=>x.actualTransformation===null&&x.actualQuality===null&&x.decisionAuthority===false));
  for(const x of r.reviews){const p=old.reviews.find(y=>y.candidateId===x.candidateId);assert.deepEqual(x.previousPrediction,p.prediction);
   for(const a of p.readings){const f=x.claims.find(z=>z.id==='v2:'+a.sourceId+':formation');assert.equal(f.value,a.formation);assert.deepEqual(f.refs,a.refs);}}
  const p=l.scope==='candidate'&&c.candidateIds.length===1?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  const g=l.scope==='pair-group'?r.candidateGroups.find(x=>x.candidateIds.length===c.candidateIds.length&&x.candidateIds.every(id=>c.candidateIds.includes(id))):null;
  const eligible=l.certainty==='explicit'&&!c.exclusion&&!!(p||g);
  if(eligible&&p)assert.equal(p.target,c.target);
  if(eligible&&g)assert.equal(g.target,c.target);
  rows.push({id:c.id,scope:l.scope,eligible,reference:{formation:eligible?l.formation:null,quality:eligible?l.quality:null},prediction:eligible?(p?p.prediction:{formation:g.formation,quality:g.quality}):null,previous:p?.previousPrediction??null,formationConflict:p?.resolution.formationConflict??null,qualityConflict:p?.resolution.qualityConflict??null});
 }
 const metric=(scope,axis)=>{const e=rows.filter(r=>r.eligible&&r.scope===scope&&r.reference[axis]!==null),p=e.filter(r=>r.prediction?.[axis]!=null),agreed=p.filter(r=>r.prediction[axis]===r.reference[axis]).length;return {eligible:e.length,predicted:p.length,agreed,disagreed:p.length-agreed,abstained:e.length-p.length,coverage:e.length?p.length/e.length:null};};
 console.log('OPERATIONAL_V3_EXPOSED '+JSON.stringify({rows,metrics:Object.fromEntries(['candidate','pair-group'].map(s=>[s,{formation:metric(s,'formation'),quality:metric(s,'quality')}]))}));
 assert.equal(rows.length,37);
});
