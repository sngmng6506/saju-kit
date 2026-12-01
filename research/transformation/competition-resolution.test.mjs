import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewPairAllocation} from './pair-allocation.mjs';
import {resolveCompetitionHypothesis as resolve,reviewCompetitionResolution as review} from './competition-resolution.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
const full={completeHour:true};
const sep=reviewPairAllocation(['경','을','계','을']).groups[0];
const near=reviewPairAllocation(['병','병','신','병']).groups[0];
const facts=(g,overrides={})=>g.candidateIds.map(id=>({candidateId:id,support:false,opposition:false,...overrides[id]}));
const result=(g,o,scope=full)=>resolve(g,facts(g,o),scope);
const row=(r,id)=>r.candidates.find(c=>c.candidateId===id);
test('separation without positive formation evidence never selects a pair',()=>{const r=result(sep,{});assert.ok(r.candidates.every(c=>c.formation===null));assert.equal(r.selectedAllocation,null);});
test('adjacent positive motif plus separated refuted rival permits a research prediction',()=>{const r=result(sep,{'year:month':{support:true}});assert.equal(row(r,'year:month').formation,'transformed');assert.equal(row(r,'year:hour').formation,null);assert.equal(r.groupPrediction.formation,'transformed');assert.deepEqual(r.feasibleAllocations,[['year:month']]);assert.equal(r.selectedAllocation,null);});
test('separated unknown or supported rival remains open',()=>{for(const support of [null,true]){const r=result(sep,{'year:month':{support:true},'year:hour':{support}});assert.equal(row(r,'year:month').formation,null);assert.equal(r.groupPrediction.formation,null);}});
test('bilateral adjacent competition cannot be resolved by adjacency alone',()=>{const r=result(near,{'month:day':{support:true}});assert.equal(row(r,'month:day').formation,null);});
test('independent negative motifs may screen adjacent rivals',()=>{const r=result(near,Object.fromEntries(near.candidateIds.map(id=>[id,id==='month:day'?{support:true}:{opposition:true}])));assert.equal(row(r,'month:day').formation,'transformed');assert.equal(r.groupPrediction.formation,'transformed');});
test('all negative motifs imply existential group negative under hypothesis',()=>{const r=result(near,Object.fromEntries(near.candidateIds.map(id=>[id,{opposition:true}])));assert.equal(r.groupPrediction.formation,'not-transformed');assert.deepEqual(r.feasibleAllocations,[[]]);});
test('partial scope and conflicting local evidence do not classify',()=>{assert.ok(result(sep,{'year:month':{support:true}},{completeHour:false}).candidates.every(c=>c.formation===null));assert.equal(row(result(sep,{'year:month':{support:true,opposition:true}}),'year:month').formation,null);});
test('missing, duplicated and invalid local evidence rejected',()=>{const f=facts(sep);assert.throws(()=>resolve(sep,f.slice(1),full));assert.throws(()=>resolve(sep,[...f,f[0]],full));assert.throws(()=>resolve(sep,[{...f[0],support:'true'},f[1]],full));});
test('native corpus replay retains scope, separates group and candidate labels',()=>{
 const rows=[];
 for(const d of [loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()])for(const c of d.cases){
  const saju=chartFromReference(c.pillars),before=structuredClone(saju),r=review({saju}),label=c.sourceReading??c;
  assert.deepEqual(saju,before);assert.equal(r.status,'diagnostic',JSON.stringify(r.issues));
  assert.ok(r.reviews.every(x=>x.actualTransformation===null&&x.decisionAuthority===false&&x.prediction.quality===null));
  assert.ok(r.groups.every(g=>g.selectedAllocation===null));
  const eligible=label.certainty==='explicit'&&label.formation!==null&&!c.exclusion;
  const p=label.scope==='candidate'&&c.candidateIds.length===1?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  const g=label.scope==='pair-group'?r.groups.find(x=>x.candidateIds.length===c.candidateIds.length&&x.candidateIds.every(id=>c.candidateIds.includes(id))):null;
  const comparable=eligible&&!!(p||g);
  rows.push({id:c.id,scope:label.scope,eligible:comparable,reference:comparable?label.formation:null,prediction:comparable?(p?p.prediction.formation:g.groupPrediction.formation):null,baseline:p?.baseline??null,contested:r.groups.filter(x=>x.candidateIds.length>1).map(x=>({ids:x.candidateIds,formation:x.groupPrediction.formation,reasons:x.candidates.map(y=>y.reason)}))});
 }
 console.log('COMPETITION_RESOLUTION_EXPOSED '+JSON.stringify(rows));assert.equal(rows.length,37);
});
test('partial native chart never classifies',()=>{const saju=chartFromReference(['庚申','乙酉','癸未','乙卯']);saju.pillars.hour=null;const r=review({saju});assert.equal(r.status,'partial');assert.ok(r.reviews.every(x=>x.prediction.formation===null));});
