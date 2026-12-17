import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart as full,analyzeInterpretationPlan as plan,analyzeInterpretationLayers as analyze,validateLayeredInterpretationDraft as validate,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {projectInterpretationLayers as project} from '../src/features/service/interpretation-layers-v1.js';
const input={policy,birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2025,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],includeTouqingReview:true};
const r=full({...input,includeInterpretationLayers:true}),packet={brief:r.modules.interpretationBrief,plan:r.modules.interpretationPlan,layers:r.modules.interpretationLayers};
const {brief:b,plan:p,layers:l}=packet;
const resolve=(o,path)=>path.split('/').slice(1).reduce((v,k)=>v?.[k],o);
function draft(profileId='concise'){
 const profile=l.deliveryProfiles.find(x=>x.id===profileId);
 return {profileId,claims:p.claims.filter(c=>profile.requiredClaimIds.includes(c.id)).map(c=>({claimId:c.id,modality:c.modality,briefPointers:c.briefPointers})),features:l.featuredStructures.map(f=>({featureId:f.id,modality:f.modality,briefPointer:f.briefPointer}))};
}
test('all claims partition once; concise retains every mandatory scope including requested temporal review',()=>{
 assert.deepEqual(l.layers.map(x=>x.id),['core','distinctive','extended']);
 const all=l.layers.flatMap(x=>x.claimIds);assert.equal(new Set(all).size,p.claims.length);assert.equal(all.length,p.claims.length);
 for(const profile of l.deliveryProfiles){
  assert.ok(p.claims.filter(c=>c.required).every(c=>profile.requiredClaimIds.includes(c.id)));
  assert.ok(profile.requiredClaimIds.includes('frame:0'));
  assert.ok(profile.requiredClaimIds.includes('latent-scope'));
  assert.ok(profile.requiredClaimIds.every(id=>profile.selectedClaimIds.includes(id)));
  assert.equal(profile.selectedClaimIds.length+profile.omittedOptionalClaimIds.length,p.claims.length);
 }
 assert.ok(l.deliveryProfiles[0].selectedClaimIds.length<l.deliveryProfiles[1].selectedClaimIds.length);
 assert.equal(l.deliveryProfiles[2].omittedOptionalClaimIds.length,0);
});
test('visible features, named attribution and hidden-only function separation',()=>{
 const features=l.featuredStructures;
 assert.ok(features.some(x=>x.name==='상관패인'&&x.localPatternIds.includes('hour:hurting-wears-resource')));
 assert.ok(features.some(x=>x.name==='시상일위 상관 구조'));
 const modern=features.find(x=>x.name==='강휘상영');assert.ok(modern);assert.equal(modern.mayAttributeNameToClassicalText,false);
 assert.equal(features.find(x=>x.name==='신금락수').nameAttribution,'context-only');
 assert.ok(features.some(x=>x.name==='화금주인'&&x.mayAttributeNameToClassicalText));
 assert.ok(!features.some(x=>x.name==='식신제살'));
 assert.ok(features.every(x=>resolve(b,x.briefPointer)&&x.actualFormation===null));
 for(const f of features.filter(x=>x.nativePointer))assert.equal(resolve(r,f.nativePointer).name,f.name);
 assert.ok(l.deliveryProfiles.every(x=>x.requiredFeatureIds.length===features.length));
 // A named structural-match without visible witnesses must not be promoted.
 const clone=structuredClone(b),named=clone.natal.namedPatterns.items.find(x=>x.id==='gang-hwi-sang-yeong');
 named.variants[0].required[0].witnesses[0].field='hidden-stem';
 assert.ok(!project(clone,p,r.modules.classicalPatterns).featuredStructures.some(x=>x.id==='named:gang-hwi-sang-yeong'));
});
test('declared features and named claim are mandatory, while natural-language validation remains false',()=>{
 const d=draft();assert.equal(validate(packet,d).status,'structural-pass');assert.equal(validate(packet,d).freeTextValidated,false);
 const x=structuredClone(d);x.features.shift();x.features[0].modality='confirmed-formation';x.features[1].briefPointer='/chart';x.features.push(x.features[2],{featureId:'invented'});x.claims=x.claims.filter(c=>c.claimId!=='named');
 const a=validate(packet,x);assert.equal(a.status,'review-required');assert.ok(a.missingProfileClaimIds.includes('named'));assert.ok(a.missingFeatureIds.length>=3);
 for(const code of ['unknown-feature','duplicate-feature','feature-modality-mismatch','feature-scope-mismatch'])assert.ok(a.featureErrors.some(e=>e.code===code));
 assert.throws(()=>validate(packet,{...d,profileId:'invalid'}));
});
test('opt-in preserves V17 and restricted/partial scope',()=>{
 const native=plan(input);assert.deepEqual(native,{brief:b,plan:p});
 assert.deepEqual(analyze(input),packet);
 assert.equal(full({...input,includeInterpretationPlan:true}).modules.interpretationLayers,undefined);
 for(const invalid of [{includeInterpretationPlan:false},{includeInterpretationBrief:false},{includeInterpretationLayers:'true'}])assert.throws(()=>analyze({...input,...invalid}));
 const a=analyze({...input,birthBasis:'provisional-chart'});assert.equal(a.layers.status,'restricted');assert.deepEqual(a.layers.featuredStructures,[]);assert.deepEqual(a.layers.deliveryProfiles[0].requiredClaimIds,['chart','restricted']);
 const noHour=analyze({...input,birth:{y:1997,m:6,d:28,calendar:'solar',timezone:'Asia/Seoul'}});assert.equal(noHour.layers.status,'partial');assert.ok(!noHour.layers.featuredStructures.some(x=>x.kind==='hour-uniqueness'));assert.ok(noHour.layers.deliveryProfiles[0].requiredClaimIds.includes('hour-unavailable'));
});
test('24 distinct charts: stable exact partitions, feature references and required retention',()=>{
 for(let i=0;i<24;i++){
  const x=analyze({policy,birth:{y:1980+i,m:i%12+1,d:3+i%25,hh:i%23,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:i%2?'여':'남',...(i%2?{targets:input.targets}:{})});
  const ids=x.layers.layers.flatMap(l=>l.claimIds);assert.equal(ids.length,x.plan.claims.length);assert.equal(new Set(ids).size,ids.length);
  for(const f of x.layers.featuredStructures)assert.ok(resolve(x.brief,f.briefPointer));
  for(const profile of x.layers.deliveryProfiles){
   assert.ok(x.plan.claims.filter(c=>c.required).every(c=>profile.requiredClaimIds.includes(c.id)));
   assert.equal(profile.selectedClaimIds.length+profile.omittedOptionalClaimIds.length,ids.length);
  }
 }
});
