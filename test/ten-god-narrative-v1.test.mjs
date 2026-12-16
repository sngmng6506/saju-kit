import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {analyzeClassicalPatterns,expandClassicalPatterns,CLASSICAL_PATTERNS_VERSION} from '../src/features/auxiliary/classical-patterns-v1.js';
import {projectTenGodNarrative} from '../src/features/auxiliary/ten-god-narrative-v1.js';
import {projectStructureContrast} from '../src/features/auxiliary/structure-contrast-v1.js';
import {getSaju} from '../src/core/calendar.js';
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const input={policy:COMPREHENSIVE_CHART_VERSION,birth,birthBasis:'verified-chart',gender:'남',includeInterpretationContext:true};
const result=analyzeComprehensiveChart(input),c=result.modules.classicalPatterns,n=c.tenGodNarrative;
const get=(rows,id)=>rows.find(x=>x.patternId===id);
test('surface is the default and latent-only patterns never become primary',()=>{
 assert.deepEqual(n.surfacePatterns.map(x=>x.name),['상관패인','살인상생','관인상생','상관견관']);
 assert.equal(get(n.surfacePatterns,'hurting-wears-resource').example.depth,'surface');
 assert.ok(get(n.surfacePatterns,'hurting-wears-resource').localPatternIds.includes('hour:hurting-wears-resource'));
 assert.equal(get(n.latentSupplements,'hurting-wears-resource').scope,'surface-pattern-supplement');
 assert.equal(get(n.latentSupplements,'food-controls-killing').scope,'hidden-only-observed');
 assert.equal(get(n.latentSupplements,'hurting-generates-wealth').scope,'hidden-only-observed');
 assert.equal(n.surfacePatterns.some(x=>x.name==='상관생재'),false);
 assert.equal(get(n.latentSupplements,'hurting-generates-wealth').actualActivation,null);
});
test('narrative example resolves exact structural witness and all primary/hidden rows have null actual effect',()=>{
 for(const row of [...n.surfacePatterns,...n.latentSupplements]){
  const x=row.example,w=c.structureContrast.functionalComparisons[x.comparisonIndex][x.field][x.witnessIndex];
  assert.deepEqual(x.actorIds,w.actorIds);assert.deepEqual(x.edgeReviewIds,w.edgeReviewIds);
  assert.equal(x.depth,w.depth);assert.equal(row.actualEffect,null);assert.equal(row.actualFormation,null);
  assert.ok(row.reviewConditions.length);assert.ok(row.theme);
 }
});
test('interpretation context separates hidden-only raw references and latent narrative into context',()=>{
 const ic=result.modules.interpretationContext,domain=ic.domainCoverage.find(d=>d.id==='symbolic');
 const pointers=ids=>ids.map(id=>ic.references.find(r=>r.id===id).pointer);
 const primary=pointers(domain.evidenceIds),supplement=pointers(domain.contextIds);
 assert.ok(primary.some(x=>x.endsWith('/tenGodNarrative/surfacePatterns')));
 assert.ok(supplement.some(x=>x.endsWith('/tenGodNarrative/latentSupplements')));
 assert.ok(supplement.some(x=>x.endsWith('/structureContrast')));
 assert.ok(!primary.some(x=>x.endsWith('/structureContrast')));
 const i=c.patterns.findIndex(x=>x.id==='hurting-generates-wealth');
 assert.ok(i>=0);assert.ok(!primary.includes('/modules/classicalPatterns/patterns/'+i));
 assert.ok(supplement.includes('/modules/classicalPatterns/patterns/'+i));
 const j=c.patterns.findIndex(x=>x.id==='hurting-wears-resource');
 assert.ok(primary.includes('/modules/classicalPatterns/patterns/'+j));
 assert.ok(ic.interpretationGuidance.some(x=>x.includes('기본 해설은 천간과 지지 본기')));
});
test('full and compact preserve the same narrative; no native formation change',()=>{
 const args={birth,birthBasis:'verified-chart',policy:CLASSICAL_PATTERNS_VERSION};
 const compact=analyzeClassicalPatterns({...args,format:'compact'}),full=analyzeClassicalPatterns({...args,format:'full'});
 assert.deepEqual(expandClassicalPatterns(compact),full);
 assert.deepEqual(full.tenGodNarrative,n);
 assert.deepEqual(analyzeClassicalPatterns({...args,includeNonMatches:true}).tenGodNarrative,n);
 assert.deepEqual(full.patterns.filter(x=>x.family==='functional').map(x=>x.status),expandClassicalPatterns(c).patterns.filter(x=>x.family==='functional').map(x=>x.status));
});
test('restricted and partial do not claim hidden-only absence for an unknown hour',()=>{
 const partial=analyzeComprehensiveChart({...input,birth:{...birth,hh:null,mm:null}}).modules.classicalPatterns.tenGodNarrative;
 assert.equal(partial.status,'partial');assert.ok(partial.unresolvedSurfacePatternIds.length);
 assert.ok(partial.latentSupplements.filter(x=>x.scope!=='surface-pattern-supplement').every(x=>x.scope==='surface-unresolved'));
 const restricted=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart'}).modules.classicalPatterns.tenGodNarrative;
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.surfacePatterns,[]);assert.deepEqual(restricted.latentSupplements,[]);
});
test('60 varied charts: each observed pattern appears once per applicable narrative tier',()=>{
 for(let i=0;i<60;i++){
  const saju=getSaju({y:1980+i,m:i*5%12+1,d:i*7%27+1,hh:i*3%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'});
  const r=projectStructureContrast({saju},{birthBasis:'verified-chart'}),v=projectTenGodNarrative(r);
  assert.deepEqual(v.surfacePatterns.map(x=>x.patternId),r.functionalComparisons.filter(x=>x.surfaceWitnessCount>0).map(x=>x.patternId));
  assert.deepEqual(v.latentSupplements.map(x=>x.patternId),r.functionalComparisons.filter(x=>x.hiddenParticipantCounts['visible-and-hidden']>0).map(x=>x.patternId));
  assert.deepEqual(v.internalComposition.map(x=>x.patternId),r.functionalComparisons.filter(x=>x.hiddenParticipantCounts['hidden-only']>0).map(x=>x.patternId));
  assert.ok(v.internalComposition.every(x=>x.example.actorIds.every(id=>id.startsWith('hidden:'))&&!Object.hasOwn(x,'theme')));
  assert.ok(v.latentSupplements.every(x=>x.example.actorIds.some(id=>id.startsWith('visible:'))));
  for(const x of v.latentSupplements)assert.equal(x.scope,v.surfacePatterns.some(s=>s.patternId===x.patternId)?'surface-pattern-supplement':'hidden-only-observed');
 }
});
