import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {buildTemporalTimeline} from '../../src/features/service/temporal-explanation-timeline-v1.js';
import {analyzeTemporalExplanationTimeline,TEMPORAL_EXPLANATION_TIMELINE_VERSION} from 'saju-kit/service';
const cases=[
 {birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'남'},
 {birth:{y:1973,m:6,d:23,hh:12,mm:30},birthBasis:'verified-chart',gender:'여'},
 {birth:{y:1972,m:11,d:13,hh:0,mm:0},birthBasis:'verified-chart',gender:'남'},
 {birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',gender:'남'},
 {birth:{y:1996,m:2,d:11,hh:12,mm:0},birthBasis:'provisional-chart',gender:'남'}
];
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const results=[];
for(const [i,c] of cases.entries())for(const n of [1,3,12]){
 const input={...c,policy:TEMPORAL_EXPLANATION_TIMELINE_VERSION,targets:Array.from({length:n},(_,m)=>({y:2026,m:m+1,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
 const baseline=buildTemporalTimeline(input,false),fast=analyzeTemporalExplanationTimeline(input);
 assert.deepEqual(fast,baseline);
 assert.equal(JSON.stringify(fast),JSON.stringify(baseline));
 const a=[],b=[];
 for(let k=0;k<3;k++)for(const reuse of k%2?[true,false]:[false,true]){
  const t=performance.now(),r=buildTemporalTimeline(input,reuse),elapsed=performance.now()-t;
  assert.deepEqual(r,baseline);(reuse?b:a).push(elapsed);
 }
 results.push({case:i,frames:n,baselineMs:median(a),optimizedMs:median(b),baselineNatalBuilds:n,optimizedNatalBuilds:1});
}
console.log('V36_PERFORMANCE '+JSON.stringify(results));
