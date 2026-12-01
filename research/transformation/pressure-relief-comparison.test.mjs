import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
import {assessPressureRoutes as assess,reviewPressureReliefComparison as review} from './pressure-relief-comparison.mjs';
const full={completeHour:true};
const a=(id,...resources)=>({id,resources,actualRelief:null});
const p=(id,alternatives,kind='direct-control')=>({id,kind,alternatives});
test('empty complete restricted inventory is not actual safety',()=>{const x=assess([],full);assert.equal(x.comparisonPressure,false);assert.equal(x.actualInjury,null);assert.equal(x.actualRelief,null);});
test('no modeled route keeps structural pressure without asserting injury',()=>{const x=assess([p('one',[])],full);assert.equal(x.comparisonPressure,true);assert.deepEqual(x.withoutRoute,['one']);assert.equal(x.actualInjury,null);});
test('possible protection or mediation never clears observed pressure',()=>{const x=assess([p('one',[a('route','actor:A','branch:X')])],full);assert.equal(x.comparisonPressure,null);assert.equal(x.jointPossible,true);assert.equal(x.selectedRoutes,null);});
test('shared resource prevents exclusive joint assignment',()=>{const x=assess([p('one',[a('r1','branch:X')]),p('two',[a('r2','branch:X')])],full);assert.equal(x.jointPossible,false);assert.equal(x.routeState,'exclusive-resource-conflict');assert.equal(x.comparisonPressure,null);assert.equal(x.sharedResources.length,1);});
test('alternative paths can avoid resource overlap without selecting one',()=>{const x=assess([p('one',[a('r1','branch:X'),a('r2','branch:Y')]),p('two',[a('r3','branch:X')],'clash-exposed-root')],full);assert.equal(x.jointPossible,true);assert.equal(x.selectedRoutes,null);});
test('a shared helper cannot be used twice via different roots',()=>{const x=assess([p('one',[a('r1','actor:A','branch:X')]),p('two',[a('r2','actor:A','branch:Y')])],full);assert.equal(x.jointPossible,false);});
test('partial inventory cannot establish route absence or sufficiency',()=>{for(const ps of [[],[p('one',[])],[p('one',[a('r1','branch:X')])]]){const x=assess(ps,{completeHour:false});assert.equal(x.comparisonPressure,null);assert.equal(x.jointPossible,null);}});
test('duplicate routes and asserted effects are rejected',()=>{assert.throws(()=>assess([p('one',[a('r','x')]),p('two',[a('r','y')])],full));assert.throws(()=>assess([p('one',[{...a('r','x'),actualRelief:true}])],full));});
const run=(pillars,partial=false)=>{const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.actualTransformation,null);return r;};
test('partial native chart cannot produce categorical comparison',()=>{const r=run(['甲辰','丁卯','壬辰','乙卯'],true);assert.ok(r.reviews.length);assert.ok(r.reviews.every(x=>x.comparison.prediction===null&&x.assessment.comparisonPressure===null));});
test('all exposed native charts preserve pressure provenance and scope',()=>{
 const rows=[];
 for(const d of [loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()])for(const c of d.cases){
  const r=run(c.pillars),label=c.sourceReading??c,eligible=label.scope==='candidate'&&label.certainty==='explicit'&&label.formation!==null&&c.candidateIds.length===1&&!c.exclusion;
  const x=r.reviews.find(y=>y.candidateId===c.candidateIds[0]);
  if(eligible){assert.ok(x);assert.equal(x.target,c.target);}
  for(const y of r.reviews){
   assert.equal(y.originalPressure.state,Boolean(y.pressures.length));assert.equal(y.assessment.actualRelief,null);
   assert.ok(y.pressures.every(p=>p.actualInjury===null&&p.alternatives.every(a=>a.actualRelief===null)));
   if(y.assessment.comparisonPressure===null)assert.notEqual(y.comparison.prediction,'transformed');
  }
  rows.push({id:c.id,eligible,reference:eligible?label.formation:null,baseline:eligible?x.baseline.prediction:null,prediction:eligible?x.comparison.prediction:null,routeStates:r.reviews.map(y=>({candidateId:y.candidateId,state:y.assessment.routeState,pressureCount:y.pressures.length,sharedResources:y.assessment.sharedResources.length}))});
 }
 console.log('PRESSURE_RELIEF_EXPOSED '+JSON.stringify(rows));assert.equal(rows.length,37);
});
