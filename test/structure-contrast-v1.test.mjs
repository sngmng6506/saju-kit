import test from 'node:test';
import assert from 'node:assert/strict';
import {projectStructureContrast as project} from '../src/features/auxiliary/structure-contrast-v1.js';
import {projectPositionPatterns} from '../src/features/auxiliary/position-patterns-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {analyzeClassicalPatterns,expandClassicalPatterns,CLASSICAL_PATTERNS_VERSION} from '../src/features/auxiliary/classical-patterns-v1.js';
import {listFunctionalPatterns} from '../src/features/auxiliary/functional-patterns-v1.js';
import {getSaju} from '../src/core/calendar.js';
import {tenGodForStem} from '../src/core/natal.js';
import {stemInfo,elementRelation} from '../src/core/elements.js';
import {getHiddenStems} from '../src/core/hidden-stems.js';
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const input={policy:COMPREHENSIVE_CHART_VERSION,birth,birthBasis:'verified-chart',gender:'남'};
const result=analyzeComprehensiveChart({...input,includeInterpretationContext:true});
const c=result.modules.classicalPatterns.structureContrast;
const key=xs=>JSON.stringify(xs);
const get=(rows,id)=>rows.find(x=>x.id===id);
const pattern=id=>c.functionalComparisons.find(x=>x.patternId===id);
const local=id=>c.localWitnessReviews.find(x=>x.positionPatternId===id).witnesses[0];
const edge=w=>get(c.edgeReviews,w.edgeReviewIds[0]);
const profile=value=>c.elementProfiles.find(x=>x.value===value);
function checkNull(o){if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){if(k.startsWith('actual'))assert.equal(v,null,k);else if(k==='selectionAuthority')assert.equal(v,false);else checkNull(v);}}
test('surface aliases are one-to-one; latent elements and ten gods are not surface slots',()=>{
 assert.equal(c.nativeContextStatus,'diagnostic');
 assert.equal(c.inventory.surfaceSlotCount,8);
 assert.equal(new Set(c.inventory.surfaceAliases.map(x=>x.occurrenceId)).size,8);
 assert.equal(c.inventory.expandedOccurrenceCount,4+c.inventory.hiddenOccurrences.length);
 assert.equal(profile('water').surfaceCount,1);assert.equal(profile('water').expandedCount,4);
 assert.deepEqual(profile('water').additionalHiddenIds,['hidden:year:계','hidden:day:계','hidden:hour:계']);
 assert.equal(profile('wood').presence,'hidden-only-observed');
 assert.deepEqual(profile('wood').expandedOccurrenceIds,['hidden:hour:을']);
 assert.equal(c.tenGodProfiles.reduce((n,x)=>n+x.surfaceCount,0),7);
 assert.equal(c.tenGodProfiles.reduce((n,x)=>n+x.expandedCount,0),c.inventory.expandedOccurrenceCount-1);
 assert.equal(c.hourElementContrast.surfaceUnique,true);assert.equal(c.hourElementContrast.expandedUnique,false);
 assert.deepEqual(c.hourElementContrast.sameStemHiddenIds,[]);
 assert.deepEqual(c.hourElementContrast.sameElementOtherStemHiddenIds,profile('water').additionalHiddenIds);
 checkNull(c);
});
test('exact stem projection, same element, branch principal and reference are distinct',()=>{
 const hidden=id=>get(c.inventory.hiddenOccurrences,id);
 assert.equal(hidden('hidden:hour:을').projection.status,'no-external-match-observed');
 assert.equal(hidden('hidden:hour:을').hiddenRole,'residual');
 assert.deepEqual(hidden('hidden:hour:계').projection.sameElementOtherStemIds,['visible:hour']);
 assert.deepEqual(hidden('hidden:hour:계').projection.exactProjectionIds,[]);
 assert.equal(hidden('hidden:hour:무').surfaceAliasId,'surface:branch:hour');
 assert.equal(hidden('hidden:hour:무').projection.status,'no-external-match-observed');
 assert.equal(hidden('hidden:month:정').projection.status,'exact-projection-observed');
 assert.deepEqual(hidden('hidden:month:정').projection.exactProjectionIds,['visible:year']);
 assert.equal(hidden('hidden:day:신').projection.status,'day-reference-match-only');
 const root=c.inventory.visibleRoots.find(x=>x.actorId==='visible:hour').rootObservation;
 assert.equal(root.rootAxes.exactSubstantial,false);assert.equal(root.rootAxes.anySubstantial,true);
});
test('contested root axes retain null rather than false even for complete verified charts',()=>{
 const args={birth:{y:1990,m:9,d:20,hh:6,mm:10},birthBasis:'verified-chart',policy:CLASSICAL_PATTERNS_VERSION};
 const full=analyzeClassicalPatterns({...args,format:'full'});
 const compact=analyzeClassicalPatterns({...args,format:'compact'});
 assert.equal(full.structureContrast.completeHour,true);
 assert.deepEqual(compact.structureContrast,full.structureContrast);
 const roots=Object.fromEntries(full.structureContrast.inventory.visibleRoots.map(
  row=>[row.actorId,row.rootObservation.rootAxes],
 ));
 assert.equal(roots['visible:year'].exactSubstantial,false);
 assert.equal(roots['visible:month'].exactSubstantial,null);
 assert.equal(roots['visible:year'].anySubstantial,null);
 assert.equal(roots['visible:hour'].ownPillarSubstantial,null);
 assert.equal(roots['visible:year'].monthSubstantial,null);
});
test('same-pillar surface action is not confirmed; within-branch relation is not a graph edge',()=>{
 const r=local('hour:hurting-wears-resource');
 assert.equal(r.visibility,'surface');assert.equal(r.depth,'surface');
 assert.deepEqual(r.actorIds,['hidden:hour:무','visible:hour']);
 assert.equal(edge(r).evidenceStatus,'native-action-context');
 assert.equal(edge(r).graphEdge,true);
 assert.equal(edge(r).nativeAction.sourceBasis,'hidden-access-review');
 assert.ok(edge(r).nativeAction.contextBlockers.includes('hidden-participant-access-unresolved'));
 for(const x of ['hour:food-generates-wealth','hour:wealth-controls-resource']){
  const w=local(x);assert.equal(w.visibility,'hidden-required');assert.equal(w.depth,'hidden-residual');assert.equal(w.placement,'within-single-branch');
  assert.equal(edge(w).evidenceStatus,'native-within-branch-context');assert.equal(edge(w).graphEdge,false);
 }
 const w=local('hour:hurting-generates-wealth');
 assert.equal(w.visibility,'hidden-required');assert.equal(w.placement,'same-pillar');assert.equal(edge(w).graphEdge,true);
 assert.equal(pattern('hurting-generates-wealth').contrast,'hidden-required-only');
 assert.equal(pattern('hurting-wears-resource').contrast,'surface-with-hidden-additions');
 assert.ok(c.summary.surfaceMatchedPatternIds.includes('hurting-wears-resource'));
 assert.ok(c.summary.hiddenRequiredOnlyPatternIds.includes('hurting-generates-wealth'));
 checkNull(c);
});
test('compact, full and comprehensive preserve the same contrast and exact native links',()=>{
 const args={birth,birthBasis:'verified-chart',policy:CLASSICAL_PATTERNS_VERSION};
 const compact=analyzeClassicalPatterns({...args,format:'compact'}),full=analyzeClassicalPatterns({...args,format:'full'});
 assert.deepEqual(expandClassicalPatterns(compact),full);assert.deepEqual(full.structureContrast,c);
 assert.deepEqual(analyzeClassicalPatterns({...args,format:'full',includeNonMatches:true}).structureContrast,c);
 assert.ok(result.modules.interpretationContext.references.some(x=>x.pointer.endsWith('/classicalPatterns/structureContrast')&&x.independentEvidence===false));
 for(const p of c.functionalComparisons){
  const source=get(full.patterns,p.patternId);
  const ws=source?.analysis?.witnesses??source?.witnesses??[];
  for(const w of [...p.surfaceWitnesses,...p.hiddenWitnessExamples])for(const i of w.nativeWitnessIndices)assert.deepEqual(ws[i].participantIds,w.actorIds);
 }
});
test('incomplete hour does not confirm absence; restricted chart exposes no derived rows',()=>{
 const partial=analyzeComprehensiveChart({...input,birth:{...birth,hh:null,mm:null}}).modules.classicalPatterns.structureContrast;
 assert.equal(partial.status,'partial');assert.equal(partial.inventory.surfaceSlotCount,6);assert.equal(partial.hourElementContrast,null);
 assert.ok(partial.elementProfiles.some(x=>x.presence==='undetermined'));
 assert.ok(partial.functionalComparisons.some(x=>x.surfaceStatus==='undetermined'));
 assert.ok(partial.inventory.hiddenOccurrences.every(x=>x.projection.coverage==='partial'));
 const restricted=project({saju:getSaju(birth)},{birthBasis:'provisional-chart'});
 assert.equal(restricted.inventory,null);assert.equal(restricted.summary,null);assert.deepEqual(restricted.edgeReviews,[]);
});
const positions=['year','month','day','hour'];
function inventory(saju){
 const p=saju.pillars,day=p.day.stem,make=(stem,id,principal)=>({stem,id,principal,tenGod:tenGodForStem(day,stem),element:stemInfo(stem).element});
 return positions.flatMap(k=>[
  ...(k==='day'?[]:[make(p[k].stem,'visible:'+k,true)]),
  ...getHiddenStems(p[k].branch).map(h=>make(h.stem,'hidden:'+k+':'+h.stem,h.role==='principal'))
 ]);
}
function brute(rule,inventory){
 let tuples=[[]];for(const gods of rule.roles)tuples=tuples.flatMap(t=>inventory.filter(a=>!t.includes(a)&&gods.includes(a.tenGod)).map(a=>[...t,a]));
 return tuples.filter(t=>rule.edges.every(([a,b,kind])=>{const r=elementRelation(t[a].element,t[b].element);return r.type===kind&&r.direction==='left-to-right';})).map(t=>t.map(a=>a.id));
}
test('60 varied charts: independently enumerated role tuples, aliases, samples, edge IDs, counts',()=>{
 const rules=listFunctionalPatterns();
 for(let i=0;i<60;i++){
  const saju=getSaju({y:1980+i,m:i*5%12+1,d:i*7%27+1,hh:i*3%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'});
  const r=project({saju},{birthBasis:'verified-chart',positionPatterns:projectPositionPatterns(saju,{birthBasis:'verified-chart'})});
  const inv=inventory(saju);
  assert.equal(r.nativeContextStatus,'unavailable');
  for(const rule of rules){
   const actual=r.functionalComparisons.find(x=>x.patternId===rule.id),e=brute(rule,inv),s=brute(rule,inv.filter(x=>x.principal));
   const sk=new Set(s.map(key)),ek=new Set(e.map(key));
   assert.equal(actual.surfaceWitnessCount,s.length);assert.equal(actual.expandedWitnessCount,e.length);
   assert.equal(actual.additionalHiddenWitnessCount,e.length-s.length);
   assert.equal(Object.values(actual.hiddenDepthCounts).reduce((a,b)=>a+b,0),e.length-s.length);
   assert.deepEqual(actual.surfaceWitnesses.map(w=>w.actorIds),s);
   assert.equal(actual.hiddenWitnessExamples.length,Math.min(4,e.length-s.length));
   assert.equal(actual.hiddenWitnessOmittedCount,e.length-s.length-actual.hiddenWitnessExamples.length);
   for(const w of actual.hiddenWitnessExamples){assert.ok(ek.has(key(w.actorIds)));assert.ok(!sk.has(key(w.actorIds)));assert.ok(w.additionalHiddenIds.length);}
   for(const w of [...actual.surfaceWitnesses,...actual.hiddenWitnessExamples]){
    assert.equal(w.edgeReviewIds.length,rule.edges.length);
    rule.edges.forEach(([a,b,kind],i)=>{const edge=get(r.edgeReviews,w.edgeReviewIds[i]);assert.deepEqual([edge.from,edge.to,edge.kind],[w.actorIds[a],w.actorIds[b],kind]);});
   }
  }
  checkNull(r);
 }
});
test('exact native-linked hidden tuples survive sampling, unmatched native indices remain explicit',()=>{
 const saju=getSaju(birth),inv=inventory(saju),rule=listFunctionalPatterns().find(x=>x.id==='wealth-supplies-insufficient-killing');
 const tuples=brute(rule,inv);assert.ok(tuples.length>8);
 const source={patterns:[{id:rule.id,status:'native-route-linked',witnesses:[...tuples.slice(-6).map(participantIds=>({participantIds})),{participantIds:['unknown']}]}]};
 const r=project({saju},{birthBasis:'verified-chart',functional:source});
 const p=r.functionalComparisons.find(x=>x.patternId===rule.id);
 assert.equal(p.hiddenWitnessExamples.length,10);
 assert.deepEqual(p.hiddenWitnessExamples.flatMap(w=>w.nativeWitnessIndices),[0,1,2,3,4,5]);
 assert.deepEqual(p.unmatchedNativeWitnessIndices,[6]);
 assert.equal(p.hiddenWitnessOmittedCount,tuples.length-10);
});
