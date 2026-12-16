import test from 'node:test';
import assert from 'node:assert/strict';
import {groupFormationHypotheses as group,compareNatalDirections as directions,compareJointHypotheses as joint} from '../src/features/service/hypothesis-comparison-v1.js';
import {solveDirectionalCoexistence as solveD} from '../src/features/service/parallel-formation-direction-model-v1.js';
import {solveAllocationCoexistence as solveA} from '../src/features/service/parallel-formation-allocation-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
const candidate=(id,family,state='support',kind='ordinary',priority='alternative')=>({id,family,kind,ordinaryPriority:priority,directions:{support:state==='support'?['water']:[],opposition:state==='opposition'?['water']:[],mixed:state==='mixed'?['water']:[]}});
const planRow=(id,choices,exhaustive=true)=>({id,modeled:true,exhaustive,plans:choices.map((p,i)=>({id:'p'+i,partnerPairs:[['x',p]]}))});
const review=(cs,rows,opts)=>joint(group(cs),solveD(cs),solveA(rows),opts);
const water=cs=>directions(group(cs)).find(r=>r.element==='water');
test('family aliases retained; special pairs not grouped; no consensus through missing variants',()=>{
 const cs=[candidate('a1','killing','support','ordinary','preferred'),candidate('a2','killing','unassigned'),candidate('b','officer'),candidate('h1','huaqi','support','special'),candidate('h2','huaqi','support','special')];
 const gs=group(cs);
 assert.equal(gs.length,4);
 assert.equal(gs[0].priority,'preferred-ordinary-family');
 assert.deepEqual(gs[0].candidates.map(c=>c.id),['a1','a2']);
 assert.equal(water(cs).commonDirection,null);
 assert.equal(water(cs).byHypothesis[0].consensus,'variant-dependent');
 assert.equal(water(cs.filter(c=>c.id!=='a2')).commonDirection,'support');
 assert.equal(water([cs[0]]).commonDirection,null);
 assert.equal(water([candidate('m','killing','mixed'),cs[2]]).commonDirection,null);
});
test('variant and cross-family tension are distinguished',()=>{
 const r=water([candidate('a1','killing'),candidate('a2','killing','opposition'),candidate('b','officer')]);
 assert.deepEqual(r.withinHypothesisTensions,['ordinary-family:killing']);
 assert.deepEqual(r.crossTensions,[{supportHypothesisId:'ordinary-family:officer',oppositionHypothesisId:'ordinary-family:killing',consensusConflict:false}]);
 assert.equal(r.commonDirection,null);
});
test('joint witness must be the same variant in both models',()=>{
 const cs=[candidate('a1','killing'),candidate('a2','killing','opposition'),candidate('b','officer')];
 const r=review(cs,[planRow('a1',['b']),planRow('a2',['a']),planRow('b',['a'])]);
 const ab=r.subsets.at(-1);
 assert.equal(ab.totalVariantCombinations,2);
 assert.equal(ab.state,'joint-model-conflict');
 assert.equal(ab.modelConflictCount,2);
 assert.equal(ab.bothModelWitnessCount,0);
 assert.deepEqual(r.minimalModelConflictSets,[['ordinary-family:killing','ordinary-family:officer']]);
 assert.equal(r.maximumWitnessedSize,1);
 assert.equal(r.actualCompatibility,null);
});
test('exact common partner can support co-observation; higher-order conflict retained',()=>{
 const cs=[candidate('a','killing'),candidate('b','officer'),candidate('c','huaqi','support','special')];
 const r=review(cs,[planRow('a',['a','b']),planRow('b',['a','c']),planRow('c',['b','c'])]);
 assert.ok(r.subsets.filter(s=>s.hypothesisIds.length===2).every(s=>s.state==='joint-model-witness'));
 assert.equal(r.subsets.at(-1).state,'joint-model-conflict');
 assert.deepEqual(r.minimalModelConflictSets,[['ordinary-family:killing','ordinary-family:officer','c']]);
 assert.equal(r.maximumWitnessedSize,2);
});
test('missing allocation, unassigned direction, and truncated search never imply disproof',()=>{
 const cs=[candidate('a','killing'),candidate('b','officer','unassigned')];
 const r=review(cs,[planRow('a',['a']),{id:'b',modeled:false,reason:'unmodeled'}]);
 assert.equal(r.subsets.at(-1).state,'unresolved');
 assert.equal(r.maximumWitnessedSize,null);
 assert.equal(r.maximalWitnessedSubsets,null);
 assert.equal(review(cs,[planRow('a',['a']),planRow('b',['b'])],{visitLimit:0}).subsets.at(-1).state,'unresolved');
 assert.equal(review([candidate('a','killing'),candidate('b','officer')],[planRow('a',['a'],false),planRow('b',['b'])]).subsets.at(-1).state,'unresolved');
 assert.equal(review(Array.from({length:11},(_,i)=>candidate('a'+i,'h'+i)),[]).status,'hypothesis-budget-exceeded');
 assert.throws(()=>group([cs[0],cs[0]]));
});
test('128 deterministic populations against direct enumeration of variants and allocation partners',()=>{
 let seed=137;const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>16)%n;
 for(let k=0;k<128;k++){
  const cs=[],rows=[];
  for(let f=0;f<3;f++)for(let i=0,n=1+rand(2);i<n;i++){
   const id=f+':'+i;
   cs.push(candidate(id,'f'+f,rand(2)?'support':'opposition'));
   rows.push(planRow(id,Array.from({length:rand(4)},()=>String(rand(3)))));
  }
  const gs=group(cs),r=review(cs,rows);
  assert.equal(r.status,'determinate-within-models');
  for(const sub of r.subsets){
   const selected=gs.filter(g=>sub.hypothesisIds.includes(g.id)),tuples=selected.reduce((args,g)=>args.flatMap(a=>g.candidates.map(c=>[...a,c])),[[]]);
   const valid=tuples.filter(t=>t.every(c=>c.directions.support.length===t[0].directions.support.length)&&['0','1','2'].some(p=>t.every(c=>rows.find(r=>r.id===c.id).plans.some(plan=>plan.partnerPairs[0][1]===p))));
   assert.equal(sub.bothModelWitnessCount,valid.length);
   assert.equal(sub.state,valid.length?'joint-model-witness':'joint-model-conflict');
  }
 }
});
const input={policy:COMPREHENSIVE_CHART_VERSION,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2087,m:6,d:13,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
function resolve(r,p){return p.split('/').slice(1).reduce((o,k)=>{k=k.replaceAll('~1','/').replaceAll('~0','~');assert.ok(o!=null&&Object.hasOwn(o,k),p);return o[k];},r);}
function checkPointers(result,obj){
 if(!obj||typeof obj!=='object')return;
 for(const [k,v] of Object.entries(obj)){
  if(k.toLowerCase().endsWith('pointer')&&typeof v==='string')resolve(result,v);
  else if(k.toLowerCase().endsWith('pointers')&&Array.isArray(v))v.forEach(p=>resolve(result,p));
  else checkPointers(result,v);
 }
}
test('comprehensive: aliases, conditional water conflict, methods, exact temporal provenance and null authority',()=>{
 const r=analyzeComprehensiveChart({...input,includeHypothesisSynthesis:true,includeBodyUseTransition:true,includeInterpretationContext:true});
 const h=r.modules.hypothesisSynthesis,p=r.modules.parallelFormationReview;
 assert.equal(h.status,'diagnostic');
 assert.equal(h.coverage.nativeCandidateCount,4);
 assert.equal(h.coverage.hypothesisCount,3);
 const [k,o,s]=h.hypotheses;
 assert.equal(k.family,'killing');
 assert.equal(k.priority,'preferred-ordinary-family');
 assert.equal(k.sharedAnchorReferences[0].candidateIds.length,2);
 assert.equal(o.family,'officer');
 assert.equal(s.family,'huaqi');
 assert.ok(s.variants.every(v=>v.methodScenarios.length===0));
 assert.ok(k.variants.every(v=>v.formationAssessment.conditionalPossibility.state==='not-modeled'));
 assert.equal(o.variants[0].formationAssessment.routeCoverage.damageWitnesses,4);
 assert.equal(s.variants[0].formationAssessment.conditionalPossibility.state,'conditional-model-witness');
 assert.ok(h.natalDirections.every(d=>d.commonDirection===null));
 assert.equal(h.natalDirections.find(d=>d.element==='water').state,'cross-hypothesis-tension');
 assert.equal(h.jointHypotheses.subsets.find(s=>s.hypothesisIds.join()===k.id+','+o.id).state,'unresolved');
 assert.equal(h.jointHypotheses.subsets.find(x=>x.hypothesisIds.join()===o.id+','+s.id).state,'joint-model-conflict');
 for(const v of h.hypotheses.flatMap(g=>g.variants)){
  assert.equal(resolve(r,v.sourcePointer).id,v.candidateId);
  assert.equal(v.formationAssessment.actualFormation,null);
  assert.equal(v.patternUse.actualUsefulElement,null);
 }
 assert.ok(h.sharedOrdinaryMethodMemberships.length);
 assert.equal(h.bodyUseContext.scope,'shared-relative-context-not-candidate-specific');
 for(const c of h.frames[0].candidateRoutes){
  const native=p.candidates.find(v=>v.id===c.candidateId);
  for(const g of c.groups)for(const pointer of g.sourcePointers){
   const row=resolve(r,pointer);
   assert.equal(row.evidence.candidateId,native.nativeCandidateId);
   assert.equal(row.evidence.ruleId,g.ruleId);
  }
  if(c.hypothesisId===k.id)assert.ok(c.groups.some(g=>g.ruleId==='killing-food'&&g.requiredTransitLayers.includes('daeun')));
 }
 assert.equal(h.actualOutcome,null);
 assert.equal(h.selectedHypothesisId,null);
 checkPointers(r,h);
 const ic=r.modules.interpretationContext;
 const subset=ic.domainCoverage.find(d=>d.id==='pattern').evidenceIds;
 assert.ok(ic.references.some(x=>subset.includes(x.id)&&x.pointer.endsWith('/hypothesisSynthesis/jointHypotheses')));
});
test('opt-in is additive and strict input/scope guards retain unknowns',()=>{
 const r=analyzeComprehensiveChart(input),p=analyzeComprehensiveChart({...input,includeParallelFormationReview:true}),h=analyzeComprehensiveChart({...input,includeHypothesisSynthesis:true});
 assert.equal(r.modules.hypothesisSynthesis,undefined);
 const {hypothesisSynthesis,...rest}=h.modules;
 assert.deepEqual(rest,p.modules);
 assert.equal(hypothesisSynthesis.bodyUseContext,null);
 assert.throws(()=>analyzeComprehensiveChart({...input,includeHypothesisSynthesis:true,includeParallelFormationReview:false}));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeHypothesisSynthesis:'true'}));
 const restricted=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',includeHypothesisSynthesis:true}).modules.hypothesisSynthesis;
 assert.equal(restricted.status,'restricted');
 assert.deepEqual(restricted.hypotheses,[]);
 assert.equal(restricted.jointHypotheses,null);
});
test('24 diverse synthetic charts preserve coverage and all source pointers',()=>{
 for(let i=0;i<24;i++){
  const r=analyzeComprehensiveChart({...input,birth:{y:1990+i,m:(i*5)%12+1,d:(i*7)%27+1,hh:(i*3)%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'},targets:undefined,includeHypothesisSynthesis:true});
  const h=r.modules.hypothesisSynthesis,p=r.modules.parallelFormationReview;
  assert.equal(h.coverage.nativeCandidateCount,p.candidates.length);
  assert.deepEqual(h.hypotheses.flatMap(g=>g.candidateIds).sort(),p.candidates.map(c=>c.id).sort());
  assert.equal(h.actualUsefulElement,null);
  checkPointers(r,h);
 }
});
