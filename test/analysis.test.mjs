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
