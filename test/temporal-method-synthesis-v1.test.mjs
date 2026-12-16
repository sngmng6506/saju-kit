import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남'};
const targets=[2085,2087,2088].map(y=>({y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
const r=analyzeComprehensiveChart({...input,targets,includeTemporalMethodSynthesis:true,includeInterpretationContext:true});
const m=r.modules.temporalMethodSynthesis,f=m.frames[0];
const read=p=>p.split('/').slice(1).reduce((x,k)=>x[k],r);
function review(candidate,direction,arrival,frame=f){
 const i=m.scenarios.findIndex(s=>s.candidateId===candidate&&s.assumedDirection===direction);
 return frame.scenarioReviews[i].arrivalReviews.find(x=>x.arrivalId===arrival);
}
test('2085 wealth-killing vs conditional balance, exact climate does not substitute same-element stem',()=>{
 const a=f.arrivals.find(a=>a.arrivalId==='transit:seun:visible');
 assert.equal(a.stem,'을');
 assert.ok(a.climate.some(c=>c.groupId==='alternative:1'&&c.match==='same-element-other-stem'));
 assert.ok(!a.climate.some(c=>c.match==='exact-stem'));
 const strong=review('principal:정','strong',a.arrivalId),weak=review('principal:정','weak',a.arrivalId);
 assert.equal(strong.balanceMembership,'candidate');assert.equal(weak.balanceMembership,'outside-candidates');
 const x=strong.layerSetReviews.find(x=>x.requiredTransitLayers.join()==='seun');
 assert.ok(x.damageIndices.some(i=>f.routeReviews[i].ruleId==='killing-wealth'));
 assert.ok(x.reviewReasons.includes('pattern-damage-vs-conditional-balance-candidate'));
 assert.ok(!weak.layerSetReviews.some(x=>x.reviewReasons.includes('pattern-damage-vs-conditional-balance-candidate')));
 assert.equal(x.actualConflict,null);
 assert.ok(a.bodyUse.views.some(v=>v.referencePosition==='day'&&v.role==='wealth'&&v.actualUse===null));
});
test('native route pointers, arrival identity, joint layer scope, hidden arrivals and body references retained',()=>{
 for(const frame of m.frames){
  for(const a of frame.arrivals){
   assert.equal(read(a.sourcePointer).id,a.arrivalId);
   for(const c of a.climate)assert.equal(read(c.sourcePointer).id,c.groupId);
   if(a.layer==='hidden')assert.deepEqual(a.bodyUse,{status:'hidden-arrival-not-modeled',views:[]});
   for(const v of a.bodyUse.views){assert.equal(read(v.sourcePointer).actorId,a.arrivalId);for(const s of v.useScenarios)assert.equal(read(s.sourcePointer).actorId,a.arrivalId);}
  }
  for(const route of frame.routeReviews){
   const row=read(route.sourcePointer);assert.equal(row.evidence.candidateId,route.candidateId);
   assert.deepEqual(route.requiredTransitLayers,row.evidence.requiredTransitLayers);
   for(const l of route.links){
    const a=frame.arrivals.find(a=>a.arrivalId===l.arrivalId);
    assert.ok(route.requiredTransitLayers.includes(a.transitLayer));
    if(route.routeType==='new-structural-witness')assert.equal(a.layer,'visible');
    else for(const s of l.signals){const native=row.evidence.signals[s.signalIndex];assert.equal(native.arrival.stem,a.stem);assert.equal(native.arrival.role??null,a.hiddenRole);assert.equal(native.direction,s.direction);}
   }
  }
  for(const s of frame.scenarioReviews)for(const a of s.arrivalReviews)for(const l of a.layerSetReviews){
   for(const i of l.routeIndices)assert.deepEqual([...frame.routeReviews[i].requiredTransitLayers].sort(),[...l.requiredTransitLayers].sort());
  }
 }
 assert.ok(m.frames[2].routeReviews.some(x=>x.requiredTransitLayers.length>1));
});
test('unsupported alternatives retain no coverage; no default change or selection',()=>{
 const i=m.scenarios.findIndex(s=>s.candidateId==='projected:병');
 assert.equal(f.scenarioReviews[i].patternCoverage,'candidate-native-temporal-coverage-unavailable');
 assert.ok(f.scenarioReviews[i].arrivalReviews.every(x=>!x.layerSetReviews.length));
 assert.equal(m.selectedMethod,null);assert.equal(m.selectedElement,null);
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/temporalMethodSynthesis'));
 const baseline=analyzeComprehensiveChart({...input,targets});
 assert.equal(baseline.modules.temporalMethodSynthesis,undefined);assert.equal(baseline.modules.bodyUseTransition,undefined);
 assert.deepEqual(baseline.modules.unified,r.modules.unified);
});
test('restricted, no-target, invalid option',()=>{
 assert.equal(analyzeComprehensiveChart({...input,includeTemporalMethodSynthesis:true}).modules.temporalMethodSynthesis.status,'no-targets');
 assert.deepEqual(analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',targets,includeTemporalMethodSynthesis:true}).modules.temporalMethodSynthesis.frames,[]);
 assert.throws(()=>analyzeComprehensiveChart({...input,targets,includeTemporalMethodSynthesis:true,includeBodyUseTransition:false}));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeTemporalMethodSynthesis:'yes'}));
});
