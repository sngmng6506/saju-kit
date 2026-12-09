import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternCandidateComparison,PATTERN_CANDIDATE_COMPARISON_VERSION} from 'saju-kit/service';
import {compareCandidateReviewAxes} from '../../src/features/service/pattern-candidate-comparison-v1.js';
const A=(a,b,c)=>({groundedSupportObserved:a,noUncoveredGroundedThreatObserved:b,noCrossRoleRestrictionContactObserved:c});
test('review axes preserve mixed, unresolved and equal evidence without score',()=>{
 assert.equal(compareCandidateReviewAxes(A(true,false,true),A(false,true,true),true).relation,'mixed-review-evidence');
 assert.equal(compareCandidateReviewAxes(A(true,true,true),A(false,true,true),true).relation,'left-review-axis-dominance');
 assert.equal(compareCandidateReviewAxes(A(true,true,true),A(false,null,true),true).relation,'unresolved');
 assert.equal(compareCandidateReviewAxes(A(true,true,true),A(true,true,true),true).relation,'same-review-axes');
 assert.equal(compareCandidateReviewAxes(A(true,true,true),A(false,true,true),false).relation,'unresolved');
});
test('36 charts: native candidates, review axes, aliases and out-of-graph scope preserved',()=>{
 let candidates=0,pairs=0,outOfGraph=0,sameFamily=0,mixed=0,dominant=0;
 for(let i=0;i<36;i++){
 const r=analyzePatternCandidateComparison({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:PATTERN_CANDIDATE_COMPARISON_VERSION});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const sy=r.interaction.synthesis.frames[0].scenarios[j],it=r.interaction.frames[0].scenarios[j];
 assert.deepEqual(s.candidates.map(c=>c.candidateId),r.natal.selection.candidates.map(c=>c.id));
 for(const c of s.candidates){
 const prior=sy.candidates.find(x=>x.candidateId===c.candidateId),ctx=it.candidates.find(x=>x.candidateId===c.candidateId);
 assert.equal(c.graphCovered,Boolean(prior));
 assert.equal(c.nativePreferred,r.natal.preference.hypothesis?.candidateIds.includes(c.candidateId)??false);
 assert.equal(c.reviewAxes.groundedSupportObserved,prior?(prior.supportRouteIds.length?true:s.completeScope?false:null):null);
 assert.equal(c.reviewAxes.noUncoveredGroundedThreatObserved,prior&&s.completeScope?prior.groundedThreatWithoutGroundedRescueIds.length===0:null);
 assert.equal(c.reviewAxes.noCrossRoleRestrictionContactObserved,ctx&&s.completeScope?ctx.contactReviewPairs.length===0:null);
 assert.equal(c.actualPreference,null);if(!c.graphCovered)outOfGraph++;candidates++;
 }
 assert.equal(s.pairs.length,s.candidates.length*(s.candidates.length-1)/2);
 for(const p of s.pairs){
 const a=s.candidates.find(x=>x.candidateId===p.leftCandidateId),b=s.candidates.find(x=>x.candidateId===p.rightCandidateId);
 assert.equal(p.relation,compareCandidateReviewAxes(a.reviewAxes,b.reviewAxes,s.completeScope&&a.graphCovered&&b.graphCovered).relation);
 assert.deepEqual(p.sharedPhysicalRootIds,a.physicalRootIds.filter(id=>b.physicalRootIds.includes(id)));
 assert.equal(p.actualPreference,null);if(p.sameFamily)sameFamily++;if(p.relation==='mixed-review-evidence')mixed++;if(p.relation.endsWith('dominance'))dominant++;pairs++;
 }
 assert.equal(s.actualSelection,null);
 }
 }
 assert.ok(candidates>0&&pairs>0&&outOfGraph>0);
 console.log('V54_CANDIDATE_COMPARISON '+JSON.stringify({candidates,pairs,outOfGraph,sameFamily,mixed,dominant}));
});
test('restricted chart has no candidate comparison',()=>{
 const r=analyzePatternCandidateComparison({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:PATTERN_CANDIDATE_COMPARISON_VERSION});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);assert.equal(r.natal.selection,null);
});
