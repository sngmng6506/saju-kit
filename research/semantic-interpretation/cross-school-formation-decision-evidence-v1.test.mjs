import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,projectFormationDecisionEvidence,compactFormationDecisionEvidence,FORMATION_DECISION_COMPACT_VERSION} from 'saju-kit/service';
import {minimalFormationConditions} from '../../src/features/pattern/minimal-formation-conditions.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
function checkCompact(q){
 const v=compactFormationDecisionEvidence(q);
 assert.equal(v.version,FORMATION_DECISION_COMPACT_VERSION);assert.equal(v.sourceVersion,q.version);
 for(const k of Object.keys(q).filter(k=>!['version','routeEvidence'].includes(k)))assert.deepEqual(v[k],q[k],k);
 assert.equal(v.routeEvidence.length,q.routeEvidence.length);
 for(let i=0;i<q.routeEvidence.length;i++){
 const r=q.routeEvidence[i],s=v.routeEvidence[i],conditions=new Map(s.conditions.map(c=>[c.condition,c]));
 for(const k of Object.keys(r).filter(k=>!['sources','observations'].includes(k)))assert.deepEqual(s[k],r[k],k);
 assert.equal(conditions.size,s.conditions.length);
 assert.deepEqual(s.frontierObservationConditionIds===null?null:s.frontierObservationConditionIds.map(id=>conditions.get(id)),r.observations);
 assert.equal(s.sources.length,r.sources.length);
 for(let j=0;j<r.sources.length;j++){
 const a=r.sources[j],b=s.sources[j];
 for(const k of Object.keys(a).filter(k=>!['conditions','edges'].includes(k)))assert.deepEqual(b[k],a[k],k);
 assert.deepEqual(b.conditionIds.map(id=>conditions.get(id)),a.conditions);
 assert.deepEqual(b.edges,a.edges.map(({sourceBasis,targetBasis,actualEffect,...e})=>e));
 }
 }
 return v;
}
test('explicit assumptions only, exact frontier, candidate scope and certificate parity',()=>{
 let covered=0,uncovered=0,critical=0,alternative=0,assumed=0,fullBytes=0,compactBytes=0;
 for(let i=0;i<36;i++){
 const r=analyzeConditionalJudgmentV4({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0});
 for(const c of p.candidateReviews){
 const query={candidateId:c.candidateId},q=projectFormationDecisionEvidence(p,query);
 assert.deepEqual(q.assumptions,[]);assert.equal(q.actualFormation,null);
 const compact=checkCompact(q);fullBytes+=Buffer.byteLength(JSON.stringify(q));compactBytes+=Buffer.byteLength(JSON.stringify(compact));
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
 assert.ok(x.routeEvidence.some(a=>a.routeId===assumptions[0].routeId));checkCompact(x);
 checkCompact(projectFormationDecisionEvidence(p,{...query,assumptions:[{routeId:can.routes[0].id,effective:true}]}));
 assert.throws(()=>projectFormationDecisionEvidence(p,{...query,assumptions:[...assumptions,...assumptions]}));assumed++;
 }
 const selected=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,candidateId:c.candidateId});
 assert.deepEqual(projectFormationDecisionEvidence(selected,query),q);
 }
 }
 assert.ok(covered>0&&assumed>0);console.log('V57_FORMATION_COMPACT_SAMPLE '+JSON.stringify({fullBytes,compactBytes}));console.log('V57_FORMATION_DECISION_VIEW '+JSON.stringify({covered,uncovered,critical,alternative,assumed}));
});
test('restricted and malformed queries do not imply failure',()=>{
 assert.throws(()=>projectFormationDecisionEvidence({},{}));
 const r=analyzeConditionalJudgmentV4({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0}),q=projectFormationDecisionEvidence(p,{candidateId:'unknown'});
 assert.equal(q.state,'restricted');assert.equal(q.evaluation,null);assert.deepEqual(q.routeEvidence,[]);checkCompact(q);assert.throws(()=>compactFormationDecisionEvidence({}));
 assert.throws(()=>projectFormationDecisionEvidence(p,{candidateId:'unknown',assumptions:[{routeId:'x',effective:true}]}));
});
