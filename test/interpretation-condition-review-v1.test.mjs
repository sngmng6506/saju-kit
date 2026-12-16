import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {projectInterpretationConditionReview as project} from '../src/features/service/interpretation-condition-review-v1.js';
const input={policy,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남'};
const targets=[2085,2087,2088].map(y=>({y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}));
const r=analyzeComprehensiveChart({...input,targets,includeInterpretationConditionReview:true,includeInterpretationContext:true});
const m=r.modules.interpretationConditionReview;
const read=(p,o=r)=>p.split('/').slice(1).reduce((x,k)=>{assert.ok(x!=null&&Object.hasOwn(x,k),p);return x[k]},o);
function pointers(o){
 if(!o||typeof o!=='object')return;
 for(const [k,x] of Object.entries(o)){if(k.endsWith('Pointer')&&typeof x==='string')read(x);else if(k.endsWith('Pointers')&&Array.isArray(x))x.forEach(p=>read(p));else pointers(x);}
}
test('exact natal requirements, scope separation, route consequence and unresolved state',()=>{
 const v=m.variants.find(v=>v.candidateId==='ordinary:projected:병'),h=m.variants.find(v=>v.kind==='special');
 assert.ok(v.routes.some(x=>x.ruleId==='officer-hurting'&&x.conditionalConsequence==='breakage-pressure-review'));
 for(const a of m.variants)for(const c of a.conditions){assert.equal(c.actualSatisfied,null);assert.equal(c.state,'unresolved');const n=read(c.sourcePointer);assert.equal(typeof n==='string'?n:n.id,c.id);}
 assert.ok(v.threats.every(t=>t.threatRouteIndices.length===1&&t.actualRescue===null));
 assert.ok(h.conditions.some(c=>c.id==='day-pair-effective-transformation'));
 assert.ok(m.questionComparisons.some(c=>c.id==='ordinary-applicability'&&c.coverage==='shared-question-all-ordinary-variants'));
 assert.ok(m.questionComparisons.some(c=>c.id==='hurting-effective'&&c.coverage==='hypothesis-local-question'));
 pointers(m);
});
test('new temporal witness cannot resolve existing natal conditions; exact layer sets and special obligation binding',()=>{
 const d=m.frames[0].variants[0],support=d.ordinaryRoutes.find(x=>x.ruleId==='killing-food'),damage=d.ordinaryRoutes.find(x=>x.ruleId==='killing-wealth'&&x.requiredTransitLayers.join()==='seun');
 assert.deepEqual(support.requiredTransitLayers,['daeun']);assert.ok(support.conditionReviews.some(c=>c.id==='food-killing-balance'));
 assert.ok(damage.conditionReviews.some(c=>c.id==='killing-uncontrolled'));
 assert.deepEqual(support.exactNatalRouteIndices,[]);assert.equal(support.conditionsSufficient,null);
 const sp=m.frames[0].variants.find(v=>v.specialConditions.length);
 for(const c of sp.specialConditions){assert.ok(c.conditionIndices.every(i=>m.variants[sp.variantIndex].conditions[i].id===c.conditionId));assert.equal(c.actualSatisfied,null);}
 assert.ok(m.frames[2].variants.some(v=>v.ordinaryRoutes.some(x=>x.requiredTransitLayers.length>1)));
 for(const f of m.frames)for(const v of f.variants)for(const a of v.ordinaryRoutes){assert.deepEqual(a.requiredTransitLayers,read(a.methodRoutePointer).requiredTransitLayers);assert.ok(a.conditionReviews.every(c=>c.actualSatisfied===null));}
});
test('same-rule question only, never binds unrelated witness or different rule',()=>{
 const fixture=structuredClone(r),v=fixture.modules.interpretationScenarios.hypotheses[0].variants[0];
 const n=read(v.conditionPointer,fixture);
 n.support=[{ruleId:'killing-food',witnessId:'natal-witness',screen:'requires-review',hypothesis:'unresolved',requiredConditions:[],unresolvedConditions:['food-killing-balance'],effective:null},
 {ruleId:'different-rule',witnessId:'other',screen:'requires-review',hypothesis:'unresolved',requiredConditions:[],unresolvedConditions:['food-killing-balance'],effective:null}];
 const q=project(fixture),x=q.frames[0].variants[0].ordinaryRoutes.find(x=>x.ruleId==='killing-food'),c=x.conditionReviews.find(c=>c.id==='food-killing-balance');
 assert.equal(c.binding,'same-rule-question-new-witness');assert.equal(c.natalConditionIndices.length,1);assert.equal(q.variants[0].conditions[c.natalConditionIndices[0]].witnessId,'natal-witness');
 assert.deepEqual(x.exactNatalRouteIndices,[]);
});
test('strength assumption differences and directions are conditional; no inference from unrepresented conditions',()=>{
 assert.ok(m.balanceDifferences.some(x=>x.element==='wood'&&x.strongMembership==='candidate'&&x.weakMembership==='outside-candidates'));
 assert.ok(m.balanceDifferences.every(x=>x.actualDirection===null));
 assert.ok(m.questionComparisons.every(x=>x.actualDiscrimination===null));
 assert.ok(m.natalDirectionalReviews.every(x=>x.actualFavorability===null));
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/interpretationConditionReview'));
});
test('default unchanged, no targets, restricted, dependency validation',()=>{
 const b=analyzeComprehensiveChart({...input,targets,includeInterpretationScenarios:true});assert.equal(b.modules.interpretationConditionReview,undefined);assert.deepEqual(b.modules.interpretationScenarios,r.modules.interpretationScenarios);
 const n=analyzeComprehensiveChart({...input,includeInterpretationConditionReview:true});assert.equal(n.modules.interpretationConditionReview.status,'diagnostic');assert.deepEqual(n.modules.interpretationConditionReview.frames,[]);
 const p=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',includeInterpretationConditionReview:true}).modules.interpretationConditionReview;assert.equal(p.status,'restricted');assert.deepEqual(p.variants,[]);
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationConditionReview:true,includeInterpretationScenarios:false}));assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationConditionReview:'yes'}));
});
test('native existing-contact links only the exact candidate and natal witness',()=>{
 const x=analyzeComprehensiveChart({...input,birth:{...input.birth,d:3},targets:[targets[0]],includeInterpretationConditionReview:true});
 const q=x.modules.interpretationConditionReview;
 const rows=q.frames[0].variants.flatMap(v=>v.ordinaryRoutes.filter(a=>a.routeType==='existing-contact').map(a=>({v,a})));
 assert.ok(rows.length);
 assert.ok(rows.some(({a})=>a.conditionReviews.some(c=>c.binding==='same-native-witness-condition')));
 for(const {v,a} of rows){
  const n=q.variants[v.variantIndex];
  for(const i of a.exactNatalRouteIndices){assert.equal(n.routes[i].witnessId,a.witnessId);assert.equal(n.routes[i].ruleId,a.ruleId);}
  for(const c of a.conditionReviews)for(const i of c.natalConditionIndices){assert.equal(n.conditions[i].witnessId,a.witnessId);assert.equal(n.conditions[i].ruleId,a.ruleId);assert.equal(n.conditions[i].id,c.id);}
 }
});
