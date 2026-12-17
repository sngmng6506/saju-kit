import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart as full,analyzeInterpretationNarration as analyze,analyzeInterpretationInteractions as interactions,listInterpretationTerminology as terminology,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
import {listPatternLiterature} from '../src/features/auxiliary/pattern-literature-v1.js';
const input={policy,birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],includeTouqingReview:true};
const x=analyze(input),n=x.narration;
const resolve=(o,p)=>p.split('/').slice(1).reduce((v,k)=>v?.[k],o);
test('complete terminology coverage without altering source attribution or legacy names',()=>{
 const terms=terminology(),native=listPatternLiterature();assert.equal(terms.length,native.length);assert.equal(new Set(terms.map(t=>t.id)).size,terms.length);
 for(const [i,t] of terms.entries()){assert.equal(t.id,native[i].id);assert.equal(t.legacyName,native[i].name);assert.equal(t.mayAttributeLegacyNameToClassicalText,native[i].display.mayAttributeNameToClassicalText);assert.equal(t.mayClaimFormation,false);assert.equal(t.mayClaimPersonalOutcome,false);}
 const at=id=>terms.find(t=>t.id===id);
 assert.equal(at('xin-water').displayName,'신금 일간이 수를 만난 구조');assert.equal(at('xin-water').mayAttributeLegacyNameToClassicalText,false);
 assert.equal(at('gang-hwi-sang-yeong').showLegacyNameInMainText,false);
 assert.equal(at('hwa-geum-ju-in').presentationRole,'broad-context');assert.equal(at('hwa-geum-ju-in').mayAttributeLegacyNameToClassicalText,true);
 assert.equal(at('officer-generates-resource').displayName,'관인상생');assert.equal(at('officer-generates-resource').mayAttributeLegacyNameToClassicalText,false);
 assert.notEqual(at('wealth-supplies-insufficient-killing').legacyName,at('wealth-supplies-insufficient-killing').displayName);
 terms[0].displayName='mutated';assert.notEqual(terminology()[0].displayName,'mutated');
});
test('all selected claims retained once, connected structure and display label references valid',()=>{
 assert.deepEqual(n.stages.map(s=>s.id),['traditional','plain-korean']);
 for(const p of n.profiles){const ids=p.blocks.flatMap(b=>b.claimIds),prev=x.layers.deliveryProfiles.find(d=>d.id===p.id);assert.equal(new Set(ids).size,ids.length);assert.deepEqual(new Set(ids),new Set(prev.selectedClaimIds));assert.deepEqual(p.requiredFeatureIds,prev.requiredFeatureIds);}
 assert.equal(n.features.length,x.layers.featuredStructures.length);assert.ok(n.features.every(f=>resolve(x.brief,f.briefPointer)));
 assert.ok(n.terms.every(t=>resolve(x.brief,t.briefPointer).id===t.id));
 assert.equal(n.surfaceGroups.length,1);assert.equal(n.surfaceGroups[0].patternIds.length,4);assert.equal(n.surfaceGroups[0].cyclePointers.length,3);
 for(const g of n.surfaceGroups)for(const p of [...g.patternPointers,...g.connectionPointers,...g.cyclePointers])assert.ok(resolve(x.interactions,p));
 assert.equal(n.features.find(f=>f.featureId==='named:xin-water').displayName,'신금 일간이 수를 만난 구조');
 assert.equal(n.features.find(f=>f.featureId==='named:hwa-to-hyeop-jap').presentationRole,'broad-context');
});
test('opt-in parity and explicit restrictions',()=>{
 const {narration,...previous}=x;assert.deepEqual(previous,interactions(input));
 assert.equal(full({...input,includeInterpretationInteractions:true}).modules.interpretationNarration,undefined);
 for(const k of [{includeInterpretationNarration:'true'},{includeInterpretationInteractions:false},{includeInterpretationLayers:false},{includeInterpretationBrief:false}])assert.throws(()=>analyze({...input,...k}));
 const r=analyze({...input,birthBasis:'provisional-chart'}).narration;assert.equal(r.status,'restricted');assert.deepEqual(r.features,[]);assert.deepEqual(r.terms,[]);assert.deepEqual(r.surfaceGroups,[]);assert.equal(r.profiles[0].blocks[0].label,'명식과 입력 제한');
 const partial=analyze({policy,birth:{y:1997,m:6,d:28,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart'}).narration;assert.equal(partial.status,'partial');
});
test('24 charts: disjoint components and complete V20 profile coverage',()=>{
 for(let i=0;i<24;i++){
  const a=analyze({policy,birth:{y:1980+i,m:i%12+1,d:3+i%25,hh:i%23,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:i%2?'여':'남'});
  const ids=a.narration.surfaceGroups.flatMap(g=>g.patternIds);assert.equal(new Set(ids).size,ids.length);assert.deepEqual(new Set(ids),new Set(a.interactions.natal.patterns.map(p=>p.id)));
  for(const p of a.narration.profiles){const ids=p.blocks.flatMap(b=>b.claimIds);assert.equal(new Set(ids).size,ids.length);assert.deepEqual(new Set(ids),new Set(a.layers.deliveryProfiles.find(d=>d.id===p.id).selectedClaimIds));}
 }
});
