import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSaju,getSaju,analyzeNatalStructure,analyzeNatalContext,analyzeNatalRelations,analyzeMultiaxisStrengthV4,analyzeUsefulElementSynthesis,analyzeUsefulElementTransitV4} from '../src/index.js';
import {buildOutcomeV10} from '../src/features/pattern/outcome-review-v10.js';
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const basis='verified-chart';
test('facade defaults to neutral natal and preserves exact calendar and observation contracts',()=>{
 const input={birth},before=JSON.stringify(input),r=analyzeSaju(input),saju=getSaju(birth);
 assert.deepEqual(r.chart,saju);
 assert.deepEqual(Object.keys(r.modules),['natal']);
 assert.deepEqual(r.modules.natal.result,{structure:analyzeNatalStructure({saju}),context:analyzeNatalContext({saju}),relations:analyzeNatalRelations({saju})});
 assert.equal(r.metadata.birthBasis,'provisional-chart');assert.equal(r.metadata.selectionAuthority,false);
 assert.equal(JSON.stringify(input),before);
});
test('invalid requests reject early and calendar errors remain explicit',()=>{
 for(const modules of [[],['natal','natal'],['unknown-module'],['__proto__'],Array(1),'natal'])assert.throws(()=>analyzeSaju({birth,modules}),{code:'analysis-modules'});
 assert.throws(()=>analyzeSaju({birth,modules:['strength']}),{code:'strength-birth-basis'});
 assert.throws(()=>analyzeSaju({birth,policy:'unknown'}),{code:'analysis-policy'});
 assert.throws(()=>analyzeSaju({birth:{...birth,hh:23,mm:30}}),{code:'day-boundary'});
 assert.throws(()=>analyzeSaju({birth,birthBasis:basis,modules:['transit'],gender:'남',transit:{fromYear:2026,toYear:2025}}),{code:'year-range'});
 assert.throws(()=>analyzeSaju({birth,birthBasis:basis,modules:['transit'],transit:{fromYear:2026,toYear:2026}}),{code:'gender'});
});
test('facade retains partial and provisional scope without fabricated results',()=>{
 const r=analyzeSaju({birth:{y:2000,m:2,d:9},birthBasis:basis,modules:['natal','strength']});
 assert.equal(r.metadata.completeHour,false);assert.equal(r.modules.natal.status,'partial');assert.equal(r.modules.strength.result.direction,null);
 const p=analyzeSaju({birth,birthBasis:'provisional-chart',modules:['strength','pattern','usefulElement']});
 assert.equal(p.modules.strength.result.direction,null);assert.equal(p.modules.usefulElement.result.usefulElement,null);
 assert.equal(p.modules.pattern.result.decisionReview.selectionAuthority,false);
});
test('combined policies match separate birth-aware calls and never depend on selection order',()=>{
 const r=analyzeSaju({birth,birthBasis:basis,modules:['usefulElement','pattern','strength']});
 const saju=r.chart,args={saju,birthBasis:basis},solarBirth={...birth,timezone:'Asia/Seoul',calendar:'solar'};
 assert.deepEqual(r.modules.strength.result,analyzeMultiaxisStrengthV4({...args,policy:'strength-multiaxis-v4'}));
 assert.deepEqual(r.modules.pattern.result,buildOutcomeV10({...args,policy:'pattern-outcome-decision-v10'},undefined,solarBirth).result);
 assert.deepEqual(r.modules.usefulElement.result,analyzeUsefulElementSynthesis({...args,birth:solarBirth,policy:'useful-element-synthesis-v1'}));
 assert.deepEqual(r.modules.pattern,analyzeSaju({birth,birthBasis:basis,modules:['pattern']}).modules.pattern);
 assert.deepEqual(r.metadata.requestedModules,['strength','pattern','usefulElement']);
 assert.equal(r.modules.usefulElement.result.selectionAuthority,false);
});
test('transit uses explicit annual range and normalized solar birth',()=>{
 const birth={y:2000,m:1,d:1,hh:12,mm:0,calendar:'lunar'},gender='남',transit={fromYear:2026,toYear:2026};
 const r=analyzeSaju({birth,birthBasis:basis,modules:['transit'],gender,transit});
 assert.deepEqual(r.modules.transit.result,analyzeUsefulElementTransitV4({saju:r.chart,birth:{...r.chart.solar,hh:12,mm:0,timezone:'Asia/Seoul',calendar:'solar'},birthBasis:basis,gender,...transit,policy:'useful-element-transit-v4',daeunPolicy:'movement-minute-v6'}));
});

const allModules=['natal','strength','pattern','usefulElement','transit','temporal','shinsal'];
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const request={birth,birthBasis:basis,gender:'남',transit:{fromYear:2026,toYear:2026},temporal:{target}};
test('all seven modules preserve independent envelopes and canonical order',()=>{
 const before=JSON.stringify(request);
 const combined=analyzeSaju({...request,modules:allModules});
 assert.deepEqual(Object.keys(combined.modules),allModules);
 assert.deepEqual(combined.metadata.requestedModules,allModules);
 assert.deepEqual(analyzeSaju({...request,modules:[...allModules].reverse()}),combined);
 for(const name of allModules){
  const single=analyzeSaju({...request,modules:[name]});
  assert.deepEqual(combined.modules[name],single.modules[name],name);
  assert.deepEqual(combined.chart,single.chart,name);
  assert.equal(combined.metadata.selectionAuthority,false);
 }
 assert.equal(JSON.stringify(request),before);
});
test('equivalent lunar and solar births preserve all module outputs',()=>{
 const lunarBirth={y:2000,m:1,d:1,hh:12,mm:0,calendar:'lunar'};
 const lunar=analyzeSaju({...request,birth:lunarBirth,modules:allModules});
 const solar=analyzeSaju({...request,birth:{...lunar.chart.solar,hh:12,mm:0},modules:allModules});
 assert.deepEqual(lunar,solar);
});
test('missing hour or provisional birth never acquires decision authority in combined requests',()=>{
 for(const [b,bb] of [[{y:2000,m:2,d:9},basis],[birth,'provisional-chart']]){
  const r=analyzeSaju({...request,birth:b,birthBasis:bb,modules:allModules});
  assert.equal(r.metadata.selectionAuthority,false);
  assert.equal(r.modules.strength.result.direction,null);
  assert.equal(r.modules.pattern.result.selectedPattern,null);
  assert.equal(r.modules.usefulElement.result.usefulElement,null);
  assert.equal(r.modules.temporal.result.effectsConfirmed,false);
  assert.equal(r.modules.temporal.result.daeun.band,null);
  assert.equal(r.modules.shinsal.result.effectsConfirmed,false);
  if(bb==='provisional-chart'){
   assert.equal(r.modules.temporal.result.observations,null);
   assert.deepEqual(r.modules.shinsal.result.observations,[]);
   assert.ok(r.limitations.includes('provisional-chart'));
  }else{
   assert.equal(r.chart.pillars.hour,null);
   assert.equal(r.modules.natal.status,'partial');
   assert.ok(r.modules.shinsal.result.observations.every(o=>o.target.position!=='hour'));
   assert.ok(r.limitations.includes('missing-or-unsupported-hour'));
  }
 }
});

test('uncertain birth period remains visible to birth-aware modules in combined and separate requests',()=>{
 const b={y:2041,m:6,d:21,hh:8,mm:35,period:{start:[8,0],end:[8,59]}};
 const request={birth:b,birthBasis:basis,gender:'남',transit:{fromYear:2055,toYear:2055},
  temporal:{policy:'temporal-context-v2',target:{y:2055,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}};
 const modules=['pattern','usefulElement','transit','temporal'];
 const before=JSON.stringify(request),r=analyzeSaju({...request,modules});
 const monthCommand=r.modules.pattern.result.efficacyReview.mechanismReview.monthCommandReview;
 assert.equal(monthCommand.status,'unresolved');assert.equal(monthCommand.reason,'birth-period');
 const timing=r.modules.usefulElement.result.climateTiming.calendar;
 assert.equal(timing.status,'unresolved');assert.equal(timing.reason,'birth-period');
 assert.ok(timing.conditions.every(c=>c.matched===null));
 assert.equal(r.modules.transit.status,'unavailable');assert.equal(r.modules.transit.result.reason,'missing-exact-birth-time');
 assert.equal(r.modules.temporal.result.daeun.reason,'uncertain-birth-clock');
 const solarBirth={...b,calendar:'solar',timezone:'Asia/Seoul'},args={saju:r.chart,birthBasis:basis};
 assert.deepEqual(r.modules.pattern.result,buildOutcomeV10({...args,policy:'pattern-outcome-decision-v10'},undefined,solarBirth).result);
 assert.deepEqual(r.modules.usefulElement.result,analyzeUsefulElementSynthesis({...args,birth:solarBirth,policy:'useful-element-synthesis-v1'}));
 assert.deepEqual(r.modules.transit.result,analyzeUsefulElementTransitV4({...args,birth:solarBirth,gender:request.gender,...request.transit,policy:'useful-element-transit-v4',daeunPolicy:'movement-minute-v6'}));
 for(const name of modules)assert.deepEqual(r.modules[name],analyzeSaju({...request,modules:[name]}).modules[name]);
 assert.equal(JSON.stringify(request),before);
 // The legacy temporal v1 projection remains unchanged.
 const legacy={...request,modules:['temporal'],temporal:{target:request.temporal.target}};
 const {period,...exact}=b;
 assert.deepEqual(analyzeSaju(legacy),analyzeSaju({...legacy,birth:exact}));
});
