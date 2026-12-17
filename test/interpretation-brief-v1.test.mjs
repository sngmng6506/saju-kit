import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart as full,analyzeInterpretationBrief as brief,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy,birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2025,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],includeTouqingReview:true};
const r=full({...input,includeInterpretationBrief:true}),b=r.modules.interpretationBrief;
const resolve=(p)=>p.split('/').slice(1).reduce((v,k)=>v?.[k],r);
test('primary classification, alternate hypotheses, surface and hidden remain distinct',()=>{
 assert.deepEqual(b.natal.primaryHypothesisIds,['ordinary-family:killing']);
 assert.ok(b.natal.hypotheses.some(x=>x.kind==='special'));
 assert.ok(b.natal.surface.some(x=>x.name==='상관패인'));
 assert.ok(b.natal.latent.some(x=>x.name==='식신제살'));
 assert.equal(b.natal.hourSingle.surfaceEight.elementUnique,true);
 assert.equal(b.natal.hourSingle.expandedOccurrences.elementUnique,false);
 assert.equal(b.natal.strength.direction,null);
 assert.equal(b.selectionAuthority,false); assert.equal(b.actualOutcome,null);
});
test('temporal groups preserve exact arrival and layer identity and kinds; examples trace back',()=>{
 const frame=b.frames[0];assert.ok(frame.arrivals.some(x=>x.arrivalId==='transit:daeun:visible'));
 assert.ok(frame.touqing.projections.items.length);
 for(const v of frame.variants){
  const source=resolve(v.sourcePointer);assert.equal(v.routeWitnessCount,source.ordinaryRoutes.length);
  for(const group of Object.values(v.routeGroups))for(const x of group.items){
   const native=resolve(x.examplePointer);assert.ok(native);
   for(const k of ['kind','ruleId','routeType','arrivalIds','requiredTransitLayers'])assert.deepEqual(native[k],x[k]);
   assert.ok(x.witnessCount>=1);assert.equal(x.actualEffect,null);
  }
 }
 assert.ok(frame.variants.some(x=>x.specialConditions.length));
});
test('opt-in and standalone; invalid explicit dependencies; restricted',()=>{
 const old=full({...input,includeInterpretationConditionSensitivity:true,includeInterpretationContext:true});
 const {interpretationBrief,...rest}=r.modules;
 assert.deepEqual(rest,old.modules);assert.deepEqual(brief(input),b);
 assert.throws(()=>brief({...input,includeInterpretationContext:false}));
 assert.throws(()=>full({...input,includeInterpretationBrief:'true'}));
 const restricted=brief({...input,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');assert.equal(restricted.natal,null);assert.deepEqual(restricted.frames,[]);
});
test('diverse chart byte reduction and candidate preservation',()=>{
 const results=[];
 for(let i=0;i<24;i++){
  const x=full({policy,birth:{y:1980+i,m:i%12+1,d:3+i%25,hh:i%23,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:i%2?'여':'남',...(i%2?{targets:input.targets}:{}),includeInterpretationBrief:true});
  const q=x.modules.interpretationBrief;
  assert.equal(q.natal?.hypotheses.length,x.modules.interpretationScenarios.hypotheses.length);
  assert.deepEqual(q.natal?.primaryHypothesisIds,x.modules.interpretationScenarios.primaryHypothesisIds);
  assert.equal(q.frames.length,i%2);
  delete x.modules.interpretationBrief; delete x.moduleStatuses.interpretationBrief;
  const ratio=Buffer.byteLength(JSON.stringify(q))/Buffer.byteLength(JSON.stringify(x));
  assert.ok(ratio<0.5,`chart ${i}: ${ratio}`);results.push(ratio);
 }
 console.log('V16 byte reductions', {min:1-Math.max(...results),max:1-Math.min(...results),mean:1-results.reduce((a,b)=>a+b,0)/results.length});
});
