import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION} from 'saju-kit/service';
const key=JSON.stringify,bytes=x=>Buffer.byteLength(key(x)),inc=(o,k)=>o[k]=(o[k]??0)+1;
const c={charts:0,scenarios:0,originalWitnesses:0,originalGrounded:0,projectionAlternatives:0,sources:0,canonicalRoutes:0,mergedRoutes:0,groundedRoutes:0,projectionOnlyGrounded:0,groundedThreats:0,groundedThreatWithRescue:0,interactionPairs:0,sharedRoots:0,contactPairs:0,candidateRows:0,outOfGraph:0,candidatePairs:0,comparisonStates:{},actorRows:0,actorStates:{},uniqueScenarioActors:0,uniqueScenarioMixedActors:0,climateRefs:0,patternRefs:0,mediationRefs:0,remedyRefs:0,obligations:{},fullBytes:0,currentPacketBytes:0,analysisTimes:[],packetTimes:[],boundaryRejections:[]};
for(let i=0;i<240;i++){
 const missing=i%8===0;
 let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;c.boundaryRejections.push({index:i,code:e.code,birth});birth={...birth,d:birth.d+1};}}
 const t=performance.now(),r=analyzeConditionalJudgmentV4({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});c.analysisTimes.push(performance.now()-t);
 c.fullBytes+=bytes(r);
 const f=r.synthesis.frames[0];
 for(const [j,s] of f.scenarios.entries()){
 const start=performance.now(),p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,activeLayers:s.activeLayers});c.packetTimes.push(performance.now()-start);
 assert.deepEqual(p.methodCandidates,s.candidates);
 assert.deepEqual(p.candidateReviews,r.synthesis.comparison.frames[0].scenarios[j].candidates);
 if(j===f.scenarios.length-1)c.currentPacketBytes+=bytes(p);
 c.scenarios++;
 for(const x of p.legacy.legacy.candidates)for(const w of x.witnesses){c.originalWitnesses++;if(['direct-root-route','route-with-indirect-supply'].includes(w.state))c.originalGrounded++;}
 for(const x of p.legacy.projectedCandidates)for(const w of x.witnesses)c.projectionAlternatives+=w.alternatives.length;
 for(const x of p.canonicalCandidates){
 for(const g of x.routes){c.sources+=g.sources.length;c.canonicalRoutes++;if(g.sources.length>1)c.mergedRoutes++;if(g.grounded)c.groundedRoutes++;if(g.projectionGrounded&&!g.originalGrounded)c.projectionOnlyGrounded++;}
 c.groundedThreats+=x.groundedThreatIds.length;c.groundedThreatWithRescue+=x.groundedThreatWithRescueIds.length;
 }
 for(const x of p.interactionCandidates)for(const a of x.interactions){c.interactionPairs++;if(a.sharedPhysicalRootIds.length)c.sharedRoots++;if(a.leftContacts.length||a.rightContacts.length)c.contactPairs++;}
 c.candidateRows+=p.candidateReviews.length;c.outOfGraph+=p.candidateReviews.filter(x=>!x.graphCovered).length;
 c.candidatePairs+=p.comparisons.length;for(const a of p.comparisons)inc(c.comparisonStates,a.relation);
 const actorSet=new Set(),mixedSet=new Set();
 for(const x of p.methodCandidates){
 for(const o of x.obligations)inc(c.obligations,o);
 for(const b of x.branches){
 for(const a of b.actors){c.actorRows++;actorSet.add(a.actorId);inc(c.actorStates,a.state);if(a.state==='mixed-role-review')mixedSet.add(a.actorId);c.climateRefs+=a.climate.length;c.patternRefs+=a.pattern.length;assert.equal(a.actualPriority,null);}
 for(const e of b.elementContexts){c.mediationRefs+=e.mediationPaths.length;c.remedyRefs+=e.remedyPaths.length;}
 }
 }
 c.uniqueScenarioActors+=actorSet.size;c.uniqueScenarioMixedActors+=mixedSet.size;
 assert.equal(p.actualOutcome,null);
 }
 c.charts++;
}
assert.equal(c.charts,240);assert.equal(c.scenarios,3528);assert.equal(c.originalWitnesses,23654);assert.equal(c.originalGrounded,8508);assert.equal(c.projectionAlternatives,10181);assert.equal(c.sources,c.originalWitnesses+c.projectionAlternatives);
assert.ok(c.canonicalRoutes<c.sources&&c.groundedRoutes>0&&c.uniqueScenarioMixedActors<=c.uniqueScenarioActors);
const stats=xs=>{const a=xs.sort((a,b)=>a-b);return {medianMs:a[Math.floor(a.length/2)],p95Ms:a[Math.floor((a.length-1)*.95)]};};
const {analysisTimes,packetTimes,...rest}=c;
console.log('V54_INTEGRATED_AUDIT '+key({...rest,analysis:stats(analysisTimes),selection:stats(packetTimes),scope:'same-synthetic-panel-not-expert-gold',actorRowsScope:'chart-frame-layer-candidate-balance-actor',uniqueScenarioActorsScope:'chart-frame-layer-actor'}));
