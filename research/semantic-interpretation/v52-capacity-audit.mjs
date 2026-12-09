import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzePatternActionCapacity,PATTERN_ACTION_CAPACITY_VERSION} from 'saju-kit/service';
const counts={charts:0,witnesses:0,states:{},transitions:{},profiles:0,profileBasis:{},relative:{},protectionPaths:0,rootedProtectionPaths:0,byFamily:{},boundaryRejections:[]};
const inc=(o,k)=>o[k]=(o[k]??0)+1;
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;counts.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const r=analyzePatternActionCapacity({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:PATTERN_ACTION_CAPACITY_VERSION});
 const family=new Map(r.v2.review.pattern.frames[0].candidates.map(c=>[c.candidateId,c.family]));
 for(const s of r.frames[0].scenarios){
 for(const p of s.profiles){counts.profiles++;inc(counts.profileBasis,p.basis);}
 for(const c of s.candidates)for(const w of c.witnesses){
 counts.witnesses++;inc(counts.states,w.state);inc(counts.transitions,JSON.stringify([w.previousState,w.state]));inc(counts.byFamily[family.get(c.candidateId)]??={},w.state);
 for(const e of w.edges){if(e.relative)inc(counts.relative,e.relative.relation);for(const t of e.protections)for(const h of t.helpers){counts.protectionPaths++;if(h.rootIds.length&&!h.combinationContactIds.length)counts.rootedProtectionPaths++;}}
 assert.equal(w.actualEffect,null);
 }
 }
 counts.charts++;
}
assert.equal(counts.witnesses,23654);assert.equal(counts.charts,240);
console.log('V52_CAPACITY_AUDIT '+JSON.stringify(counts));
