import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV3,selectConditionalJudgmentEvidenceV3,CONDITIONAL_JUDGMENT_V3_VERSION,analyzeConditionalJudgmentV2,selectConditionalJudgmentEvidenceV2,CONDITIONAL_JUDGMENT_V2_VERSION,analyzeMonthHiddenAction,MONTH_HIDDEN_ACTION_VERSION} from 'saju-kit/service';
const opts={birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:9,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V3_VERSION};
test('shared request preserves V52 and command output and selected V53 references',()=>{
 const r=analyzeConditionalJudgmentV3(opts),old=analyzeConditionalJudgmentV2({...opts,policy:CONDITIONAL_JUDGMENT_V2_VERSION}),m=analyzeMonthHiddenAction({...opts,policy:MONTH_HIDDEN_ACTION_VERSION});
 assert.deepEqual({...r.judgment,capacity:r.hidden.transit.access.capacity},old.judgment);
 assert.deepEqual(r.direction,old.direction);
 assert.deepEqual({...r.command,access:r.hidden.transit.access},m);
 for(const [i,f] of r.hidden.frames.entries())for(const [j,s] of f.scenarios.entries()){
 const q={frameIndex:i,activeLayers:s.activeLayers},p=selectConditionalJudgmentEvidenceV3(r,q),v2=selectConditionalJudgmentEvidenceV2(old,q);
 assert.deepEqual(p.legacy.candidates,v2.candidates);assert.deepEqual(p.legacy.objectives,v2.objectives);assert.deepEqual(p.legacy.legacy.evidence,v2.legacy.evidence);
 assert.deepEqual(p.hidden,r.hidden.transit.access.frames[i].scenarios[j].hidden);
 assert.deepEqual(p.projectedCandidates,s.candidates);
 assert.deepEqual(p.command.variants,r.command.frames[i].scenarios[j].variants);
 for(const c of s.candidates){
 const selected=selectConditionalJudgmentEvidenceV3(r,{...q,candidateId:c.candidateId});
 assert.deepEqual(selected.projectedCandidates,[c]);
 for(const v of selected.command.variants)assert.deepEqual(v.candidates.map(x=>x.candidateId),[c.candidateId]);
 }
 assert.equal(p.actualOutcome,null);
 }
 assert.throws(()=>selectConditionalJudgmentEvidenceV3(r,{frameIndex:99}));
 const restricted=analyzeConditionalJudgmentV3({...opts,birthBasis:'provisional-chart'});
 const p=selectConditionalJudgmentEvidenceV3(restricted,{frameIndex:0});
 assert.equal(p.command,null);assert.deepEqual(p.hidden,[]);assert.deepEqual(p.projectedCandidates,[]);
});
