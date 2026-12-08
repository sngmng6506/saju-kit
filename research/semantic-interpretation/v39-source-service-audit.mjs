import assert from 'node:assert/strict';
import {analyzeSourceExplanation,SOURCE_EXPLANATION_VERSION} from 'saju-kit/service';
import {observeSourceComparison} from './source-comparison-v1.mjs';
import {performance} from 'node:perf_hooks';
const n={charts:0,restricted:0,parity:0,isolated:0,baselineMs:0,sharedMs:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},input={birth,birthBasis:'verified-chart'};
 let t=performance.now();const old=observeSourceComparison(input);n.baselineMs+=performance.now()-t;
 t=performance.now();const r=analyzeSourceExplanation({...input,policy:SOURCE_EXPLANATION_VERSION});n.sharedMs+=performance.now()-t;
 const {version,empiricallyValidated,limitations,...rest}=r,{version:ov,limitations:ol,...expected}=old;
 assert.deepEqual(rest,expected);assert.deepEqual(limitations.slice(0,ol.length),ol);assert.equal(empiricallyValidated,false);n.parity++;
 r.edges.length=0;assert.deepEqual(analyzeSourceExplanation({...input,policy:SOURCE_EXPLANATION_VERSION}).edges,old.edges);n.isolated++;
 const x=analyzeSourceExplanation({...input,birthBasis:'provisional-chart',policy:SOURCE_EXPLANATION_VERSION});assert.equal(x.status,'restricted');assert.deepEqual(x.edges,[]);n.restricted++;n.charts++;
}
assert.equal(analyzeSourceExplanation({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:SOURCE_EXPLANATION_VERSION}).status,'restricted');
assert.throws(()=>analyzeSourceExplanation({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:SOURCE_EXPLANATION_VERSION,targets:[]}));
console.log('V39_SOURCE_SERVICE '+JSON.stringify(n));
