import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,projectFormationDecisionEvidence,compactFormationDecisionEvidence,FORMATION_DECISION_COMPACT_VERSION,selectFormationExplanationEvidence,FORMATION_EXPLANATION_VERSION,FORMATION_EXPLANATION_CONTRACT_VERSION,FORMATION_SUPPLY_REVIEW_VERSION,projectFormationSupplyReview,FORMATION_BALANCE_REVIEW_VERSION,projectFormationBalanceReview,FORMATION_CLIMATE_REVIEW_VERSION,projectFormationClimateReview,FORMATION_BODY_USE_REVIEW_VERSION,projectFormationBodyUseReview,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION,BODY_USE_CONVENTION,projectFormationMangpaiReview,FORMATION_MANGPAI_REVIEW_VERSION,analyzeMangpaiWork,MANGPAI_WORK_VERSION,MANGPAI_CONVENTION,FORMATION_JOINT_REVIEW_VERSION,projectFormationJointReview,FORMATION_INVARIANT_REVIEW_VERSION,projectFormationInvariantReview,FORMATION_FRONTIER_REVIEW_VERSION,projectFormationFrontierReview,FORMATION_CROSS_METHOD_EVIDENCE_VERSION,projectFormationCrossMethodEvidence,restoreFormationCrossMethodEvidence,FORMATION_PRIORITY_REVIEW_VERSION,projectFormationPriorityReview,FORMATION_EXPLANATION_BRIEF_VERSION,projectFormationExplanationBrief,validateFormationExplanationBriefResponse,createFormationExplanationContract,validateFormationExplanationResponse,routeExplanationQuestion,QUESTION_ROUTING_VERSION} from 'saju-kit/service';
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

function reviewContract(p){
 const c=createFormationExplanationContract({policy:FORMATION_EXPLANATION_CONTRACT_VERSION,packet:p});
 assert.deepEqual(c.packet,p);assert.equal(new Set(c.references.map(r=>r.id)).size,c.references.length);
 for(const r of c.references){const x=r.path.reduce((v,k)=>v[k],c.packet);assert.notEqual(x,null);assert.notEqual(x,undefined);}
 const claims=c.allowedKinds.flatMap(kind=>{const ids=c.references.filter(r=>r.required&&r.kind===kind).map(r=>r.id);return Array.from({length:Math.ceil(ids.length/100)},(_,i)=>({kind,text:'fixture only',evidenceIds:ids.slice(i*100,i*100+100)}));});
 const response={summary:structuredClone(c.summary),claims,limitationsAcknowledged:true};
 const ok=validateFormationExplanationResponse(c,response);assert.equal(ok.valid,true,JSON.stringify(ok));assert.equal(ok.semanticValidation,false);assert.equal(ok.requiresSemanticReview,true);
 const mismatch=structuredClone(response);mismatch.summary.actualFormation=true;assert.equal(validateFormationExplanationResponse(c,mismatch).valid,false);
 const wrongScope=structuredClone(response);wrongScope.summary.activeLayers.push('not-selected');assert.equal(validateFormationExplanationResponse(c,wrongScope).valid,false);
 const missing=structuredClone(response);const required=c.references.find(r=>r.required);for(const row of missing.claims)row.evidenceIds=row.evidenceIds.filter(id=>id!==required.id);missing.claims=missing.claims.filter(row=>row.evidenceIds.length);assert.ok(validateFormationExplanationResponse(c,missing).missingRequired.includes(required.id));
 const invalid=structuredClone(response);invalid.claims[0].evidenceIds.push('unknown-ref');assert.equal(validateFormationExplanationResponse(c,invalid).valid,false);
 if(p.decision.assumptions.length){const a=structuredClone(response);a.summary.assumptions[0].effective=!a.summary.assumptions[0].effective;assert.equal(validateFormationExplanationResponse(c,a).valid,false);}
 if(p.state==='restricted')assert.ok(c.references.every(r=>r.kind==='limitation'));
 for(const r of c.references.filter(x=>x.path[0]==='decision'&&x.path[1]==='routeEvidence'&&x.path.includes('conditions'))){const v=r.path.reduce((x,k)=>x[k],p);if(v.observation?.truth===false)assert.equal(r.required,true);}
 // Free text is intentionally not a truth oracle.
 const arbitrary=structuredClone(response);arbitrary.claims[0].text='unsupported free text';assert.equal(validateFormationExplanationResponse(c,arbitrary).valid,true);
 return c.references.length;
}
// Audit-only deterministic representative, not a production selector.
function representativeJointSelection(balance,climate,bodyUse,mangpai){
 const s={},b=balance.review?.branches.find(b=>b.partition.positiveIds.length)??balance.review?.branches[0];
 if(b)s.balance={direction:b.assumedDirection,avoidDamage:true};
 const cb=climate.review?.branches.find(b=>b.assumedDirection===(s.balance?.direction??null))??(!b?climate.review?.branches[0]:null);
 if(cb){const groups=cb.sources.flatMap(src=>src.groups.map(g=>({src,g}))),g=groups.find(x=>x.g.partition.initialScreenReady)??groups[0];if(g)s.climate={direction:cb.assumedDirection,sourceId:g.src.sourceId,groupIndex:g.g.groupIndex,memberIndex:g.g.memberIndex};}
 const scenarios=bodyUse.review?.contexts.flatMap(ctx=>ctx.scenarios.filter(sc=>sc.partition).map(sc=>({ctx,sc})))??[],u=scenarios.find(x=>x.sc.partition.positiveIds.length)??scenarios[0];if(u)s.bodyUse={contextId:u.ctx.contextId,scenarioId:u.sc.scenarioId,avoidBodyDamage:true};
 const w=mangpai.review?.rows.find(w=>w.coverageState==='all-edges-linked')??mangpai.review?.rows[0];if(w)s.mangpai={workIds:[w.workId]};
 return s;
}
test('confirmed question topics preserve candidate decision and separate method and temporal scope',()=>{
 const hints=routeExplanationQuestion({policy:QUESTION_ROUTING_VERSION,question:'격국과 용신',language:'ko'});
 assert.equal(hints.status,'suggested');assert.deepEqual(hints.topics,['pattern','useful']);
 const dated=routeExplanationQuestion({policy:QUESTION_ROUTING_VERSION,question:'2027년 대운의 성패구응',language:'ko',hasTarget:true});
 assert.equal(dated.status,'target-confirmation-required');assert.deepEqual(dated.topics,[]);
 let covered=0,uncovered=0,partial=0,contractRefs=0,supplyRows=0;
 for(let i=0;i<12;i++){
 const r=analyzeConditionalJudgmentV4({birth:{y:1990+i%10,m:i+1,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0});
 const work=analyzeMangpaiWork({birth:{y:1990+i%10,m:i+1,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',policy:MANGPAI_WORK_VERSION,convention:MANGPAI_CONVENTION,partition:i%2?'day-hour':'day-only'});
 const body=analyzeBodyUseReview({birth:{y:1990+i%10,m:i+1,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION});
 for(const row of p.candidateReviews){
 const id=row.candidateId,query={policy:FORMATION_EXPLANATION_VERSION,candidateId:id},dec=compactFormationDecisionEvidence(projectFormationDecisionEvidence(p,{candidateId:id}));
 const sq={policy:FORMATION_SUPPLY_REVIEW_VERSION,candidateId:id},supply=projectFormationSupplyReview(p,sq);
 assert.equal(supply.state,dec.state);assert.equal(supply.actualFormation,null);
 const bq={policy:FORMATION_BALANCE_REVIEW_VERSION,candidateId:id},balance=projectFormationBalanceReview(p,bq);
 assert.equal(balance.state,dec.state);assert.equal(balance.actualUsefulElement,null);
 const cq={policy:FORMATION_CLIMATE_REVIEW_VERSION,candidateId:id},climate=projectFormationClimateReview(p,cq);
 assert.equal(climate.state,dec.state);assert.equal(climate.actualAdequacy,null);
 const uq={policy:FORMATION_BODY_USE_REVIEW_VERSION,candidateId:id},bu=projectFormationBodyUseReview(p,body,uq);
 assert.equal(bu.state,dec.state);assert.equal(bu.actualUse,null);
 const mq={policy:FORMATION_MANGPAI_REVIEW_VERSION,candidateId:id},mp=projectFormationMangpaiReview(p,work,mq);assert.equal(mp.state,dec.state);assert.equal(mp.actualWork,null);assert.equal(mp.partition,work.partition);
 const selection=representativeJointSelection(balance,climate,bu,mp);
 const ir=projectFormationInvariantReview(p,{bodyReview:body,work},{policy:FORMATION_INVARIANT_REVIEW_VERSION,candidateId:id,selections:Object.keys(selection).length?[selection]:[]});
 assert.equal(ir.state,dec.state);assert.equal(ir.actualFormation,null);
 const fr=projectFormationFrontierReview(p,{bodyReview:body,work},{policy:FORMATION_FRONTIER_REVIEW_VERSION,candidateId:id,...(Object.keys(selection).length?{selection}:{})});
 assert.equal(fr.state,dec.state);assert.equal(fr.actualFormation,null);
 const pr=projectFormationPriorityReview(p,{bodyReview:body,work},{policy:FORMATION_PRIORITY_REVIEW_VERSION,candidateId:id,...(Object.keys(selection).length?{selection}:{})});
 assert.equal(pr.state,dec.state);assert.equal(pr.actualPriority,null);
 const brief=projectFormationExplanationBrief(p,{bodyReview:body,work},{policy:FORMATION_EXPLANATION_BRIEF_VERSION,candidateId:id,...(Object.keys(selection).length?{selection}:{}),maxDetailRoutes:2});
 assert.equal(brief.summary.state,dec.state);assert.equal(brief.actualFormation,null);
 const response={summary:brief.summary,limitationsAcknowledged:true,claims:brief.references.filter(x=>x.required).map(x=>({kind:x.kind,text:'조건부 근거 확인',evidenceIds:[x.id]}))};
 assert.equal(validateFormationExplanationBriefResponse(brief,response).valid,true);assert.equal(validateFormationExplanationBriefResponse(brief,{...response,summary:{...response.summary,actualFormation:true}}).valid,false);
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(brief.analysis,null);else{
 assert.deepEqual(brief.analysis.routes.map(r=>r.routeId),pr.review.groups.flatMap(g=>g.routeIds));assert.ok(brief.coverage.detailedRoutes<=2);
 assert.equal(brief.coverage.detailedRoutes+brief.coverage.omittedDetailRoutes+brief.coverage.unavailableDetailRoutes,brief.coverage.totalRoutes);
 const refs=new Map(brief.analysis.routes.map(r=>[r.ref,r.routeId]));
 assert.deepEqual(brief.analysis.native.supportRefs.map(x=>refs.get(x)),dec.formula.supports);
 assert.deepEqual(brief.analysis.native.threats.map(t=>({threatId:refs.get(t.threatRef),rescueIds:t.rescueRefs.map(x=>refs.get(x))})),dec.formula.threats);
 for(const row of brief.analysis.routes){const x=pr.review.rows.find(r=>r.routeId===row.routeId);assert.equal(row.priority,x.priority);assert.equal(row.nativeRequirement,x.nativeRequirement);assert.equal(row.actualEffect,null);}
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(pr.review,null);else{
 assert.deepEqual(pr.review.rows.map(r=>r.routeId),dec.formula.variables);
 assert.deepEqual(pr.review.groups.flatMap(g=>g.routeIds).sort(),dec.formula.variables.slice().sort());
 for(const rr of pr.review.rows){const iv=ir.review.routes.find(x=>x.routeId===rr.routeId);assert.equal(rr.nativeRequirement,iv.baseline.state);assert.equal(rr.actualEffect,null);if(rr.selectedRequirement!==null)assert.equal(rr.selectedRequirement,iv.commonState);if(rr.priority==='native-necessity')assert.ok(['required-effective','required-ineffective'].includes(iv.baseline.state));}
 }
 const wire=projectFormationCrossMethodEvidence(p,{bodyReview:body,work},{policy:FORMATION_CROSS_METHOD_EVIDENCE_VERSION,candidateId:id});
 const restored=restoreFormationCrossMethodEvidence(JSON.parse(JSON.stringify(wire)));
 assert.equal(wire.state,dec.state);assert.equal(wire.actualFormation,null);assert.ok(wire.evidence.metrics.encodedBytes<=wire.evidence.metrics.rawBytes);
 assert.deepEqual(restored.decision,dec);assert.deepEqual(restored.supply,supply);assert.deepEqual(restored.balance,balance);assert.deepEqual(restored.climate,climate);assert.deepEqual(restored.bodyUse,bu);assert.deepEqual(restored.mangpai,mp);
 for(const x of restored.directedLinks)for(const eid of x.mangpaiEdgeIds)assert.ok(mp.review.rows.some(w=>w.edges.some(e=>e.edgeId===eid&&e.fromActorId===x.fromActorId&&e.toActorId===x.toActorId&&e.kind===x.kind)));
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(fr.review,null);else{
 assert.equal(fr.review.baseline.total,supply.review.comparison.scenarios[0].counts.total);
 if(fr.review.root){const counts=fr.review.root.counts;assert.equal(BigInt(counts.jointSatisfied)+BigInt(counts.formationWithoutObjectives)+BigInt(counts.formationBlocked)+BigInt(counts.formationUnmodeled),BigInt(counts.total));}
 assert.ok(fr.review.queries.every(q=>dec.formula.variables.includes(q.routeId)&&q.actualEffect===null));
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(ir.review,null);else{
 assert.deepEqual(ir.review.routes.map(r=>r.routeId),dec.formula.variables);
 assert.equal(ir.review.baseline.total,supply.review.comparison.scenarios[0].counts.total);
 for(const route of ir.review.routes){assert.equal(BigInt(route.baseline.effectiveFormationCount)+BigInt(route.baseline.ineffectiveFormationCount),BigInt(ir.review.baseline.satisfied));assert.equal(route.actualEffect,null);}
 }
 if(Object.keys(selection).length){const joint=projectFormationJointReview(p,{bodyReview:body,work},{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:id,selection});assert.equal(joint.state,dec.state);assert.equal(joint.actualFormation,null);assert.deepEqual(joint.selection,selection);assert.equal(joint.review.subsets.length,2**Object.keys(selection).length-1);assert.equal(joint.review.baseline.total,supply.review.comparison.scenarios[0].counts.total);}
 else if(!dec.formula||!dec.certificate.scopeComplete){const joint=projectFormationJointReview(p,{},{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:id,selection:{balance:{direction:'strong'}}});assert.equal(joint.review,null);assert.equal(joint.selection,null);}
 assert.throws(()=>projectFormationJointReview(p,{},{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:id,selection:{balance:{direction:'strong'},climate:{direction:'weak',sourceId:'x',groupIndex:0,memberIndex:null}}}));
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(mp.review,null);
 else {
 const m=mp.review,fp=p.interactionCandidates.find(x=>x.candidateId===id).footprints;
 assert.equal(m.rows.length+m.omitted.contactOnly+m.omitted.noExactEdge,work.candidates.length);
 for(const row of m.rows){const w=work.candidates.find(x=>x.id===row.workId);assert.deepEqual(row.assignments,w.assignments);assert.deepEqual(row.orientationOptions,w.orientationOptions);assert.deepEqual(row.edges.map(e=>e.edgeId),w.edgeIds);
 for(const e of row.edges)assert.deepEqual(e.routeIds,fp.filter(f=>f.edges.some(x=>x.fromActorId===e.fromActorId&&x.toActorId===e.toActorId&&x.kind===e.kind)).map(f=>f.routeId));
 assert.equal(row.coverage.baseline.total,supply.review.comparison.scenarios[0].counts.total);
 }
 for(const x of m.conflicts){const a=m.rows.find(r=>r.workId===x.leftWorkId),b=m.rows.find(r=>r.workId===x.rightWorkId);assert.ok(x.actorIds.every(id=>a.assignments.some(u=>u.actorId===id&&b.assignments.some(v=>v.actorId===id&&v.role!==u.role))));}
 const wrong=structuredClone(work);wrong.foundation.actors[0].stem='invalid';assert.throws(()=>projectFormationMangpaiReview(p,wrong,mq));
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(bu.review,null);
 else{
 for(const ctx of bu.review.contexts){
 const orig=body.contexts.find(x=>x.id===ctx.contextId);
 assert.deepEqual(ctx.scenarios.map(s=>s.scenarioId),orig.scenarios.filter(s=>ctx.contextId!=='pattern-day'||s.id===id).map(s=>s.id));
 for(const sc of ctx.scenarios){
 const source=orig.scenarios.find(s=>s.id===sc.scenarioId);assert.deepEqual(sc.bodyActorIds,source.bodyActorIds);assert.deepEqual(sc.useActorIds,source.useActorIds);
 for(const ref of sc.refs){const f=p.interactionCandidates.find(c=>c.candidateId===id).footprints.find(f=>f.routeId===ref.routeId);assert.ok(f);for(const e of ref.edges)assert.ok(f.edges.some(x=>x.id===e.edgeId&&x.fromActorId===e.fromActorId&&x.toActorId===e.toActorId));}
 for(const link of sc.rescueLinks)assert.ok(dec.formula.threats.some(t=>t.threatId===link.threatRouteId&&t.rescueIds.includes(link.rescueRouteId)));
 if(sc.partition)assert.equal(sc.partition.counts.total,supply.review.comparison.scenarios[0].counts.total);
 }
 }
 const wrong=structuredClone(body);wrong.body.actors[0].stem='invalid';assert.throws(()=>projectFormationBodyUseReview(p,wrong,uq));
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(climate.review,null);
 else {
 const cs=p.legacy.legacy.objectives.climate;
 for(const b of climate.review.branches){
 assert.deepEqual(b.sources.map(s=>s.sourceId),cs.map(s=>s.sourceId));
 const bb=balance.review.branches.find(x=>x.assumedDirection===b.assumedDirection);
 if(bb){assert.deepEqual(b.positiveIds,bb.partition.positiveIds);assert.deepEqual(b.damageIds,bb.partition.damageIds);}
 for(const src of b.sources){
 const native=cs.find(x=>x.sourceId===src.sourceId);
 assert.equal(src.conditionResolved,false);assert.equal(src.kind,native.kind);assert.equal(src.when,native.when);
 for(const g of src.groups){
 const ng=g.groupIndex===null?native.ungrouped:native.groups[g.groupIndex];
 assert.deepEqual(g.members.map(m=>m.stem),ng.members.filter((m,i)=>g.memberIndex===null||g.memberIndex===i).map(m=>m.stem));
 for(const m of g.members){const nm=ng.members[m.memberIndex];assert.deepEqual(m.options.map(o=>[o.actorId,o.screenMet]),nm.options.map(o=>[o.actorId,o.screenMet]));}
 assert.equal(g.partition.counts.total,supply.review.comparison.scenarios[0].counts.total);
 if(bb)for(const cell of bb.partition.cells){const sum=g.partition.cells.filter(x=>x.positiveEffective===cell.positiveEffective&&x.damageEffective===cell.damageEffective).reduce((a,x)=>a+BigInt(x.counts.total),0n);assert.equal(sum,BigInt(cell.counts.total));}
 assert.equal(g.partition.actualAdequacy,null);
 }
 }
 }
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(balance.review,null);
 else{
 const method=p.methodCandidates.find(x=>x.candidateId===id);
 assert.deepEqual(balance.review.branches.map(x=>x.assumedDirection),method.branches.filter(x=>x.assumedDirection!==null).map(x=>x.assumedDirection));
 for(const b of balance.review.branches){
 const source=method.branches.find(x=>x.assumedDirection===b.assumedDirection);
 assert.deepEqual(b.actors.map(x=>x.actorId),source.actors.filter(x=>x.balanceMembership===true).map(x=>x.actorId));
 for(const a of b.actors){const s=source.actors.find(x=>x.actorId===a.actorId);assert.ok(a.positiveIds.every(id=>s.pattern.some(r=>r.routeId===id&&r.grounded)));assert.ok(a.damageIds.every(id=>s.damage.some(r=>r.routeId===id)));}
 assert.equal(b.partition.counts.total,supply.review.comparison.scenarios[0].counts.total);
 assert.equal(b.partition.cells.reduce((n,x)=>n+BigInt(x.counts.total),0n),BigInt(b.partition.counts.total));
 }
 if(dec.formula.variables.length){const assumptions=[{routeId:dec.formula.variables[0],effective:false}],x=projectFormationBalanceReview(p,{...bq,assumptions});assert.deepEqual(x.assumptions,assumptions);assert.equal(x.actualFormation,null);}
 }
 if(!dec.formula||!dec.certificate.scopeComplete)assert.equal(supply.review,null);
 else{
 supplyRows++;const v=supply.review;
 assert.equal(v.comparison.scenarios.length,6);assert.equal(v.comparison.scenarios[0].modeled,dec.evaluation.modeled);
 for(const sc of v.comparison.scenarios){
 const expected=projectFormationDecisionEvidence(p,{candidateId:id,assumptions:sc.assumptions});assert.equal(sc.state,expected.state);assert.equal(sc.modeled,expected.evaluation.modeled);assert.equal(sc.actualFormation,null);
 assert.equal(BigInt(sc.counts.satisfied)+BigInt(sc.counts.blocked)+BigInt(sc.counts.unresolved),BigInt(sc.counts.total));
 }
 const root=v.routes.flatMap(r=>r.singleRootCuts)[0],actor=v.routes[0]?.sources[0]?.supplies[0]?.actorId;
 if(actor!==undefined){const s=projectFormationSupplyReview(p,{...sq,excludedActorId:actor,...(root===undefined?{}:{excludedRootId:root})});assert.equal(s.review.actorExclusion.actorId,actor);assert.equal(s.review.actorExclusion.actualFormation,null);if(root!==undefined)assert.equal(s.review.rootExclusion.rootId,root);}
 assert.throws(()=>projectFormationSupplyReview(p,{...sq,excludedActorId:'unknown-actor'}));
 }
 const a=selectFormationExplanationEvidence(p,{...query,topics:['pattern']}),b=selectFormationExplanationEvidence(p,{...query,topics:['useful','temporal']});
 contractRefs+=reviewContract(a)+reviewContract(b);assert.deepEqual(a.decision,dec);assert.deepEqual(b.decision,dec);assert.deepEqual(b.review,row);assert.deepEqual(a.natal,p.natal);
 assert.equal(a.methods,null);assert.equal(a.temporal,null);assert.equal(a.coverage.methods,'not-requested');
 assert.deepEqual(b.methods.candidate,p.methodCandidates.find(x=>x.candidateId===id)??null);
 assert.deepEqual(b.methods.strengthPremises,p.legacy.legacy.legacy.objectives.strengthPremises);
 assert.deepEqual(b.temporal.hidden,p.legacy.hiddenComparisons);
 assert.ok(b.temporal.structural.every(x=>x.candidates.every(y=>y.candidateId===id)));assert.ok(b.temporal.capacity.every(x=>x.candidates.every(y=>y.candidateId===id)));
 assert.deepEqual(new Set(a.peers.map(x=>x.candidateId)),new Set(p.candidateReviews.filter(x=>x.candidateId!==id).map(x=>x.candidateId)));
 const routes=new Set(b.routeIndex.map(x=>x.id));
 for(const rt of b.decision.routeEvidence)assert.ok(routes.has(rt.routeId));
 for(const branch of b.methods.candidate?.branches??[])for(const actor of branch.actors)for(const rr of [...actor.pattern,...actor.damage,...actor.climateContacts])assert.ok(routes.has(rr.routeId));
 assert.equal(b.actualOutcome,null);assert.equal(b.selectionAuthority,false);
 if(row.graphCovered)covered++;else uncovered++;if(!p.completeHour)partial++;
 if(row.graphCovered&&b.routeIndex.length){
 const assumptions=[{routeId:b.routeIndex[0].id,effective:true}];
 const h=selectFormationExplanationEvidence(p,{...query,topics:['pattern'],assumptions});
 contractRefs+=reviewContract(h);assert.deepEqual(h.decision.assumptions,assumptions);assert.equal(h.decision.actualFormation,null);
 }
 const selected=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0,candidateId:id}),s=selectFormationExplanationEvidence(selected,{...query,topics:['pattern']});
 assert.deepEqual(s.decision,a.decision);assert.deepEqual(new Set(s.peers.map(x=>x.candidateId)),new Set(a.peers.map(x=>x.candidateId)));
 }
 }
 assert.ok(covered>0&&partial>0);
 const r=analyzeConditionalJudgmentV4({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION}),p=selectConditionalJudgmentEvidenceV4(r,{frameIndex:0}),q={policy:FORMATION_EXPLANATION_VERSION,candidateId:'unknown'};
 const x=selectFormationExplanationEvidence(p,{...q,topics:['useful','temporal']});contractRefs+=reviewContract(x);assert.equal(x.state,'restricted');assert.equal(x.natal,null);assert.equal(x.actors,null);assert.equal(x.methods,null);assert.equal(x.temporal,null);assert.equal(x.coverage.methods,'restricted');
 for(const topics of [[],['wealth'],['pattern','pattern']])assert.throws(()=>selectFormationExplanationEvidence(p,{...q,topics}));
 console.log('V57_FORMATION_EXPLANATION '+JSON.stringify({covered,uncovered,partial,contractRefs,supplyRows}));
});
