import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy:COMPREHENSIVE_CHART_VERSION,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2087,m:6,d:13,hh:12,mm:0}]};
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
});
test('option must be boolean',()=>{
 assert.throws(()=>analyzeComprehensiveChart({...input,includeParallelFormationReview:'true'}));
});
