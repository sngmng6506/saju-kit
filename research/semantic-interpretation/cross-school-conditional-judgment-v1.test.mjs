import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgment,selectConditionalJudgmentEvidence,CONDITIONAL_JUDGMENT_VERSION,analyzeTransitStructuralDirection,TRANSIT_STRUCTURAL_DIRECTION_VERSION} from 'saju-kit/service';
const input={birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_VERSION};
test('shared review projection equals standalone, packet scope and identity',()=>{
 const r=analyzeConditionalJudgment(input),{review,...d}=analyzeTransitStructuralDirection({...input,policy:TRANSIT_STRUCTURAL_DIRECTION_VERSION});
 assert.deepEqual(r.direction,d);assert.deepEqual(r.review,review);assert.ok(!Object.hasOwn(r.priorities,'review'));
 for(const s of r.review.frames[0].scenarios){
 const p=selectConditionalJudgmentEvidence(r,{frameIndex:0,activeLayers:s.activeLayers});assert.deepEqual(p.candidates,s.candidates);
 for(const c of s.candidates){const selected=selectConditionalJudgmentEvidence(r,{frameIndex:0,activeLayers:s.activeLayers,candidateId:c.candidateId});assert.deepEqual(selected.candidates,[c]);assert.equal(selected.evidence.patternCandidates.length,1);}
 }
 assert.throws(()=>selectConditionalJudgmentEvidence(r,{frameIndex:0,activeLayers:['daeun']}));
 const restricted=analyzeConditionalJudgment({...input,birthBasis:'provisional-chart'});
 assert.equal(selectConditionalJudgmentEvidence(restricted,{frameIndex:0}).evidence,null);
});
