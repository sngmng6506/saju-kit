import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzePatternActionConditionsV2,PATTERN_ACTION_CONDITIONS_V2_VERSION} from 'saju-kit/service';
const key=JSON.stringify,inc=(o,k)=>o[k]=(o[k]??0)+1;
const counts={charts:0,witnesses:0,completeWitnesses:0,originalMet:0,states:{},completeStates:{},byFamily:{},byKind:{},intrinsicPressure:0,externalPressure:0,groundedWithoutTargetRoot:0,boundaryRejections:[]};
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;counts.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const targets=[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}];
 const r=analyzePatternActionConditionsV2({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets,transitLayers:['daeun','seun','wolun','ilun'],policy:PATTERN_ACTION_CONDITIONS_V2_VERSION});
 const family=new Map(r.review.pattern.frames[0].candidates.map(c=>[c.candidateId,c.family]));
 for(const s of r.frames[0].scenarios)for(const c of s.candidates)for(const w of c.witnesses){
 counts.witnesses++;inc(counts.states,w.state);
 if(s.completeScope){counts.completeWitnesses++;inc(counts.completeStates,w.state);}
 if(w.originalScreen==='root-contact-screen-met')counts.originalMet++;
 inc(counts.byFamily[family.get(c.candidateId)]??={},w.state);inc(counts.byKind[w.kind]??={},w.state);
 for(const e of w.edges){for(const p of e.pressure)if(p.kind==='required-route-control')counts.intrinsicPressure++;else counts.externalPressure++;
 if(e.state.startsWith('grounded-direction')&&e.context.some(x=>x.id.startsWith('target-')&&x.state==='unresolved'))counts.groundedWithoutTargetRoot++;}
 assert.equal(w.actualEffect,null);
 }
 counts.charts++;
}
assert.equal(counts.charts,240);assert.equal(counts.witnesses,23654);assert.equal(counts.completeWitnesses,22730);assert.equal(counts.originalMet,427);
console.log('V52_ACTION_AUDIT '+key(counts));
