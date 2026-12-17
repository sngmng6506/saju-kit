import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {projectInterpretationConditionSensitivity as project} from '../src/features/service/interpretation-condition-sensitivity-v1.js';
const input={policy,birth:{y:2057,m:6,d:3,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남'};
const targets=[{y:2085,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
const r=analyzeComprehensiveChart({...input,targets,includeInterpretationConditionSensitivity:true,includeInterpretationContext:true});
const m=r.modules.interpretationConditionSensitivity,v=m.variants[0];
const read=(o,p)=>p.split('/').slice(1).reduce((x,k)=>{assert.ok(x!=null&&Object.hasOwn(x,k),p);return x[k]},o);
test('native prerequisites only; exact route scope and shared candidate applicability',()=>{
 assert.equal(m.status,'diagnostic');assert.ok(v.gates.length>=3);
 const family=v.premises.findIndex(p=>p.id==='family-applicable');
 assert.ok(v.premises[family].routeIndices.length>=3);
 assert.equal(v.premises.filter(p=>p.id==='family-applicable').length,1);
 for(const p of v.premises)for(const ptr of p.sourcePointers)assert.equal(read(r,ptr).origin,'route-required');
 assert.ok(v.premises.every(p=>p.actualSatisfied===null));
 assert.ok(v.baseline.undeterminedRouteIndices.length===v.gates.length);
 const f=v.premiseSensitivity[family];
 assert.equal(f.assumeNotMet.length,v.premises[family].routeIndices.length);
 assert.ok(f.assumeNotMet.every(x=>x.to==='blocked-in-model'));
 assert.deepEqual(f.assumeMet,[]);
});
test('minimal local conjunction and one-premise flips; conditional conflict not compatibility',()=>{
 for(const a of v.activationScenarios){
  assert.deepEqual(a.assumeMet,v.gates[a.routeIndex].requiredPremiseIndices);
  assert.ok(a.gateReview.openRouteIndices.includes(a.routeIndex));assert.equal(a.actualOutcome,null);
  for(const b of a.sensitivity)assert.ok(b.changedRoutes.some(c=>c.routeIndex===a.routeIndex&&c.from==='open-in-model'&&c.to==='blocked-in-model'));
 }
 assert.ok(v.pairReviews.some(p=>p.relationship==='potentially-conflicting-premises'&&p.jointAssumptionState==='potential-premise-tension'));
 assert.ok(v.pairReviews.every(p=>p.actualCompatibility===null&&p.actualRescue===null));
});
test('synthetic exact threat association and bounded pair enumeration',()=>{
 const conditions=[],routes=[];
 const add=(kind,ruleId,witnessId,ids)=>{
  const idx=routes.length;
  routes.push({kind,ruleId,witnessId,screen:'requires-review',hypothesis:'unresolved',conditionIndices:ids.map(id=>{const i=conditions.length;conditions.push({id,origin:'route-required',ruleId,witnessId,routeKind:kind});return i;})});
  return idx;
 };
 const support=add('support','s','s1',['family-applicable','all-relevant-damage-absent-or-resolved']);
 const threat=add('damage','d','d1',['family-applicable','damage-not-adequately-resolved']);
 const other=add('damage','d','d2',['family-applicable','damage-not-adequately-resolved']);
 const rescue=add('rescue','r','r1',['exact-threat-effective','rescue-effective-and-sufficient']);
 for(let i=0;i<150;i++)add('damage','d','extra'+i,['family-applicable','damage-not-adequately-resolved']);
 const a={modules:{interpretationConditionReview:{status:'diagnostic',variants:[{candidateId:'ordinary:c',kind:'ordinary',coverage:'native-condition-inventory',conditions,routes,threats:[{threatRouteIndices:[threat],alternativeRouteIndices:[rescue]}]}],frames:[]},interpretationConditionEvidence:{variants:[]},interpretationScenarios:{scenarios:[],jointSearchPointer:null}}};
 const x=project(a).variants[0];
 assert.ok(x.pairReviews.some(p=>p.relationship==='bound-threat-and-rescue-review'&&p.routeIndices.join(',')===[threat,rescue].join(',')));
 assert.ok(!x.pairReviews.some(p=>p.relationship==='bound-threat-and-rescue-review'&&p.routeIndices.includes(other)));
 assert.equal(x.pairSearch.reviewedPairCount,128);assert.equal(x.pairSearch.enumerationComplete,false);
 // Without truncation the exact bound pair must be retained.
 a.modules.interpretationConditionReview.variants[0].routes=routes.slice(0,4);
 const y=project(a).variants[0];
 assert.ok(y.pairReviews.some(p=>p.relationship==='bound-threat-and-rescue-review'&&p.routeIndices.join(',')===[threat,rescue].join(',')));
 assert.equal(y.pairSearch.enumerationComplete,true);
 assert.ok(y.pairReviews.some(p=>p.routeIndices.includes(support)&&p.relationship==='potentially-conflicting-premises'));
});
test('existing and new arrival scopes; special obligations do not become gates',()=>{
 assert.ok(m.frames[0].variants.flatMap(v=>v.ordinaryRoutes).some(a=>a.routeType==='existing-contact'&&a.exactGateIndices.length));
 const x=analyzeComprehensiveChart({...input,birth:{...input.birth,d:13},targets,includeInterpretationConditionSensitivity:true});
 const n=x.modules.interpretationConditionSensitivity;
 const special=n.variants.find(a=>a.kind==='special');assert.ok(special.scopeQuestionPointers.length);assert.deepEqual(special.gates,[]);
 const rows=n.frames[0].variants.flatMap(a=>a.ordinaryRoutes).filter(a=>a.routeType==='new-structural-witness');
 assert.ok(rows.some(a=>a.ruleId==='killing-food'&&a.questionChecklist.some(c=>c.conditionId==='day-capacity')));
 assert.ok(rows.every(a=>a.exactGateIndices.length===0&&a.reviewScope==='new-witness-questions-only'));
});
test('opt-in dependency, prior contract, partial/restricted, no targets',()=>{
 const baseline=analyzeComprehensiveChart({...input,targets,includeInterpretationConditionEvidence:true});
 assert.equal(baseline.modules.interpretationConditionSensitivity,undefined);assert.deepEqual(baseline.modules.interpretationConditionEvidence,r.modules.interpretationConditionEvidence);
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/interpretationConditionSensitivity'));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationConditionSensitivity:true,includeInterpretationConditionEvidence:false}));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationConditionSensitivity:'true'}));
 const p=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',includeInterpretationConditionSensitivity:true}).modules.interpretationConditionSensitivity;
 assert.equal(p.status,'restricted');assert.deepEqual(p.variants,[]);
 const n=analyzeComprehensiveChart({...input,includeInterpretationConditionSensitivity:true}).modules.interpretationConditionSensitivity;
 assert.deepEqual(n.frames,[]);
});
