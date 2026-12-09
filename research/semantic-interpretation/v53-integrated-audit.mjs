import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeConditionalJudgmentV3,selectConditionalJudgmentEvidenceV3,CONDITIONAL_JUDGMENT_V3_VERSION} from 'saju-kit/service';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),bytes=x=>Buffer.byteLength(key(x)),inc=(o,k)=>o[k]=(o[k]??0)+1;
const signature=roles=>key(Object.entries(roles).sort(([a],[b])=>a.localeCompare(b)));
const counts={charts:0,scenarios:0,originalWitnesses:0,originalGrounded:0,hiddenWitnesses:0,completeHiddenWitnesses:0,withAlternatives:0,withGroundedAlternative:0,newlyGroundedOriginalWitnesses:0,groundedAlternativeAssignments:0,groundedAssignmentsAlsoNative:0,distinctGroundedAssignments:0,distinctGroundedAssignmentsNotNative:0,alternatives:0,projectedRescues:0,arrivalLinks:0,states:{},byFamily:{},byKind:{},hiddenOccurrences:0,commandVariants:0,commandAvailable:0,commandComparisons:0,commandChanged:0,nonmonotone:0,fullBytes:0,currentPacketBytes:0,analysisTimes:[],packetTimes:[],boundaryRejections:[]};
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;counts.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const start=performance.now(),r=analyzeConditionalJudgmentV3({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V3_VERSION});counts.analysisTimes.push(performance.now()-start);
 const f=r.hidden.frames[0],raw=r.hidden.transit.access.capacity.v2.review.pattern.frames[0],family=new Map(raw.candidates.map(c=>[c.candidateId,c.family]));
 counts.nonmonotone+=r.hidden.transit.frames[0].dependencies.filter(d=>d.substantial.nonmonotone).length;
 counts.fullBytes+=bytes(r);
 for(const [j,s] of f.scenarios.entries()){
 const t=performance.now(),p=selectConditionalJudgmentEvidenceV3(r,{frameIndex:0,activeLayers:s.activeLayers});counts.packetTimes.push(performance.now()-t);
 assert.deepEqual(p.projectedCandidates,s.candidates);assert.deepEqual(p.hidden,r.hidden.transit.access.frames[0].scenarios[j].hidden);assert.deepEqual(p.command.variants,r.command.frames[0].scenarios[j].variants);
 counts.scenarios++;counts.hiddenOccurrences+=p.hidden.length;
 if(j===f.scenarios.length-1)counts.currentPacketBytes+=bytes(p);
 for(const c of p.legacy.candidates)for(const w of c.witnesses){counts.originalWitnesses++;if(['direct-root-route','route-with-indirect-supply'].includes(w.state))counts.originalGrounded++;}
 for(const c of p.projectedCandidates){
 const rawC=raw.candidates.find(x=>x.candidateId===c.candidateId);
 const nativeSignatures=new Set(rawC.rules.flatMap(rule=>rule.witnesses.filter(w=>w.requiredTransitLayers.every(l=>s.activeLayers.includes(l))&&Object.values(w.roles).every(id=>p.legacy.profiles.some(a=>a.actorId===id))).map(w=>key([rule.ruleId,signature(w.roles)]))));
 const distinct=new Set();
 for(const w of c.witnesses){
 counts.hiddenWitnesses++;if(s.completeScope)counts.completeHiddenWitnesses++;
 const g=w.alternatives.filter(a=>a.state==='projected-route-grounded');
 const byFam=counts.byFamily[family.get(c.candidateId)]??={hidden:0,grounded:0},byKind=counts.byKind[w.kind]??={hidden:0,grounded:0};
 byFam.hidden++;byKind.hidden++;
 if(w.alternatives.length)counts.withAlternatives++;
 if(g.length){counts.withGroundedAlternative++;byFam.grounded++;byKind.grounded++;if(w.previousState==='basis-unresolved')counts.newlyGroundedOriginalWitnesses++;}
 for(const a of w.alternatives){
 counts.alternatives++;inc(counts.states,a.state);counts.projectedRescues+=(a.projectedThreatRefs??[]).length;
 if(a.state==='projected-route-grounded'){
 counts.groundedAlternativeAssignments++;
 const sig=key([w.ruleId,signature(a.roles)]);distinct.add(sig);if(nativeSignatures.has(sig))counts.groundedAssignmentsAlsoNative++;
 }
 }
 }
 counts.distinctGroundedAssignments+=distinct.size;counts.distinctGroundedAssignmentsNotNative+=[...distinct].filter(x=>!nativeSignatures.has(x)).length;
 counts.arrivalLinks+=c.monthArrivalContexts.flatMap(x=>x.links).length;
 }
 for(const v of p.command.variants){
 counts.commandVariants++;if(v.command)counts.commandAvailable++;
 for(const c of v.candidates)for(const w of c.witnesses)for(const q of w.comparisons){counts.commandComparisons++;if(q.baselineRelation!==q.commandRelation)counts.commandChanged++;}
 }
 assert.equal(p.actualOutcome,null);
 }
 counts.charts++;
}
assert.equal(counts.charts,240);assert.equal(counts.scenarios,3528);assert.equal(counts.originalWitnesses,23654);assert.equal(counts.originalGrounded,8508);
assert.ok(counts.hiddenWitnesses>0&&counts.withGroundedAlternative>0&&counts.newlyGroundedOriginalWitnesses<=counts.hiddenWitnesses);
const stats=xs=>{const a=xs.sort((a,b)=>a-b);return {medianMs:a[Math.floor(a.length/2)],p95Ms:a[Math.floor((a.length-1)*.95)]};};
const {analysisTimes,packetTimes,...rest}=counts;
console.log('V53_INTEGRATED_AUDIT '+key({...rest,analysis:stats(analysisTimes),selection:stats(packetTimes),scope:'same-synthetic-panel-not-expert-gold',assignmentScope:'per-chart-frame-scenario-candidate-rule-role-assignment-not-independent-evidence'}));
