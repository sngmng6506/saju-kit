import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,analyzeConditionalJudgmentV3,selectConditionalJudgmentEvidenceV3,CONDITIONAL_JUDGMENT_V3_VERSION} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION};
test('V54 selected packets preserve V53, all native candidates and selected routes',()=>{
 let outside=0,selected=0,hiddenContext=0;
 for(let i=0;i<12;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeConditionalJudgmentV4({...opts,birth}),v3=analyzeConditionalJudgmentV3({...opts,birth,policy:CONDITIONAL_JUDGMENT_V3_VERSION});
 assert.deepEqual(r.synthesis.comparison.interaction.synthesis.base,v3);
 for(const [j,s] of r.synthesis.frames[0].scenarios.entries()){
 const query={frameIndex:0,activeLayers:s.activeLayers},p=selectConditionalJudgmentEvidenceV4(r,query);
 assert.deepEqual(p.legacy,selectConditionalJudgmentEvidenceV3(v3,query));
 assert.deepEqual(p.methodCandidates,s.candidates);
 const visible=new Set(p.legacy.legacy.profiles.map(a=>a.actorId)),hidden=new Set(p.legacy.hidden.map(h=>h.nativeActorId).filter(Boolean));
 for(const c of p.interactionCandidates)for(const f of c.footprints){
 for(const id of f.actorIds)if(!visible.has(id)){assert.ok(hidden.has(id));hiddenContext++;}
 assert.ok(f.edges.every(e=>visible.has(e.fromActorId)&&visible.has(e.toActorId)));
 }
 const cmp=r.synthesis.comparison.frames[0].scenarios[j];
 assert.deepEqual(p.candidateReviews,cmp.candidates);assert.deepEqual(p.comparisons,cmp.pairs);
 for(const c of s.candidates){
 const q=selectConditionalJudgmentEvidenceV4(r,{...query,candidateId:c.candidateId});
 assert.deepEqual(q.methodCandidates,[c]);assert.equal(q.candidateReviews.length,1);
 assert.ok(q.comparisons.every(x=>[x.leftCandidateId,x.rightCandidateId].includes(c.candidateId)));
 if(!c.graphCovered){outside++;assert.deepEqual(q.canonicalCandidates,[]);assert.deepEqual(q.interactionCandidates,[]);}
 assert.equal(q.actualOutcome,null);selected++;
 }
 }
 assert.throws(()=>selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,candidateId:'invalid'}));
 }
 assert.ok(selected>0&&outside>0&&hiddenContext>0);
 console.log('V54_PACKET_HIDDEN_CONTEXT '+hiddenContext);
});
test('restricted and invalid scope',()=>{
 const r=analyzeConditionalJudgmentV4({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0});
 assert.equal(p.status,'restricted');assert.deepEqual(p.methodCandidates,[]);assert.deepEqual(p.canonicalCandidates,[]);
 assert.throws(()=>selectConditionalJudgmentEvidenceV4(r,{frameIndex:99}));
});
