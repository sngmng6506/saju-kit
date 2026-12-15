import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy:COMPREHENSIVE_CHART_VERSION,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2087,m:6,d:13,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('ordinary and huaqi candidates retain independent readings without global selection',()=>{
 const result=analyzeComprehensiveChart({...input,includeParallelFormationReview:true});
 const r=result.modules.parallelFormationReview;
 assert.equal(r.status,'diagnostic');
 assert.equal(r.selectionAuthority,false);
 assert.equal(r.selectedCandidateId,null);
 const ordinary=r.candidates.filter(c=>c.kind==='ordinary');
 const special=r.candidates.find(c=>c.family==='huaqi');
 assert.ok(ordinary.length>0);
 assert.ok(special);
 assert.ok(ordinary.every(c=>Array.isArray(c.formationRoutes)&&Array.isArray(c.damageRoutes)&&Array.isArray(c.rescueRoutes)));
 assert.ok(r.pairs.some(p=>p.modelReviewRequired));
 assert.equal(r.directionalCoexistence.actualCompatibility,null);
 assert.equal(r.directionalCoexistence.enumeratedAssignments,32);
 const native=r.nativeFormationEvidence;
 assert.equal(native.actualFormation,null);
 assert.equal(native.allocationCoexistence.actualCompatibility,null);
 assert.equal(native.conditions.length,r.candidates.length);
 assert.equal(native.allocationEvidence.length,r.candidates.length);
 const h=native.conditions.find(c=>c.candidateId===special.id);
 assert.equal(h.h7Status,'not-evaluated');
 assert.ok(h.scopeObligations.length>0);
 assert.ok(native.conditions.filter(c=>c.source==='native-conditional-outcome').every(c=>c.decisionBlockers&&c.actualFormation===null));
 const pair=native.allocationEvidence.find(c=>c.id===special.id);
 assert.equal(pair.modeled,true);
 assert.deepEqual(new Set(pair.plans[0].partnerPairs[0]),new Set(['visible:month','visible:day']));
 assert.ok(r.frames[0].candidates.some(c=>c.arrivals.length>0));
 assert.ok(r.pairs.every(p=>p.actualCompatibility===null&&!p.confirmedIncompatible));
 assert.ok(r.candidates.every(c=>c.actualFormation===null&&c.selectedUse===null));
 assert.equal(r.frames.length,1);
 assert.ok(r.frames[0].candidates.every(c=>c.actualTransition===null&&c.arrivals.every(a=>a.effective===null)));
 assert.ok(r.classicalObservations.some(c=>c.id==='gang-hwi-sang-yeong'));
 const legacy=analyzeComprehensiveChart(input);
 assert.equal(legacy.modules.parallelFormationReview,undefined);
 const {parallelFormationReview,...modules}=result.modules;
 assert.deepEqual(modules,legacy.modules);
});
test('provisional birth does not expose speculative candidate readings',()=>{
 const r=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',includeParallelFormationReview:true}).modules.parallelFormationReview;
 assert.equal(r.status,'restricted');
 assert.deepEqual(r.candidates,[]);
 assert.deepEqual(r.frames,[]);
 assert.equal(r.directionalCoexistence,null);
 assert.equal(r.nativeFormationEvidence,null);
});
test('option must be boolean',()=>{
 assert.throws(()=>analyzeComprehensiveChart({...input,includeParallelFormationReview:'true'}));
});

test('native allocation evidence and legacy isolation across 24 varied synthetic charts',()=>{
 let modeledOrdinary=0,modeledHuaqi=0;
 for(let i=0;i<24;i++){
  const b={...input,birth:{y:1990+i,m:(i*5)%12+1,d:(i*7)%27+1,hh:(i*3)%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'},targets:undefined};
  const result=analyzeComprehensiveChart({...b,includeParallelFormationReview:true});
  const r=result.modules.parallelFormationReview,n=r.nativeFormationEvidence;
  assert.equal(r.status,'diagnostic');
  assert.deepEqual(n.conditions.map(c=>c.candidateId),r.candidates.map(c=>c.id));
  assert.deepEqual(n.allocationEvidence.map(c=>c.id),r.candidates.map(c=>c.id));
  assert.ok(n.conditions.every(c=>c.actualFormation===null));
  assert.ok(n.allocationCoexistence.subsets.every(s=>s.actualCompatibility===null));
  for(const a of n.allocationEvidence.filter(a=>a.modeled)){
   if(a.source==='native-observed-allocation-review'&&a.plans.length)modeledOrdinary++;
   if(a.source==='native-day-pair-if-transformation-assumed')modeledHuaqi++;
   for(const p of a.plans)assert.equal(p.actualEffect,null);
  }
  const {parallelFormationReview,...other}=result.modules;
  assert.deepEqual(other,analyzeComprehensiveChart(b).modules);
 }
 assert.ok(modeledOrdinary>0);
 assert.ok(modeledHuaqi>0);
});
