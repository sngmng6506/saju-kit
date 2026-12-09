import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeConditionalJudgmentV2,selectConditionalJudgmentEvidenceV2,CONDITIONAL_JUDGMENT_V2_VERSION} from 'saju-kit/service';
const key=JSON.stringify,bytes=x=>Buffer.byteLength(key(x)),counts={charts:0,witnesses:0,grounded:0,objectives:0,orders:0,profiles:0,edges:0,comparisons:0,transitions:0,packets:0,currentPackets:0,fullBytes:0,currentPacketBytes:0,allPacketBytes:0,times:[],packetTimes:[],boundaryRejections:[]};
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;counts.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const t=performance.now(),r=analyzeConditionalJudgmentV2({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V2_VERSION});counts.times.push(performance.now()-t);
 const f=r.judgment.capacity.frames[0];
 counts.fullBytes+=bytes(r);
 for(const [k,s] of f.scenarios.entries()){
 const start=performance.now(),p=selectConditionalJudgmentEvidenceV2(r,{frameIndex:0,activeLayers:s.activeLayers});counts.packetTimes.push(performance.now()-start);
 assert.deepEqual(p.candidates,s.candidates);assert.deepEqual(p.profiles,s.profiles);assert.deepEqual(p.objectives,r.judgment.frames[0].scenarios[k]);assert.equal(p.actualOutcome,null);
 counts.packets++;counts.profiles+=p.profiles.length;counts.allPacketBytes+=bytes(p);
 if(k===f.scenarios.length-1){counts.currentPackets++;counts.currentPacketBytes+=bytes(p);}
 for(const c of p.candidates)for(const w of c.witnesses){counts.witnesses++;counts.edges+=w.edges.length;if(['direct-root-route','route-with-indirect-supply'].includes(w.state))counts.grounded++;}
 for(const c of p.objectives.candidates)for(const o of [...c.supportObjectives,...c.rescueObjectives]){counts.objectives++;if(o.reviewOrder)counts.orders++;}
 counts.comparisons+=p.comparisons.length;counts.transitions+=p.comparisons.flatMap(x=>x.candidates.flatMap(c=>c.changes)).length;
 }
 counts.charts++;
}
assert.equal(counts.charts,240);assert.equal(counts.witnesses,23654);assert.equal(counts.grounded,8508);assert.equal(counts.objectives,14295);assert.equal(counts.orders,247);
const stats=xs=>{const a=xs.sort((a,b)=>a-b);return {medianMs:a[Math.floor(a.length/2)],p95Ms:a[Math.floor((a.length-1)*.95)]};};
const {times,packetTimes,...rest}=counts;
console.log('V52_INTEGRATED_AUDIT '+key({...rest,analysis:stats(times),selection:stats(packetTimes),scope:'same-synthetic-panel-not-expert-gold',sizeScope:'selected-scenario-vs-full-result-not-lossless-compression'}));
