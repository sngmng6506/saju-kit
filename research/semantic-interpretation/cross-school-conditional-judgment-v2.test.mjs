import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV2,selectConditionalJudgmentEvidenceV2,CONDITIONAL_JUDGMENT_V2_VERSION,analyzeConditionalJudgment,selectConditionalJudgmentEvidence,CONDITIONAL_JUDGMENT_VERSION} from 'saju-kit/service';
const opts={birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:9,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V2_VERSION};
test('V52 selected packet preserves exact legacy and new observations across frames',()=>{
 const r=analyzeConditionalJudgmentV2(opts),v1=analyzeConditionalJudgment({...opts,policy:CONDITIONAL_JUDGMENT_VERSION});
 assert.deepEqual(r.judgment.capacity.v2.review,v1.review);assert.deepEqual(r.judgment.priorities,v1.priorities);assert.deepEqual(r.direction,v1.direction);
 for(const [i,f] of r.judgment.capacity.frames.entries())for(const [k,s] of f.scenarios.entries()){
 const q={frameIndex:i,activeLayers:s.activeLayers},p=selectConditionalJudgmentEvidenceV2(r,q),old=selectConditionalJudgmentEvidence(v1,q);
 assert.deepEqual(p.legacy.evidence,old.evidence);assert.deepEqual(p.legacy.candidates,old.candidates);assert.deepEqual(p.legacy.objectives,old.objectives);assert.deepEqual(p.legacy.comparisons,old.comparisons);
 assert.deepEqual(p.profiles,s.profiles);assert.deepEqual(p.candidates,s.candidates);assert.deepEqual(p.objectives,r.judgment.frames[i].scenarios[k]);assert.equal(p.actualOutcome,null);
 for(const c of s.candidates){
 const packet=selectConditionalJudgmentEvidenceV2(r,{...q,candidateId:c.candidateId});
 assert.deepEqual(packet.candidates,[c]);assert.equal(packet.objectives.candidates.length,1);
 for(const cmp of packet.comparisons)assert.deepEqual(cmp.candidates.map(c=>c.candidateId),[c.candidateId]);
 }
 for(const cmp of p.comparisons){
 const prev=f.scenarios.find(x=>JSON.stringify([...x.activeLayers].sort())===JSON.stringify([...cmp.fromLayers].sort()));
 for(const c of cmp.candidates){
 const before=prev.candidates.find(x=>x.candidateId===c.candidateId),now=s.candidates.find(x=>x.candidateId===c.candidateId);
 const map=new Map(before.witnesses.map(w=>[JSON.stringify([w.ruleId,w.witnessId]),w]));
 assert.deepEqual(c.changes.map(w=>[w.ruleId,w.witnessId,w.previousState,w.currentState]),now.witnesses.flatMap(w=>{const b=map.get(JSON.stringify([w.ruleId,w.witnessId]));return b?.state===w.state?[]:[[w.ruleId,w.witnessId,b?.state??null,w.state]];}));
 }
 }
 }
 assert.throws(()=>selectConditionalJudgmentEvidenceV2(r,{frameIndex:99}));
 const restricted=analyzeConditionalJudgmentV2({...opts,birthBasis:'provisional-chart'});
 assert.equal(selectConditionalJudgmentEvidenceV2(restricted,{frameIndex:0}).objectives,null);
});
