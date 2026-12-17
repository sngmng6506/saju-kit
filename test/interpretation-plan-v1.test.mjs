import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart as full,analyzeInterpretationBrief as oldBrief,analyzeInterpretationPlan as analyze,validateInterpretationDraft as validate,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {projectInterpretationPlan as project} from '../src/features/service/interpretation-plan-v1.js';
const input={policy,birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2025,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],includeTouqingReview:true};
const {brief,plan}=analyze(input);
const resolve=(o,p)=>p.split('/').slice(1).reduce((v,k)=>v?.[k.replaceAll('~1','/').replaceAll('~0','~')],o);
const declaration=x=>({claimId:x.id,modality:x.modality,briefPointers:x.briefPointers});
test('user chart: source-based reading hierarchy, conditional tensions and no promoted hidden traits',()=>{
 const get=id=>plan.claims.find(c=>c.id===id);
 assert.equal(get('hypothesis:ordinary-family:killing').modality,'classification-context');
 assert.equal(get('hypothesis:ordinary-family:officer').modality,'conditional');
 assert.equal(get('hypothesis:special:huaqi:stem.combine:month-day').modality,'conditional');
 assert.equal(get('surface:hurting-wears-resource').modality,'observation');
 assert.equal(get('latent:food-controls-killing').modality,'conditional');
 assert.equal(get('internal').modality,'context-only');
 assert.equal(get('strength').modality,'unresolved');assert.equal(get('useful').modality,'unresolved');
 assert.equal(get('direction:water').required,true);
 assert.ok(plan.claims.some(c=>c.id.startsWith('frame:0:tension:')&&c.required));
 assert.ok(plan.sections.findIndex(s=>s.id==='primary-classification')<plan.sections.findIndex(s=>s.id==='latent-structure'));
 assert.ok(plan.claims.every(c=>c.actualOutcome===null));
});
test('claim contract rejects unknown, stronger, partial, repeated and omitted declarations',()=>{
 const valid=plan.claims.filter(c=>c.required).map(declaration);
 assert.equal(validate(plan,valid).status,'structural-pass');
 assert.equal(validate(plan,valid).freeTextValidated,false);
 const wrong=structuredClone(valid);wrong[0].modality='confirmed-formation';wrong[1].briefPointers=[];wrong.push(wrong[2],{claimId:'event:promotion',modality:'confirmed'});
 const review=validate(plan,wrong);
 assert.equal(review.status,'review-required');
 for(const code of ['unknown-claim','duplicate-claim','scope-mismatch','modality-mismatch'])assert.ok(review.errors.some(e=>e.code===code));
 assert.ok(review.missingRequired.includes(valid[0].claimId));assert.ok(review.missingRequired.includes(valid[1].claimId));
 assert.ok(validate(plan,[]).missingRequired.includes('direction:water'));
});
test('shared witness is not independent confirmation; distinct targets and arrival/layer sets never merged',()=>{
 const x=structuredClone(brief);
 const fam=x.natal.hypotheses.find(h=>h.id==='ordinary-family:killing');
 const ids=fam.variants.map(v=>v.candidateId);assert.equal(ids.length,2);
 const row={kind:'support',ruleId:'synthetic',witnessId:'same-exact-actors'};
 for(const id of ids)x.natal.variants.find(v=>v.candidateId===id).routes={support:{total:1,returned:1,omitted:0,items:[row]}};
 const temporalRow={kind:'support',ruleId:'synthetic',exampleWitnessId:'same-exact-actors',requiredTransitLayers:['daeun'],arrivalIds:['transit:daeun:visible']};
 for(const id of ids)x.frames[0].variants.find(v=>v.candidateId===id).routeGroups={support:{total:1,returned:1,omitted:0,items:[temporalRow]}};
 const a=project(x);
 assert.equal(a.sharedWitnesses.filter(g=>g.scope==='natal').length,1);
 assert.equal(a.sharedWitnesses.filter(g=>g.scope==='temporal-example-only').length,1);
 assert.ok(a.sharedWitnesses.every(g=>g.independentConfirmation===false&&g.occurrences.length===2));
 const v=x.frames[0].variants.find(v=>v.candidateId===ids[1]);
 v.routeGroups.support.items[0]={...temporalRow,requiredTransitLayers:['seun'],arrivalIds:['transit:seun:visible']};
 assert.equal(project(x).sharedWitnesses.filter(g=>g.scope==='temporal-example-only').length,0);
});
test('opt-in dependencies and restricted/partial; old brief identical',()=>{
 assert.deepEqual(brief,oldBrief(input));
 const r=full({...input,includeInterpretationPlan:true});assert.deepEqual(r.modules.interpretationPlan,plan);
 assert.equal(full({...input,includeInterpretationBrief:true}).modules.interpretationPlan,undefined);
 for(const opts of [{includeInterpretationBrief:false},{includeInterpretationContext:false},{includeInterpretationPlan:'true'}])assert.throws(()=>analyze({...input,...opts}));
 const restricted=analyze({...input,birthBasis:'provisional-chart'}).plan;
 assert.deepEqual(restricted.claims.map(x=>x.id),['chart','restricted']);
 assert.equal(restricted.sharedWitnesses.length,0);
});
test('24 varied charts: every claim pointer resolves; no ungrounded IDs or duplicate claims',()=>{
 for(let i=0;i<24;i++){
  const {brief:b,plan:p}=analyze({policy,birth:{y:1980+i,m:i%12+1,d:3+i%25,hh:i%23,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:i%2?'여':'남',...(i%2?{targets:input.targets}:{})});
  assert.equal(p.claims.length,new Set(p.claims.map(c=>c.id)).size);
  for(const c of p.claims)for(const ptr of c.briefPointers)assert.notEqual(resolve(b,ptr),undefined,ptr);
  for(const g of p.sharedWitnesses)for(const a of g.occurrences)assert.ok(resolve(b,a.briefPointer));
  assert.equal(validate(p,p.claims.filter(c=>c.required).map(declaration)).status,'structural-pass');
  assert.equal(p.coverage.nativeHypotheses,b.natal?.hypotheses.length??0);
 }
});
