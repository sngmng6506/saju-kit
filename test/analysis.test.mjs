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
 assert.throws(()=>analyzeSaju({birth:{...birth,hh:23}}),{code:'day-boundary'});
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

test('all seven facade modules match individual requests without changing caller input',()=>{
 const modules=['natal','strength','pattern','usefulElement','transit','temporal','shinsal'];
 const input={birth,birthBasis:basis,gender:'남',transit:{fromYear:2026,toYear:2026},temporal:{target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}};
 const before=structuredClone(input);
 const combined=analyzeSaju({...input,modules:[...modules].reverse()});
 assert.deepEqual(Object.keys(combined.modules),modules);
 assert.deepEqual(combined.metadata.requestedModules,modules);
 assert.equal(combined.metadata.selectionAuthority,false);
 for(const name of modules){
  const single=analyzeSaju({...input,modules:[name]});
  assert.deepEqual(combined.chart,single.chart,name+' chart');
  assert.deepEqual(combined.modules[name],single.modules[name],name+' envelope');
 }
 assert.deepEqual(input,before);
});
test('combined neutral and interpretive modules preserve partial and provisional scopes',()=>{
 const modules=['natal','strength','pattern','usefulElement','temporal','shinsal'];
 const temporal={target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}};
 for(const [b,birthBasis] of [[{y:2000,m:2,d:9},basis],[birth,'provisional-chart']]){
  const input={birth:b,birthBasis,modules,gender:'남',temporal};
  const r=analyzeSaju(input);
  assert.equal(r.modules.strength.result.direction,null);
  assert.equal(r.modules.usefulElement.result.usefulElement,null);
  assert.equal(r.modules.pattern.result.decisionReview.selectionAuthority,false);
  if(birthBasis==='provisional-chart'){
   assert.equal(r.modules.temporal.status,'unavailable');
   assert.equal(r.modules.temporal.result.observations,null);
   assert.equal(r.modules.shinsal.status,'unavailable');
   assert.deepEqual(r.modules.shinsal.result.observations,[]);
  }else{
   assert.equal(r.modules.natal.status,'partial');
   assert.equal(r.modules.temporal.status,'partial');
   assert.equal(r.modules.temporal.result.daeun.band,null);
   assert.equal(r.modules.shinsal.status,'partial');
   assert.deepEqual(r.modules.shinsal.result.missingPositions,['hour']);
  }
  for(const name of ['temporal','shinsal'])assert.deepEqual(r.modules[name],analyzeSaju({...input,modules:[name]}).modules[name]);
 }
});
