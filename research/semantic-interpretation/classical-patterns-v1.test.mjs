import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeClassicalPatterns,expandClassicalPatterns,CLASSICAL_PATTERNS_VERSION,analyzeNamedPatterns,NAMED_PATTERNS_VERSION,analyzeSeasonalStemPatterns,SEASONAL_STEM_PATTERNS_VERSION,analyzeWholeChartPatterns,WHOLE_CHART_PATTERNS_VERSION,analyzeFunctionalPatterns,FUNCTIONAL_PATTERNS_VERSION,getPatternLiterature} from 'saju-kit/service';
import {projectClassicalPatterns} from '../../src/features/auxiliary/classical-patterns-v1.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
import {projectNamedPatterns} from '../../src/features/auxiliary/named-patterns-v1.js';
import {projectSeasonalStemPatterns} from '../../src/features/auxiliary/seasonal-stem-patterns-v1.js';
import {projectWholeChartPatterns} from '../../src/features/auxiliary/whole-chart-patterns-v1.js';
import {projectFunctionalPatterns} from '../../src/features/auxiliary/functional-patterns-v1.js';
const policy=CLASSICAL_PATTERNS_VERSION,birthBasis='verified-chart';
const birthFor=i=>({y:1965+(i*17)%59,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0});
const prep=input=>prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true});
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
test('exact projection parity and lossless serialized compaction across 60 charts',()=>{
 let charts=0,reviews=0,shown=0,refs=0,partial=0,sharedLinks=0;
 const savings=[],fullSizes=[],compactSizes=[];
 for(let i=0;i<60;i++){
 const birth=birthFor(i);if(i%10===0){birth.hh=null;birth.mm=null;}
 const input={birth,birthBasis,policy,includeNonMatches:true},p=prep(input);
 const full=projectClassicalPatterns(p,{...input,format:'full'}),compact=projectClassicalPatterns(p,input);
 const restored=expandClassicalPatterns(JSON.parse(JSON.stringify(compact)));
 assert.deepEqual(restored,JSON.parse(JSON.stringify(full)));
 assert.equal(full.patterns.length,55);assert.equal(full.summary.evaluated,55);assert.equal(Object.values(full.summary.counts).reduce((a,b)=>a+b,0),55);
 const native=[projectNamedPatterns(p.saju,input),projectSeasonalStemPatterns(p.saju,input),projectWholeChartPatterns(p.saju,input),projectFunctionalPatterns(p,input)];
 assert.deepEqual(full.patterns.map(r=>r.analysis),native.flatMap(r=>r.patterns));assert.deepEqual(full.actors,native[3].actors);
 for(const r of full.patterns){
 assert.deepEqual(r.literature,getPatternLiterature(r.id));assert.equal(r.actualFormation,null);assert.equal(r.presentation.mayClaimFormation,false);assert.equal(r.presentation.mayClaimPersonalOutcome,false);
 if(r.family==='functional'){
 assert.deepEqual(r.presentation.nativeStates,[...new Set(r.analysis.witnesses.flatMap(w=>w.routeRefs.map(q=>q.state)))].sort());
 refs+=r.analysis.witnesses.reduce((n,w)=>n+w.routeRefs.length,0);
 if(r.status==='structural-match')assert.equal(r.presentation.level,'coexistence-only');
 }
 reviews++;
 }
 const filtered=projectClassicalPatterns(p,{...input,includeNonMatches:false,format:'full'});
 assert.deepEqual(filtered.patterns,full.patterns.filter(r=>r.status!=='not-matched'));assert.deepEqual(filtered.summary.counts,full.summary.counts);
 for(const link of filtered.links){assert.ok(link.patternIds.every(id=>filtered.patterns.some(r=>r.id===id)));assert.equal(link.independentEvidence,false);sharedLinks++;}
 assert.ok(bytes(compact)<bytes(full));
 fullSizes.push(bytes(full));compactSizes.push(bytes(compact));savings.push(1-bytes(compact)/bytes(full));
 shown+=filtered.patterns.length;partial+=Number(!full.completeHour);charts++;
 }
 assert.ok(refs>0);
 console.log('V40_CLASSICAL '+JSON.stringify({charts,reviews,shown,refs,partial,sharedLinks,medianFullBytes:median(fullSizes),medianCompactBytes:median(compactSizes),medianSaving:median(savings)}));
});
test('public wrappers, filtered display, provisional gate and invalid references',()=>{
 const input={birth:birthFor(3),birthBasis,policy,includeNonMatches:true};
 const full=analyzeClassicalPatterns({...input,format:'full'}),compact=analyzeClassicalPatterns(input);
 assert.deepEqual(expandClassicalPatterns(compact),full);
 const separate=[analyzeNamedPatterns({...input,policy:NAMED_PATTERNS_VERSION}),analyzeSeasonalStemPatterns({...input,policy:SEASONAL_STEM_PATTERNS_VERSION}),analyzeWholeChartPatterns({...input,policy:WHOLE_CHART_PATTERNS_VERSION}),analyzeFunctionalPatterns({...input,policy:FUNCTIONAL_PATTERNS_VERSION})];
 assert.deepEqual(full.patterns.map(r=>r.analysis),separate.flatMap(m=>m.patterns));
 const restricted=analyzeClassicalPatterns({...input,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');assert.equal(restricted.chart,null);assert.equal(restricted.patterns.length,0);assert.equal(restricted.actors.length,0);assert.equal(restricted.summary.evaluated,0);
 assert.deepEqual(expandClassicalPatterns(restricted).patterns,[]);
 const tampered=structuredClone(compact);tampered.patterns[0].sharedFields.push('__proto__');assert.throws(()=>expandClassicalPatterns(tampered));
 const bad=structuredClone(compact),f=bad.patterns.find(r=>r.family==='functional');f.analysis.witnesses.push({routeRefIndices:[-1]});assert.throws(()=>expandClassicalPatterns(bad));
 assert.throws(()=>analyzeClassicalPatterns({...input,format:'wrong'}));assert.throws(()=>analyzeClassicalPatterns({...input,target:{}}));
 const detached=expandClassicalPatterns(compact);detached.patterns[0].literature.name='mutated';assert.notEqual(compact.patterns[0].literature.name,'mutated');
});
test('paired timing observation against four independent public calls plus literature lookup',()=>{
 const combined=[],separate=[];
 const runSeparate=input=>[analyzeNamedPatterns({...input,policy:NAMED_PATTERNS_VERSION}),analyzeSeasonalStemPatterns({...input,policy:SEASONAL_STEM_PATTERNS_VERSION}),analyzeWholeChartPatterns({...input,policy:WHOLE_CHART_PATTERNS_VERSION}),analyzeFunctionalPatterns({...input,policy:FUNCTIONAL_PATTERNS_VERSION})].flatMap(m=>m.patterns).map(row=>({row,literature:getPatternLiterature(row.id)}));
 const warm={birth:birthFor(1),birthBasis,policy};analyzeClassicalPatterns(warm);runSeparate(warm);
 for(let i=0;i<12;i++){
 const input={birth:birthFor(i+10),birthBasis,policy};
 const timed=(f,arr)=>{const t=performance.now();const x=f();arr.push(performance.now()-t);return x;};
 let a,b;if(i%2){b=timed(()=>runSeparate(input),separate);a=timed(()=>analyzeClassicalPatterns(input),combined);}else{a=timed(()=>analyzeClassicalPatterns(input),combined);b=timed(()=>runSeparate(input),separate);}
 assert.deepEqual(a.patterns.map(r=>r.id),b.map(r=>r.row.id));
 }
 console.log('V40_CLASSICAL_TIMING '+JSON.stringify({pairs:12,medianCombinedMs:median(combined),medianSeparateMs:median(separate),medianPairedRatio:median(combined.map((x,i)=>x/separate[i]))}));
});
