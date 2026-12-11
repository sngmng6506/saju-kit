import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeClassicalStrategyJudgment,selectClassicalStrategyEvidence,CLASSICAL_STRATEGY_JUDGMENT_VERSION,selectConditionalJudgmentEvidenceV4} from 'saju-kit/service';
import {STEMS} from '../../src/core/ganji.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {stemCombination} from '../../src/core/relations.js';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:CLASSICAL_STRATEGY_JUDGMENT_VERSION};
test('36 charts: shared source strategy rules and selected evidence preserve original judgments',()=>{
 let count=0,arrivals=0,shared=0,selected=0,resource=0,foodWealth=0,foodOwl=0,foodRescues=0,foodKillingPressure=0,foodAlternatives=0,foodTransit=0,killingReviews=0,hurtingReviews=0,bladeReviews=0;
 const byRule={};
 for(let i=0;i<36;i++){
 const r=analyzeClassicalStrategyJudgment({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const query={frameIndex:0,activeLayers:s.activeLayers},p=selectClassicalStrategyEvidence(r,query);
 assert.deepEqual(p.resourceWealthSourceAudit,r.resource.resourceWealthSourceAudit);
 assert.deepEqual(p.resourceTransitSourceAudit,r.resource.resourceTransitSourceAudit);
 assert.deepEqual(p.foodFormationSourceAudit,r.foodFormationSourceAudit);
 assert.deepEqual(p.killingFormationSourceAudit,r.killingFormationSourceAudit);
 assert.deepEqual(p.hurtingFormationSourceAudit,r.hurtingFormationSourceAudit);
 assert.deepEqual(p.bladeFormationSourceAudit,r.bladeFormationSourceAudit);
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
 if(!s.activeLayers.length)assert.deepEqual(evidence.transitClauseReviews,[]);
 for(const review of evidence.transitClauseReviews){
 assert.ok(review.claimIds.every(id=>claims.has(id)));
 for(const e of review.natalEvidence){
 assert.ok(e.routeIds.every(id=>routes.get(id)?.roles.target===review.foodActorId));
 assert.ok(e.pathIds.every(id=>c.paths.find(x=>x.id===id)?.requiredTransitLayers.length===0));
 }
 assert.ok(review.arrivalGroups.every(g=>g.length&&g.every(a=>s.activeLayers.includes(a.transitLayer))));
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 assert.equal(review.actualFavorability,null);
 foodTransit++;
 }
 assert.equal(evidence.actualFormation,null);
 }else assert.equal(c.foodFormation,null);
 if(c.family==='killing'){
 const k=c.killingFormation,kc=new Map(r.killingFormationSourceAudit.claims.map(x=>[x.id,x]));
 const croutes=new Map(p.legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId).routes.map(x=>[x.id,x]));
 assert.deepEqual(k.foodControl.map(x=>x.routeId),[...croutes.values()].filter(x=>x.ruleId==='killing-food').map(x=>x.id));
 assert.deepEqual(k.wealthFeeding.map(x=>x.routeId),[...croutes.values()].filter(x=>x.ruleId==='killing-wealth').map(x=>x.id));
 for(const f of k.foodControl)for(const w of f.exposedWealth)assert.ok(w.wealthBeforeFood===null||w.wealth.scope==='natal'&&f.food.scope==='natal');
 for(const w of k.wealthFeeding)assert.deepEqual(w.readings.map(x=>x.reading),['caution','support']);
 if(!s.activeLayers.length)assert.deepEqual(k.transitClauseReviews,[]);
 for(const review of k.transitClauseReviews){
 assert.ok(review.claimIds.every(id=>kc.has(id)));
 assert.ok(review.arrivalGroups.every(g=>g.length&&g.every(a=>s.activeLayers.includes(a.transitLayer))));
 assert.ok(review.natalEvidence.every(e=>e.routeIds.every(id=>croutes.get(id)?.roles.target===review.killingActorId)));
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 assert.equal(review.actualFavorability,null);
 }
 assert.ok([...k.foodControl.flatMap(x=>[...x.claimIds,...x.exposedWealth.flatMap(y=>y.claimIds),...x.exposedResource.flatMap(y=>y.claimIds)]),...k.resourceUse.flatMap(x=>x.claimIds),...k.wealthFeeding.flatMap(x=>x.readings.map(y=>y.claimId))].every(id=>kc.has(id)));
 assert.equal(k.actualFormation,null);
 killingReviews++;
 }else assert.equal(c.killingFormation,null);
 if(c.family==='hurting-officer'){
 const h=c.hurtingFormation,hc=new Map(r.hurtingFormationSourceAudit.claims.map(x=>[x.id,x]));
 const hroutes=p.legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId).routes;
 assert.deepEqual(h.wealthUse.map(x=>x.routeId),hroutes.filter(x=>x.ruleId==='hurting-wealth').map(x=>x.id));
 assert.deepEqual(h.resourceUse.map(x=>x.routeId),hroutes.filter(x=>x.ruleId==='hurting-resource').map(x=>x.id));
 assert.deepEqual(h.officerUse.map(x=>x.routeId),hroutes.filter(x=>x.ruleId==='hurting-officer-conflict').map(x=>x.id));
 assert.ok([...h.wealthUse.flatMap(x=>[...x.claimIds,x.sharedMonthRoot.claimId]),...h.resourceUse.flatMap(x=>[...x.claimIds,x.bothResourceRolesExposed.claimId]),...h.wealthResourcePairs.flatMap(x=>x.claimIds),...h.killingResource.map(x=>x.claimId),...h.officerUse.map(x=>x.claimId)].every(id=>hc.has(id)));
 for(const x of h.wealthResourcePairs)assert.equal(x.adjacent,x.betweenActorIds.length===0);
 for(const x of h.killingResource)assert.equal(x.visibleWealthObserved,x.visibleWealthActorIds.length?true:s.completeScope?false:null);
 if(!s.activeLayers.length)assert.deepEqual(h.transitClauseReviews,[]);
 for(const review of h.transitClauseReviews){
 assert.ok(review.claimIds.every(id=>hc.has(id)));
 assert.ok(review.arrivalGroups.every(g=>g.length&&g.every(a=>s.activeLayers.includes(a.transitLayer))));
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 assert.equal(review.actualFavorability,null);
 }
 assert.equal(h.actualFormation,null);
 hurtingReviews++;
 }else assert.equal(c.hurtingFormation,null);
 if(c.family==='blade'){
 const b=c.bladeFormation,bc=new Map(r.bladeFormationSourceAudit.claims.map(x=>[x.id,x]));
 const broutes=p.legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId).routes;
 assert.deepEqual(b.controllerUse.map(x=>x.routeId),broutes.filter(x=>x.ruleId==='blade-controller').map(x=>x.id));
 for(const x of b.controllerUse){assert.ok(['정관','편관'].includes(x.controller.tenGod));assert.ok(x.claimIds.every(id=>bc.has(id)));}
 for(const x of b.bladeKillingCombinations)assert.deepEqual([x.blade.tenGod,x.killing.tenGod],['겁재','편관']);
 if(b.wealthUse)assert.equal(b.wealthUse.outputObserved,b.wealthUse.outputActorIds.length?true:s.completeScope?false:null);
 if(!s.activeLayers.length)assert.deepEqual(b.transitClauseReviews,[]);
 for(const review of b.transitClauseReviews){
 assert.ok(review.claimIds.every(id=>bc.has(id)));
 assert.ok(review.arrivalGroups.every(g=>g.length&&g.every(a=>s.activeLayers.includes(a.transitLayer))));
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 assert.equal(review.actualFavorability,null);
 }
 assert.equal(b.actualFormation,null);
 bladeReviews++;
 }else assert.equal(c.bladeFormation,null);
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
 assert.ok(count>0&&arrivals>0&&selected>0&&resource>0&&foodWealth>0&&foodOwl>0&&foodRescues>0&& foodKillingPressure>0&& foodAlternatives>0&& foodTransit>0&& killingReviews>0&&hurtingReviews>0&&bladeReviews>0);
  console.log('V55_CLASSICAL_STRATEGY '+JSON.stringify({count,arrivals,shared,selected,resource,foodWealth,foodOwl,foodRescues,foodKillingPressure,foodAlternatives,foodTransit,killingReviews,hurtingReviews,bladeReviews,byRule}));
});
test('restricted scope',()=>{
 const r=analyzeClassicalStrategyJudgment({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 const p=selectClassicalStrategyEvidence(r,{frameIndex:0});assert.equal(p.status,'restricted');assert.deepEqual(p.strategyCandidates,[]);assert.deepEqual(p.resourceCandidates,[]);
});

test('literal food and killing do not form a stem combination under the core correspondences',()=>{
 let commentaryPairs=0;
 for(const day of STEMS){
 const stem=role=>STEMS.find(x=>tenGodForStem(day,x)===role);
 assert.equal(stemCombination(stem('식신'),stem('편관')),null);
 if(stemCombination(stem('상관'),stem('편관')))commentaryPairs++;
 }
 assert.ok(commentaryPairs>0);
});
test('food positional, combination and seasonal evidence remains scoped and unresolved',()=>{
 const packet=(birth,activeLayers,candidateId)=>{
 const r=analyzeClassicalStrategyJudgment({...opts,birth});
 return selectClassicalStrategyEvidence(r,{frameIndex:0,activeLayers,candidateId});
 };
 const ordered=packet({y:1933,m:9,d:10,hh:22,mm:0},[],'principal:신');
 const exact=ordered.strategyCandidates[0].foodFormation.wealthSupport.find(w=>w.wealth.participant.actorId==='visible:year'&&w.food.actorId==='hidden:month:신');
 assert.ok(exact);
 const feed=exact.exposedKilling.find(f=>f.killing.actorId==='visible:hour');
 assert.deepEqual(feed.natalInterposition,{claimId:'food-wealth-killing-interposition',wealthBeforeKilling:true,betweenFoodActorIds:['visible:month']});
 assert.equal(feed.orderingEffect,null);
 assert.equal(feed.actualDamage,null);
 const combined=packet({y:1978,m:1,d:15,hh:16,mm:0},['ilun'],'principal:기');
 const combo=combined.strategyCandidates[0].foodFormation.wealthSupport.flatMap(w=>w.exposedKilling).find(f=>f.hurtingCombinations.length);
 assert.ok(combo);
 for(const x of combo.hurtingCombinations){
 assert.equal(x.hurting.tenGod,'상관');
 assert.equal(x.claimId,'food-killing-combination-hurting-commentary');
 assert.deepEqual(x.contactIds,x.hurting.combinationContactIds.filter(id=>combo.killing.combinationContactIds.includes(id)));
 assert.equal(x.actualKillingRestriction,null);
 assert.equal(x.actualWealthPreserved,null);
 }
 const hot=packet({y:1993,m:6,d:13,hh:8,mm:0},[],'principal:정').strategyCandidates[0];
 const seasonal=hot.foodFormation.seasonalResource.find(x=>x.owlThreatRouteIds.length);
 const path=hot.paths.find(p=>p.id===seasonal.pathId);
 assert.equal(path.ruleId,'food-seasonal-resource-review');
 assert.deepEqual(seasonal.owlThreatRouteIds,hot.foodFormation.owlThreats.filter(x=>x.owl.actorId===path.roles.helper&&x.food.actorId===path.roles.food).map(x=>x.routeId));
 assert.equal(seasonal.climateNeed,null);
 assert.equal(seasonal.actualException,null);
});
test('food transit clauses keep edition variants and conflicting context readings for the same arrival',()=>{
 const reviews=(birth,target,activeLayers,candidateId)=>{
  const r=analyzeClassicalStrategyJudgment({...opts,targets:[target],transitLayers:['seun','wolun'],birth});
  return selectClassicalStrategyEvidence(r,{frameIndex:0,activeLayers,candidateId}).strategyCandidates[0].foodFormation.transitClauseReviews;
 };
 const at=(y,m)=>({y,m,d:10,hh:12,mm:0,timeBasis:'UTC+09:00'});
 const claims=new Map(analyzeClassicalStrategyJudgment({...opts,birth:{y:1982,m:5,d:21,hh:12,mm:0}}).foodFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('food-transit-generation-weight').readings.map(x=>x.text),['財重食輕，則行財食','財食輕則行財食','財重食輕，則行財食']);
 assert.equal(claims.get('food-transit-killing-resource-authority').editionStatus,'variant-unresolved');
 const variant=reviews({y:1982,m:5,d:21,hh:12,mm:0},at(2028,9),['wolun'],'principal:병').find(x=>x.id==='killing-resource-with-authority');
 assert.equal(variant.reading,'variant-unresolved');
 assert.deepEqual(variant.claimIds,['food-transit-killing-resource-authority']);
 assert.ok(variant.arrivalGroups[0].every(a=>['officer','killing'].includes(a.role)));
 const pair=(rows,a,b)=>{
  const [x,y]=[a,b].map(id=>rows.find(r=>r.id===id));
  assert.ok(x&&y);
  const ids=r=>r.arrivalGroups.flat().map(a=>a.actorId);
  assert.ok(ids(y).length&&ids(y).every(id=>ids(x).includes(id)));
  return [x.reading,y.reading];
 };
 const control=reviews({y:1980,m:7,d:23,hh:18,mm:0},at(2030,7),['seun'],'principal:기');
 assert.deepEqual(pair(control,'killing-control-with-wealth','killing-overcontrol-with-wealth'),['caution','support']);
 const hot=reviews({y:1993,m:6,d:13,hh:8,mm:0},at(2021,5),['wolun'],'principal:정');
 assert.deepEqual(pair(hot,'vigorous-food-resource-with-resource-or-authority','summer-wood-with-resource'),['caution','support']);
 const summer=hot.find(x=>x.id==='summer-wood-with-resource');
 assert.equal(summer.natalEvidence[0].context,'seasonal');
 assert.ok(summer.conditions.some(x=>x.id==='climate-need-resolved'&&x.state==='unresolved'));
});
test('killing formation reproduces the wealth removing resource case and keeps edition variants',()=>{
 const packet=(birth,candidateId,y=2026)=>selectClassicalStrategyEvidence(analyzeClassicalStrategyJudgment({...opts,targets:[{y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],birth}),{frameIndex:0,activeLayers:[],candidateId});
 // 周丞相 戊戌 甲子 丁未 庚戌: 甲 resource restrains 戊 output and 庚 wealth removes 甲.
 const zhou=packet({y:2078,m:12,d:26,hh:20,mm:0},'principal:계',2090);
 const k=zhou.strategyCandidates[0].killingFormation;
 const block=k.resourceBlocksFood.find(x=>x.resource.actorId==='visible:month');
 assert.equal(block.resource.stem,'갑');
 assert.equal(block.food.stem,'무');
 assert.deepEqual(block.wealthRemovals.map(x=>x.wealth.stem),['경']);
 assert.equal(block.actualDamage,null);
 const feed=k.wealthFeeding.find(x=>x.wealth.actorId==='visible:hour');
 assert.deepEqual(feed.readings.map(x=>[x.claimId,x.reading]),[['killing-wealth-party','caution'],['killing-wealth-clears-light-killing','support']]);
 const claims=new Map(zhou.killingFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('killing-wealth-removes-resource').readings.map(x=>x.text.includes('印制')),[true,true,false]);
 assert.equal(claims.get('killing-food-resource-before-food').editionStatus,'variant-unresolved');
 const ordered=packet({y:2007,m:4,d:18,hh:21,mm:0},'principal:무').strategyCandidates[0].killingFormation;
 const first=ordered.foodControl.flatMap(f=>f.exposedWealth).find(w=>w.wealthBeforeFood===true);
 assert.ok(first);
 assert.equal(first.actualInterference,null);
});
test('killing transit clauses follow the wealth removing resource context and keep edition and commentary doubts',()=>{
 const reviews=(birth,target,activeLayers,candidateId)=>selectClassicalStrategyEvidence(analyzeClassicalStrategyJudgment({...opts,transitLayers:['seun','wolun'],targets:[target],birth}),{frameIndex:0,activeLayers,candidateId}).strategyCandidates[0].killingFormation.transitClauseReviews;
 const at=(y,m)=>({y,m,d:10,hh:12,mm:0,timeBasis:'UTC+09:00'});
 const zhou={y:2078,m:12,d:26,hh:20,mm:0};
 const rob=reviews(zhou,at(2082,6),['wolun'],'principal:계').find(x=>x.id==='wealth-removal-with-rob-wealth');
 assert.equal(rob.reading,'caution');
 assert.equal(rob.natalEvidence[0].context,'wealthRemoval');
 assert.deepEqual(rob.arrivalGroups[0].map(a=>a.role),['rob-wealth']);
 const seun=reviews(zhou,at(2090,9),['seun'],'principal:계');
 const wealth=seun.find(x=>x.id==='wealth-removal-with-wealth');
 assert.deepEqual(wealth.claimIds,['killing-transit-wealth-removes-resource-wealth-wording']);
 assert.ok(wealth.conditions.some(x=>x.id==='edition-reading-resolved'));
 const claims=new Map(analyzeClassicalStrategyJudgment({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0}}).killingFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('killing-transit-wealth-removes-resource-wealth-wording').readings.map(x=>x.text.includes('喜財')),[false,true,true]);
 assert.equal(claims.get('killing-transit-resource-hurting-commentary').evidenceGrade,'C');
 const output=reviews({y:1975,m:12,d:6,hh:9,mm:0},at(2015,2),['wolun'],'principal:임').find(x=>x.id==='resource-use-with-output');
 assert.equal(output.reading,'support');
 assert.deepEqual(output.claimIds,['killing-transit-resource-use','killing-transit-resource-hurting-commentary']);
 assert.ok(output.conditions.some(x=>x.id==='hurting-clause-authenticity'));
});
test('hurting formation reproduces separated wealth and resource and keeps the resource root variant',()=>{
 const formation=(birth,y)=>selectClassicalStrategyEvidence(analyzeClassicalStrategyJudgment({...opts,targets:[{y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],birth}),{frameIndex:0,activeLayers:[],candidateId:'principal:신'});
 // 丞相 壬戌 己酉 戊午 丁巳: 壬 wealth and 丁 resource are separated by 己 and 戊.
 const minister=formation({y:1982,m:10,d:2,hh:10,mm:30},2026);
 const h=minister.strategyCandidates[0].hurtingFormation;
 const pair=h.wealthResourcePairs.find(x=>x.wealth.stem==='임'&&x.resource.stem==='정');
 assert.deepEqual(pair.betweenActorIds,['visible:month','visible:day']);
 assert.equal(pair.adjacent,false);
 assert.equal(pair.actualNoninterference,null);
 assert.ok(h.resourceUse.some(x=>x.resource.actorId==='visible:hour'));
 const claims=new Map(minister.hurtingFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('hurting-resource-root-wording').readings.map(x=>x.text.slice(0,4)),['然印要根','然印旺根','然印旺極']);
 assert.equal(claims.get('hurting-resource-root-wording').editionStatus,'variant-unresolved');
 // 史春芳 壬午 己酉 戊午 庚申: hurting generates the year wealth.
 const shi=formation({y:2062,m:10,d:2,hh:16,mm:30},2070).strategyCandidates[0].hurtingFormation;
 assert.deepEqual(shi.wealthUse.map(x=>[x.hurting.tenGod,x.wealth.actorId]),[['상관','visible:year']]);
 assert.deepEqual(shi.wealthResourcePairs,[]);
});
test('hurting transit clauses return the separated wealth-resource reading beside the wearing-resource caution',()=>{
 const r=analyzeClassicalStrategyJudgment({...opts,transitLayers:['seun','wolun'],targets:[{y:2026,m:4,d:10,hh:12,mm:0,timeBasis:'UTC+09:00'}],birth:{y:1982,m:10,d:2,hh:10,mm:30}});
 const reviews=selectClassicalStrategyEvidence(r,{frameIndex:0,activeLayers:['wolun'],candidateId:'principal:신'}).strategyCandidates[0].hurtingFormation.transitClauseReviews;
 const pair=reviews.find(x=>x.id==='wealth-resource-heavy-resource-with-wealth');
 const worn=reviews.find(x=>x.id==='resource-use-with-wealth');
 assert.deepEqual([pair.reading,worn.reading],['support','caution']);
 assert.deepEqual(pair.arrivalGroups,worn.arrivalGroups);
 assert.deepEqual(pair.natalEvidence[0].actorIds.sort(),['visible:hour','visible:year']);
 assert.ok(pair.conditions.some(x=>x.id==='resource-heavy-with-wealth'));
 const claims=new Map(r.hurtingFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('hurting-transit-killing-resource-wording').readings.map(x=>x.text),['逢財印危','逢財即危','逢財即危']);
 assert.equal(claims.get('hurting-transit-wealth-heavy-light-day').editionStatus,'variant-unresolved');
});
test('blade formation reproduces officer combination clearing and keeps the killing root variant',()=>{
 const blade=(birth,y)=>{
  const p=selectClassicalStrategyEvidence(analyzeClassicalStrategyJudgment({...opts,targets:[{y,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],birth}),{frameIndex:0,activeLayers:[],candidateId:'peer:yang-blade'});
  return [p,p.strategyCandidates[0].bladeFormation];
 };
 // 丙戌 丁酉 庚申 壬午: 壬 combines 丁 officer, leaving 丙 killing pure.
 const [, mixed]=blade({y:2006,m:9,d:28,hh:12,mm:30},2030);
 assert.deepEqual(mixed.officerKillingMix.officerCombinations.map(x=>[x.officerActorId,x.partnerActorId]),[['visible:month','visible:hour']]);
 assert.equal(mixed.officerKillingMix.actualClearing,null);
 // 辛丑 甲午 丙申 壬辰: exposed 壬 killing with wealth support.
 const [packet,exposed]=blade({y:2021,m:6,d:17,hh:8,mm:30},2040);
 const killing=exposed.controllerUse.find(x=>x.controller.stem==='임');
 assert.equal(killing.controllerExposed,true);
 assert.ok(killing.controllerRootIds.length>0);
 assert.deepEqual(killing.wealthActorIds,['visible:year']);
 const claims=new Map(packet.bladeFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('blade-killing-root-example-wording').readings.map(x=>x.text.slice(0,4)),['透煞根深','透煞根深','透煞根淺']);
});
test('blade transit clauses separate the mixed officer-killing context and keep edition variants',()=>{
 const reviews=(y,m,activeLayers)=>selectClassicalStrategyEvidence(analyzeClassicalStrategyJudgment({...opts,transitLayers:['seun','wolun'],targets:[{y,m,d:10,hh:12,mm:0,timeBasis:'UTC+09:00'}],birth:{y:2006,m:9,d:28,hh:12,mm:30}}),{frameIndex:0,activeLayers,candidateId:'peer:yang-blade'}).strategyCandidates[0].bladeFormation.transitClauseReviews;
 const output=reviews(2012,2,['seun']).find(x=>x.id==='mix-with-output');
 assert.equal(output.reading,'support');
 assert.deepEqual(output.natalEvidence[0].actorIds.sort(),['visible:month','visible:year']);
 const wealth=reviews(2012,5,['wolun']).find(x=>x.id==='mix-with-wealth-or-officer');
 assert.equal(wealth.reading,'caution');
 assert.deepEqual(wealth.arrivalGroups[0].map(a=>a.role),['wealth']);
 const claims=new Map(analyzeClassicalStrategyJudgment({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0}}).bladeFormationSourceAudit.claims.map(x=>[x.id,x]));
 assert.deepEqual(claims.get('blade-transit-mix-day-wording').readings.map(x=>x.text),['身旺亦利','身旺亦刑','身旺亦利']);
 assert.equal(claims.get('blade-transit-heavy-killing-resource-wording').editionStatus,'variant-unresolved');
});
