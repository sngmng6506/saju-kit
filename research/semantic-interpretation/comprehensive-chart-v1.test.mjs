import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION,analyzeAuxiliaryCycles,AUXILIARY_CYCLES_VERSION,analyzeClassicalPatterns,CLASSICAL_PATTERNS_VERSION} from 'saju-kit/service';
const policy=COMPREHENSIVE_CHART_VERSION;
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const birthFor=i=>({y:1970+(i*17)%50,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0});
const separate=input=>{
 const {birth,birthBasis,gender,age,targets,cycleTarget,kinshipConvention,referencePositions,referenceDetail,classicalFormat,includeNonMatches}=input;
 return {
 unified:analyzeUnifiedExplanation({birth,birthBasis,gender,targets,kinshipConvention,convention:kinshipConvention,referencePositions,referenceDetail,policy:UNIFIED_EXPLANATION_VERSION}),
 cycles:analyzeAuxiliaryCycles({birth,birthBasis,age,gender,target:cycleTarget,policy:AUXILIARY_CYCLES_VERSION}),
 classicalPatterns:analyzeClassicalPatterns({birth,birthBasis,format:classicalFormat,includeNonMatches,policy:CLASSICAL_PATTERNS_VERSION})
 };
};
test('shared preparation preserves all three original module results exactly',()=>{
 let charts=0,partial=0,restricted=0,frames=0,patterns=0,derivedLinks=0;
 const combined=[],independent=[];
 const target={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
 for(let i=0;i<24;i++){
 const birth=birthFor(i);
 if(i%6===0){birth.hh=null;birth.mm=null;}
 if(i===4)birth.calendar='lunar';
 if(i===5)birth.timezone='Asia/Tokyo';
 const input={birth,birthBasis:i%8===7?'provisional-chart':'verified-chart',policy,
 ...(i%4===1?{age:30,gender:'남',kinshipConvention:'classical-male-chart'}:{}),
 ...(i%6===2?{targets:[target,{...target,m:7}],cycleTarget:target,gender:'여'}:{}),
 ...(i%5===0?{referencePositions:['day'],classicalFormat:'full',includeNonMatches:true}:{})};
 const t=performance.now(),a=analyzeComprehensiveChart(input);combined.push(performance.now()-t);
 const u=performance.now(),b=separate(input);independent.push(performance.now()-u);
 assert.deepEqual(a.modules,b,'module parity '+i);
 assert.equal(a.selectionAuthority,false);assert.equal(a.actualOutcome,null);
 assert.equal(a.completeHour,b.unified.chart.completeHour);
 assert.equal(a.requested.temporalFrames,input.targets?.length??0);
 assert.equal(a.requested.minorLuck,input.age!==undefined);assert.equal(a.requested.cycleTarget,input.cycleTarget!==undefined);
 assert.equal(a.modules.cycles.modules.minorLuck===null,input.age===undefined);
 if(input.birthBasis==='provisional-chart'){
 assert.equal(a.status,'restricted');assert.equal(a.modules.classicalPatterns.patterns.length,0);assert.equal(a.modules.cycles.derivedLinks.length,0);restricted++;
 }
 if(!a.completeHour)partial++;
 frames+=a.modules.unified.temporal?.frames.length??0;patterns+=a.modules.classicalPatterns.patterns.length;derivedLinks+=a.modules.cycles.derivedLinks.length;charts++;
 }
 console.log('V41_COMPREHENSIVE '+JSON.stringify({charts,moduleComparisons:3*charts,partial,restricted,frames,patterns,derivedLinks,medianCombinedMs:median(combined),medianIndependentMs:median(independent),medianPairedRatio:median(combined.map((x,i)=>x/independent[i]))}));
});
test('strict options and no implicit temporal or age selection',()=>{
 const input={birth:birthFor(1),birthBasis:'verified-chart',policy};
 const r=analyzeComprehensiveChart(input);
 assert.equal(r.modules.unified.temporal,null);assert.equal(r.modules.cycles.modules.minorLuck,null);assert.equal(r.modules.cycles.modules.gongmang.temporal,null);
 for(const x of [{policy:'wrong'},{birthBasis:'wrong'},{age:0},{gender:null},{target:{}},{targets:[]},{cycleTarget:null},{referencePositions:['day','day']},{referenceDetail:'wrong'},{kinshipConvention:'wrong'},{classicalFormat:'wrong'},{includeNonMatches:'yes'}])assert.throws(()=>analyzeComprehensiveChart({...input,...x}));
 assert.deepEqual(analyzeComprehensiveChart({...input,prepared:{saju:null},chart:null}),r);
 const copy=structuredClone(r);copy.modules.unified.chart.pillars.day.stem='mutation';assert.notEqual(r.modules.unified.chart.pillars.day.stem,'mutation');
});
