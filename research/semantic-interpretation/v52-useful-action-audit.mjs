import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeUsefulActionJudgment,USEFUL_ACTION_JUDGMENT_VERSION} from 'saju-kit/service';
const inc=(o,k)=>o[k]=(o[k]??0)+1;
const counts={charts:0,witnesses:0,objectives:0,oldOrders:0,newOrders:0,withheldConflict:0,reasons:{},byKind:{},options:0,groundedOptions:0,indirectOnlyOptions:0,conflictingOptions:0,boundaryRejections:[]};
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;counts.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const r=analyzeUsefulActionJudgment({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:USEFUL_ACTION_JUDGMENT_VERSION});
 for(const s of r.frames[0].scenarios)for(const c of s.candidates){
 counts.witnesses+=c.witnesses.length;
 for(const [kind,objectives] of [['support',c.supportObjectives],['rescue',c.rescueObjectives]])for(const o of objectives){
 counts.objectives++;inc(counts.reasons,o.reason);const stats=counts.byKind[kind]??={objectives:0,oldOrders:0,newOrders:0,withheldConflict:0};stats.objectives++;
 if(o.originalReviewOrder){counts.oldOrders++;stats.oldOrders++;}
 if(o.reviewOrder){counts.newOrders++;stats.newOrders++;}if(o.orderWithheldForConflict){counts.withheldConflict++;stats.withheldConflict++;}
 for(const a of o.options){counts.options++;if(a.groundedRefs.length)counts.groundedOptions++;if(a.indirectRefs.length&&!a.directRefs.length)counts.indirectOnlyOptions++;if(a.groundedDamageObserved&&a.groundedRefs.length)counts.conflictingOptions++;}
 assert.equal(o.actualPriority,null);
 }
 }
 counts.charts++;
}
assert.equal(counts.charts,240);assert.equal(counts.witnesses,23654);assert.equal(counts.objectives,14295);assert.equal(counts.oldOrders,37);
console.log('V52_USEFUL_ACTION_AUDIT '+JSON.stringify(counts));
