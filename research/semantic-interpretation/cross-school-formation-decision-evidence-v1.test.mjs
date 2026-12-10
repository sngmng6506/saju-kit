import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,projectFormationDecisionEvidence} from 'saju-kit/service';
import {minimalFormationConditions} from '../../src/features/pattern/minimal-formation-conditions.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
test('explicit assumptions only, exact frontier, candidate scope and certificate parity',()=>{
 let covered=0,uncovered=0,critical=0,alternative=0,assumed=0;
 for(let i=0;i<36;i++){
 const r=analyzeConditionalJudgmentV4({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0});
 for(const c of p.candidateReviews){
 const query={candidateId:c.candidateId},q=projectFormationDecisionEvidence(p,query);
 assert.deepEqual(q.assumptions,[]);assert.equal(q.actualFormation,null);
 if(!c.graphCovered){assert.equal(q.state,'graph-uncovered');uncovered++;continue;}
 covered++;
 const can=p.canonicalCandidates.find(x=>x.candidateId===c.candidateId),complete=p.completeHour&&!p.missingLayers.length;
 assert.deepEqual(q.evaluation,evaluateConditionalFormation(q.formula,new Map(),complete));
 assert.deepEqual(q.certificate,minimalFormationConditions(q.formula,new Map(),complete));
 assert.notEqual(q.state,'modeled-conditions-satisfied');
 const refs=new Set(q.routeEvidence.map(x=>x.routeId));
 for(const l of [...q.critical,...q.alternative]){assert.ok(refs.has(l.routeId));assert.equal(l.actualLiteral,null);}
 for(const x of q.critical)assert.ok(x.mandatoryForSatisfaction||x.decisiveBlock);
 for(const x of q.alternative)assert.ok(!x.mandatoryForSatisfaction&&!x.decisiveBlock);
 for(const x of q.routeEvidence){assert.deepEqual(x.roles,can.routes.find(r=>r.id===x.routeId).roles);assert.equal(x.actualEffect,null);}
 critical+=q.critical.length;alternative+=q.alternative.length;
 if(can.routes.length){
 const assumptions=[{routeId:can.routes[0].id,effective:false}];
 const x=projectFormationDecisionEvidence(p,{...query,assumptions});
 assert.deepEqual(x.evaluation,evaluateConditionalFormation(q.formula,new Map(assumptions.map(a=>[a.routeId,a.effective])),complete));
 assert.ok(x.routeEvidence.some(a=>a.routeId===assumptions[0].routeId));
 assert.throws(()=>projectFormationDecisionEvidence(p,{...query,assumptions:[...assumptions,...assumptions]}));assumed++;
 }
 const selected=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,candidateId:c.candidateId});
 assert.deepEqual(projectFormationDecisionEvidence(selected,query),q);
 }
 }
 assert.ok(covered>0&&assumed>0);console.log('V57_FORMATION_DECISION_VIEW '+JSON.stringify({covered,uncovered,critical,alternative,assumed}));
});
test('restricted and malformed queries do not imply failure',()=>{
 assert.throws(()=>projectFormationDecisionEvidence({},{}));
 const r=analyzeConditionalJudgmentV4({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0}),q=projectFormationDecisionEvidence(p,{candidateId:'unknown'});
 assert.equal(q.state,'restricted');assert.equal(q.evaluation,null);assert.deepEqual(q.routeEvidence,[]);
 assert.throws(()=>projectFormationDecisionEvidence(p,{candidateId:'unknown',assumptions:[{routeId:'x',effective:true}]}));
});
