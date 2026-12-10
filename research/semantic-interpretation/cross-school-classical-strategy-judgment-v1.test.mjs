import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeClassicalStrategyJudgment,selectClassicalStrategyEvidence,CLASSICAL_STRATEGY_JUDGMENT_VERSION,selectConditionalJudgmentEvidenceV4} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CLASSICAL_STRATEGY_JUDGMENT_VERSION};
test('36 charts: shared source strategy rules and selected evidence preserve original judgments',()=>{
 let count=0,arrivals=0,shared=0,selected=0,resource=0;
 const byRule={};
 for(let i=0;i<36;i++){
 const r=analyzeClassicalStrategyJudgment({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const query={frameIndex:0,activeLayers:s.activeLayers},p=selectClassicalStrategyEvidence(r,query);
 assert.deepEqual(p.resourceWealthSourceAudit,r.resource.resourceWealthSourceAudit);
 assert.deepEqual(p.resourceTransitSourceAudit,r.resource.resourceTransitSourceAudit);
 assert.deepEqual(p.resourceKillingSourceAudit,r.resource.resourceKillingSourceAudit);
 assert.notEqual(p.resourceKillingSourceAudit,r.resource.resourceKillingSourceAudit);
 assert.deepEqual(p.resourceOfficerSourceAudit,r.resource.resourceOfficerSourceAudit);
 assert.notEqual(p.resourceOfficerSourceAudit,r.resource.resourceOfficerSourceAudit);
 assert.deepEqual(p.resourceOutputCombinationSourceAudit,r.resource.resourceOutputCombinationSourceAudit);
 assert.notEqual(p.resourceOutputCombinationSourceAudit,r.resource.resourceOutputCombinationSourceAudit);
 assert.deepEqual(p.resourceOutputSourceAudit,r.resource.resourceOutputSourceAudit);
 assert.notEqual(p.resourceOutputSourceAudit,r.resource.resourceOutputSourceAudit);
 assert.deepEqual(p.strategyCandidates,s.candidates);assert.deepEqual(p.resourceCandidates,r.resource.frames[0].scenarios[j].candidates);
 assert.deepEqual(p.legacy,selectConditionalJudgmentEvidenceV4(r.resource.base,query));
 for(const c of s.candidates){
 const native=r.resource.base.synthesis.comparison.interaction.synthesis.base.hidden.transit.access.capacity.v2.review.pattern.candidates.find(x=>x.candidateId===c.candidateId);
 assert.equal(new Set(c.paths.map(x=>x.id)).size,c.paths.length);
 if(c.scope==='storage-anchor-not-covered')assert.deepEqual(c.paths,[]);
 for(const w of c.paths){
 assert.ok(Object.values(w.roles).some(id=>native.anchorIds.includes(id)));assert.ok(w.requiredTransitLayers.every(l=>s.activeLayers.includes(l)));
 assert.ok(w.participants.some(a=>a.actorId===w.roles.helper&&a.layer==='visible'));assert.equal(w.actualEffect,null);
 if(!s.completeScope)assert.equal(w.state,'scope-incomplete');
 for(const x of w.sharedDamage){assert.ok(p.legacy.canonicalCandidates.find(z=>z.candidateId===c.candidateId).routes.some(z=>z.id===x.routeId&&z.kind==='damage'));shared++;}
 if(w.requiredTransitLayers.length)arrivals++;count++;byRule[w.ruleId]=(byRule[w.ruleId]??0)+1;
 }
 }
 for(const c of [...p.resourceCandidates,...p.strategyCandidates]){
 const q=selectClassicalStrategyEvidence(r,{...query,candidateId:c.candidateId});
 assert.deepEqual(q.resourceCandidates,p.resourceCandidates.filter(x=>x.candidateId===c.candidateId));
 assert.deepEqual(q.strategyCandidates,p.strategyCandidates.filter(x=>x.candidateId===c.candidateId));selected++;
 }
 resource+=p.resourceCandidates.flatMap(c=>c.actions).length;
 assert.equal(p.actualOutcome,null);
 }
 }
 assert.ok(count>0&&arrivals>0&&selected>0&&resource>0);
 console.log('V55_CLASSICAL_STRATEGY '+JSON.stringify({count,arrivals,shared,selected,resource,byRule}));
});
test('restricted scope',()=>{
 const r=analyzeClassicalStrategyJudgment({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 const p=selectClassicalStrategyEvidence(r,{frameIndex:0});assert.equal(p.status,'restricted');assert.deepEqual(p.strategyCandidates,[]);assert.deepEqual(p.resourceCandidates,[]);
});
