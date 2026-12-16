import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {projectInterpretationScenarios as project} from '../src/features/service/interpretation-scenarios-v1.js';
const input={policy,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남'};
const targets=[2085,2087,2088].map(y=>({y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
const r=analyzeComprehensiveChart({...input,targets,includeInterpretationScenarios:true,includeInterpretationContext:true});
const v=r.modules.interpretationScenarios,H=r.modules.hypothesisSynthesis;
const read=(o,p)=>p.split('/').slice(1).reduce((x,k)=>{assert.ok(x!=null&&Object.hasOwn(x,k),p);return x[k]},o);
function pointers(o){
 if(!o||typeof o!=='object')return;
 for(const [k,x] of Object.entries(o)){if(k.endsWith('Pointer')&&typeof x==='string')read(r,x);else pointers(x);}
}
test('classification priority not formation certainty; ordinary aliases and strength assumptions retained',()=>{
 assert.deepEqual(v.primaryHypothesisIds,['ordinary-family:killing']);
 assert.equal(v.readingOrder[0].role,'primary-classification-context');
 const k=v.hypotheses[0],s=v.hypotheses.find(h=>h.kind==='special');
 assert.equal(k.variants.length,2);
 assert.ok(k.variants.every(a=>a.nativeScreen==='insufficient-evidence'&&a.actualFormation===null));
 assert.equal(s.variants[0].conditionalModelState,'conditional-model-witness');
 assert.equal(s.role,'unresolved-alternative');
 assert.equal(s.actualFormation,null);
 for(const a of k.variants){assert.deepEqual(a.scenarioIds.map(id=>v.scenarios.find(x=>x.id===id).assumedDirection),['strong','weak']);}
 assert.equal(v.scenarios.find(x=>x.hypothesisId===s.id).assumedDirection,null);
 assert.equal(v.selectedScenarioId,null);
 pointers(v);
});
test('native pair and higher-order review retained, no witness projected onto all variants',()=>{
 const source=H.jointHypotheses.subsets.filter(s=>s.hypothesisIds.length>1);
 assert.equal(v.jointReviews.length,source.length);
 for(const a of v.jointReviews){const n=read(r,a.sourcePointer);assert.equal(a.state,n.state);assert.deepEqual(a.witnessCandidateIds,n.witness?.candidateIds??[]);}
 assert.ok(v.jointReviews.some(x=>x.hypothesisIds.length===3&&x.state==='joint-model-conflict'));
 const fixture=structuredClone(r),h=fixture.modules.hypothesisSynthesis;
 const pair=h.jointHypotheses.subsets.find(x=>x.hypothesisIds.length===2&&x.hypothesisIds.includes(v.primaryHypothesisIds[0])&&x.hypothesisIds.includes(v.hypotheses[1].id));
 pair.state='joint-model-witness';pair.witness={candidateIds:[v.hypotheses[0].variants[1].candidateId,v.hypotheses[1].variants[0].candidateId]};
 const y=project(fixture),o=y.hypotheses[1];
 assert.equal(o.role,'conditional-joint-reading');assert.deepEqual(o.relationsToPrimary[0].witnessCandidateIds,pair.witness.candidateIds);
 assert.equal(o.relationsToPrimary[0].actualCompatibility,null);
 pair.state='unresolved';pair.witness=null;
 assert.equal(project(fixture).hypotheses[1].role,'unresolved-alternative');
 pair.state='joint-model-conflict';assert.equal(project(fixture).hypotheses[1].role,'model-conflicting-alternative');
});
test('temporal exact native candidate, strength and required layer sets; unresolved alternative remains unmodeled',()=>{
 for(const f of v.frames)for(const row of f.rows){
  const s=v.scenarios.find(x=>x.id===row.scenarioId);
  assert.equal(read(r,row.routePointer).candidateId,s.candidateId);
  if(row.methodPointer){assert.equal(read(r,row.methodPointer).scenarioIndex,s.temporalMethodScenarioIndex);}
  for(const c of row.conditionReviews){const x=read(r,c.sourcePointer);assert.deepEqual(c.requiredTransitLayers,x.requiredTransitLayers);assert.deepEqual(c.reviewReasons,x.reviewReasons);}
  if(s.hypothesisId==='ordinary-family:officer'){assert.equal(row.methodCoverage,'candidate-native-temporal-coverage-unavailable');assert.deepEqual(row.conditionReviews,[]);}
 }
 assert.ok(v.frames[0].rows.some(x=>x.conditionReviews.some(c=>c.reviewReasons.includes('pattern-damage-vs-conditional-balance-candidate'))));
 assert.ok(v.frames[2].rows.some(x=>x.conditionReviews.some(c=>c.requiredTransitLayers.length>1)));
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/interpretationScenarios/hypotheses'));
});
test('restricted, no targets, and default backward compatibility',()=>{
 const baseline=analyzeComprehensiveChart({...input,targets});assert.equal(baseline.modules.interpretationScenarios,undefined);assert.deepEqual(baseline.modules.unified,r.modules.unified);
 const natal=analyzeComprehensiveChart({...input,includeInterpretationScenarios:true});
 assert.equal(natal.modules.interpretationScenarios.status,'diagnostic');assert.deepEqual(natal.modules.interpretationScenarios.frames,[]);assert.equal(natal.modules.temporalMethodSynthesis,undefined);
 const restricted=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',targets,includeInterpretationScenarios:true}).modules.interpretationScenarios;
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.scenarios,[]);
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationScenarios:true,includeHypothesisSynthesis:false}));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationScenarios:'yes'}));
});
test('special native classification is separate from ordinary priority and no invented primary',()=>{
 const fixture=structuredClone(r),packet=fixture.modules.unified.natal.packet;
 packet.status='special';packet.special={family:'huaqi'};
 const a=project(fixture);
 assert.deepEqual(a.primaryHypothesisIds,[v.hypotheses.find(x=>x.kind==='special').id]);
 assert.equal(a.readingOrder[0].hypothesisIds[0],a.primaryHypothesisIds[0]);
 packet.special.family='other';
 assert.deepEqual(project(fixture).primaryHypothesisIds,[]);
});
