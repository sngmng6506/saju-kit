import assert from 'node:assert/strict';
import {analyzePalaceExplanation,PALACE_EXPLANATION_VERSION,analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION} from 'saju-kit/service';
import {analyzePalaceKinshipTemporal} from './palace-kinship-temporal-v1.mjs';
const counts={complete:0,restricted:0,partial:0,withTargets:0,frames:0,parity:0,isolated:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},convention=i%2?'classical-female-chart':'classical-male-chart';
 const input={birth,birthBasis:'verified-chart',convention,kinshipConvention:convention,gender:i%2?'여':'남',...(i%3?{targets:[{y:2025,m:3,d:8,hh:9,mm:17,timeBasis:'UTC+09:00'},{y:2026,m:9,d:23,hh:9,mm:17,timeBasis:'UTC+09:00'}]}:{})};
 const r=analyzePalaceExplanation({...input,policy:PALACE_EXPLANATION_VERSION}),old=analyzePalaceKinshipTemporal(input);
 const {relations,...kinship}=old.natal,{functional,...relationContext}=relations,{unified,...palaceContext}=functional;
 assert.deepEqual(r.unified,unified);assert.deepEqual(r.unified,analyzeUnifiedExplanation({...input,policy:UNIFIED_EXPLANATION_VERSION}));assert.deepEqual(r.palaceContext,palaceContext);assert.deepEqual(r.relationContext,relationContext);assert.deepEqual(r.kinship,kinship);assert.deepEqual(r.temporalContext.frames,old.frames);assert.deepEqual(r.temporalContext.transitions,old.transitions);
 const before=JSON.stringify(r);r.palaceContext.limitations.push('mutation-test');assert.equal(JSON.stringify(analyzePalaceExplanation({...input,policy:PALACE_EXPLANATION_VERSION})),before);
 counts.complete++;counts.parity++;counts.isolated++;counts.withTargets+=Number(!!input.targets);counts.frames+=r.temporalContext.frames.length;
 const x=analyzePalaceExplanation({...input,birthBasis:'provisional-chart',policy:PALACE_EXPLANATION_VERSION});assert.equal(x.status,'restricted');assert.deepEqual(x.palaceContext.palaces,[]);assert.deepEqual(x.kinship.sources,[]);assert.deepEqual(x.temporalContext.frames,[]);counts.restricted++;
}
const p=analyzePalaceExplanation({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:PALACE_EXPLANATION_VERSION});assert.equal(p.status,'restricted');assert.deepEqual(p.relationContext.edges,[]);counts.partial++;
assert.throws(()=>analyzePalaceExplanation({birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'verified-chart',policy:PALACE_EXPLANATION_VERSION,convention:'classical-male-chart',kinshipConvention:'classical-female-chart'}));
console.log('V38_PALACE_SERVICE '+JSON.stringify(counts));
