import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeClassicalStrategyJudgment,selectClassicalStrategyEvidence,CLASSICAL_STRATEGY_JUDGMENT_VERSION,selectConditionalJudgmentEvidenceV4} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CLASSICAL_STRATEGY_JUDGMENT_VERSION};
test('36 charts: shared source strategy rules and selected evidence preserve original judgments',()=>{
 let count=0,arrivals=0,shared=0,selected=0,resource=0,foodWealth=0,foodOwl=0,foodRescues=0,foodKillingPressure=0,foodAlternatives=0;
 const byRule={};
 for(let i=0;i<36;i++){
 const r=analyzeClassicalStrategyJudgment({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const query={frameIndex:0,activeLayers:s.activeLayers},p=selectClassicalStrategyEvidence(r,query);
 assert.deepEqual(p.resourceWealthSourceAudit,r.resource.resourceWealthSourceAudit);
 assert.deepEqual(p.resourceTransitSourceAudit,r.resource.resourceTransitSourceAudit);
 assert.deepEqual(p.foodFormationSourceAudit,r.foodFormationSourceAudit);
 assert.notEqual(p.foodFormationSourceAudit,r.foodFormationSourceAudit);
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
 const claims=new Map(r.foodFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('food-wealth-role-wording').readings.map(x=>x.text),['生財','生正財']);
 assert.equal(claims.get('food-exposed-wealth-rescue').evidenceGrade,'A');
 for(const c of s.candidates){
 if(c.family==='food'){
 const evidence=c.foodFormation;
 const original=p.legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId);
 const routes=new Map(original.routes.map(x=>[x.id,x]));
 assert.deepEqual(evidence.wealthSupport.map(x=>x.routeId),original.routes.filter(x=>x.ruleId==='food-wealth').map(x=>x.id));
 const checkWealth=w=>{
 assert.ok(['정재','편재'].includes(w.participant.tenGod));
 assert.equal(w.exposed,w.participant.layer==='visible');
 const profile=p.legacy.legacy.legacy.profiles.find(x=>x.actorId===w.participant.actorId);
 assert.equal(w.unclashedSubstantialRootObserved,profile?.axes.anySubstantial??null);
 };
 for(const row of evidence.wealthSupport){
 const route=routes.get(row.routeId);
 assert.equal(row.groundingBasis,route.groundingBasis);
 assert.equal(row.food.actorId,route.roles.target);
 assert.equal(row.wealth.participant.actorId,route.roles.helper);
 assert.ok(row.claimIds.every(id=>claims.has(id)));
 assert.ok(row.conditions.every(x=>x.state==='unresolved'));
 assert.equal(row.actualEffect,null);
 checkWealth(row.wealth);
 for(const feed of row.exposedKilling){
 assert.equal(feed.killing.tenGod,'편관');
 assert.equal(feed.killing.layer,'visible');
 assert.deepEqual(feed.wealthToKilling,{fromActorId:row.wealth.participant.actorId,toActorId:feed.killing.actorId,kind:'generate',actualEffect:null});
 assert.equal(feed.orderingEffect,null);
 assert.equal(feed.actualDamage,null);
 foodKillingPressure++;
 }
 foodWealth++;
 }
 const threats=original.threats.filter(x=>routes.get(x.threatRouteId).ruleId==='food-owl');
 assert.deepEqual(evidence.owlThreats.map(x=>x.routeId),threats.map(x=>x.threatRouteId));
 for(const [index,row] of evidence.owlThreats.entries()){
 const route=routes.get(row.routeId);
 assert.equal(row.food.actorId,route.roles.target);
 assert.equal(row.owl.actorId,route.roles.obstacle);
 assert.equal(row.owl.tenGod,'편인');
 assert.equal(row.actualDamage,null);
 assert.deepEqual(row.wealthRescues.map(x=>x.routeId),threats[index].rescueRouteIds.filter(id=>routes.get(id).ruleId==='food-wealth-rescue'));
 for(const rescue of row.wealthRescues){
 const route=routes.get(rescue.routeId);
 assert.equal(rescue.wealth.participant.actorId,route.roles.helper);
 assert.equal(rescue.groundingBasis,route.groundingBasis);
 checkWealth(rescue.wealth);
 assert.equal(rescue.actualRescue,null);
 foodRescues++;
 }
 foodOwl++;
 }
 for(const alt of evidence.killingAlternatives){
 assert.ok(c.paths.some(x=>x.id===alt.pathId));
 assert.equal(alt.visibleWealthObserved,alt.visibleWealthActorIds.length?true:s.completeScope?false:null);
 assert.equal(alt.wealthAbsenceConfirmed,null);
 assert.equal(alt.actualStrategy,null);
 foodAlternatives++;
 }
 assert.equal(evidence.actualFormation,null);
 }else assert.equal(c.foodFormation,null);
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
 assert.ok(count>0&&arrivals>0&&selected>0&&resource>0&&foodWealth>0&&foodOwl>0&&foodRescues>0&&foodKillingPressure>0&&foodAlternatives>0);
 console.log('V55_CLASSICAL_STRATEGY '+JSON.stringify({count,arrivals,shared,selected,resource,foodWealth,foodOwl,foodRescues,foodKillingPressure,foodAlternatives,byRule}));
});
test('restricted scope',()=>{
 const r=analyzeClassicalStrategyJudgment({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 const p=selectClassicalStrategyEvidence(r,{frameIndex:0});assert.equal(p.status,'restricted');assert.deepEqual(p.strategyCandidates,[]);assert.deepEqual(p.resourceCandidates,[]);
});
