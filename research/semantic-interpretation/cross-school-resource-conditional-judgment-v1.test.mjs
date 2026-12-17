import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeResourceConditionalJudgment,RESOURCE_CONDITIONAL_JUDGMENT_VERSION} from 'saju-kit/service';
import {resourceInterpretationBranches} from '../../src/features/service/resource-conditional-judgment-v1.js';
test('opposite resource objectives preserve unresolved magnitude and actual role',()=>{
 for(const kind of ['wealth','output'])for(const direction of ['strong','weak',null])for(const complete of [true,false]){
 const branches=resourceInterpretationBranches(kind,direction,complete);
 assert.deepEqual(branches.map(b=>b.assumedDirection),['strong','weak']);
 for(const b of branches){assert.equal(b.dayPremise,!complete||direction===null?'unresolved':direction===b.assumedDirection?'matches-native-hypothesis':'opposed-to-native-hypothesis');assert.ok(b.conditions.every(c=>c.state==='unresolved'));assert.equal(b.actualRole,null);}
 }
});
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:RESOURCE_CONDITIONAL_JUDGMENT_VERSION};
test('36 charts: one wealth action with exact original threat and two conditional readings',()=>{
 let wealth=0,output=0,hidden=0,arrival=0,matched=0,combined=0,otherPartner=0,mergedOutputPaths=0,killingReviews=0,killingWithOutput=0,killingWithoutOutput=0,officerReviews=0,officerWithKilling=0,officerWithOutput=0,officerWithoutOutput=0,regulationPairs=0,combinedKilling=0,controlledBoth=0,wealthInterference=0,peerRescueLinks=0,peerKillingContacts=0,wealthOutputPairs=0,foodCombinationPairs=0,wealthOfficerTransit=0,wealthKillingTransit=0,mixedWealthTransit=0,officerOutputTransit=0,officerWithNatalOutput=0,officerWithoutNatalOutput=0;
 for(let i=0;i<36;i++){
 const r=analyzeResourceConditionalJudgment({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const claims=new Map(r.resourceWealthSourceAudit.claims.map(row=>[row.id,row]));
 assert.equal(r.resourceWealthSourceAudit.schoolAgreement,'not-audited');
 assert.equal(claims.get('R02-wealth-exposed').evidenceGrade,'A');
 assert.equal(claims.get('R02-wealth-root-depth').editionStatus,'variant-unresolved');
 assert.equal(claims.get('R02-weak-day-premise').evidenceGrade,'D');
 assert.equal(claims.get('R02-output-generates-light-wealth').evidenceGrade,'A');
 assert.equal(claims.get('R02-wealth-combination-preserves-food').evidenceGrade,'A');
 assert.equal(claims.get('R02-resource-restriction-preserves-food-commentary').evidenceGrade,'C');
 assert.equal(claims.get('resource-transit-wealth-officer').evidenceGrade,'A');
 assert.equal(claims.get('resource-transit-wealth-killing').evidenceGrade,'A');
 assert.equal(claims.get('resource-transit-wealth-use-commentary').evidenceGrade,'C');
 assert.deepEqual(claims.get('R02-wealth-root-depth').readings.map(x=>[x.text,x.subject]),[['不要根深','implicit'],['只要根深','implicit'],['財透根輕','wealth']]);
 assert.equal(claims.get('R02-deep-resource-root-commentary').evidenceGrade,'C');
 const outputAudit=r.resourceOutputSourceAudit;
 assert.equal(outputAudit.schoolAgreement,'not-audited');
 assert.deepEqual(outputAudit.claims.map(x=>x.objectiveId),resourceInterpretationBranches('output',null,false).map(b=>b.objective));
 assert.ok(outputAudit.claims.every(x=>x.evidenceGrade==='A'&&x.editionStatus==='concordant'));
 const combinationAudit=r.resourceOutputCombinationSourceAudit;
 assert.equal(combinationAudit.editionStatus,'variant-unresolved');
 assert.deepEqual(combinationAudit.readings.map(x=>[x.targetStem,x.targetRole]),[['병','wealth'],['계','day']]);
 const killingClaims=new Map(r.resourceKillingSourceAudit.claims.map(x=>[x.id,x]));
 assert.equal(r.resourceKillingSourceAudit.schoolAgreement,'not-audited');
 assert.equal(killingClaims.get('R03-weak-day-heavy-resource').evidenceGrade,'A');
 assert.equal(killingClaims.get('R03-weak-day-scope-commentary').evidenceGrade,'C');
 assert.equal(killingClaims.get('R03-killing-resource-preserved-by-peer').evidenceGrade,'A');
 assert.equal(killingClaims.get('R03-peer-controls-damaging-wealth-commentary').evidenceGrade,'C');
 const officerClaims=new Map(r.resourceOfficerSourceAudit.claims.map(x=>[x.id,x]));
 assert.equal(officerClaims.get('R03-officer-independent-use').evidenceGrade,'A');
 assert.equal(officerClaims.get('R03-officer-purity').editionStatus,'variant-unresolved');
 assert.deepEqual(officerClaims.get('R03-officer-purity').readings.map(x=>x.text),['官星清雜','官星清純']);
 assert.equal(officerClaims.get('R03-officer-use-commentary').evidenceGrade,'C');
 assert.equal(officerClaims.get('resource-transit-output-exposed-officer').evidenceGrade,'A');
 const officerOutputVariant=officerClaims.get('resource-transit-output-officer-with-natal-output');
 assert.equal(officerOutputVariant.editionStatus,'variant-unresolved');
 assert.deepEqual(officerOutputVariant.readings.map(x=>[x.text,x.contextStatus]),[['傷食亦美','passage-gap'],['傷食為害','context-attested']]);
 const can=r.base.synthesis.comparison.interaction.synthesis;
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const old=can.frames[0].scenarios[j];
 const capacity=can.base.hidden.transit.access.capacity;
 const activeProfiles=new Set(capacity.frames[0].scenarios[j].profiles.map(p=>p.actorId));
 const pattern=capacity.v2.review.pattern;
 const activeVisible=[...pattern.natalActors,...pattern.frames[0].arrivals].filter(a=>a.layer==='visible'&&activeProfiles.has(a.id));
 const activeOutput=activeVisible.filter(a=>['식신','상관'].includes(a.tenGod)).map(a=>a.id);
 const activeKilling=activeVisible.filter(a=>a.tenGod==='편관').map(a=>a.id);
 const actionFrame=capacity.v2.review.action.frames[0];
 const slots=new Map(actionFrame.actors.map(a=>[a.id,a.slot]));
 const activeCombinations=actionFrame.contacts.filter(c=>c.type==='stem.combine'&&c.requiredTransitLayers.every(layer=>s.activeLayers.includes(layer)));
 assert.deepEqual(s.candidates.map(c=>c.candidateId),old.candidates.filter(c=>c.family==='resource').map(c=>c.candidateId));
 for(const c of s.candidates){
 const before=old.candidates.find(x=>x.candidateId===c.candidateId);
 assert.deepEqual(c.actions.filter(a=>a.kind==='wealth').map(a=>a.originalRouteId),before.routes.filter(x=>x.ruleId==='resource-wealth').map(x=>x.id));
 assert.equal(new Set(c.actions.map(a=>a.id)).size,c.actions.length);
 const outputPaths=c.actions.filter(a=>a.kind==='output');
 const natal=can.frames[0].scenarios.find(x=>x.activeLayers.length===0).candidates.find(x=>x.candidateId===c.candidateId);
 const activeNatalOfficers=natal.routes.filter(route=>route.kind==='support'&&route.ruleId==='resource-officer'&&before.routes.some(x=>x.id===route.id));
 const expectedOutputTransit=outputPaths.flatMap(a=>{
 const output=activeVisible.find(x=>x.id===a.roles.output);
 const routes=activeNatalOfficers.filter(x=>x.roles.target===a.roles.resource);
 return output.scope==='transit'&&routes.length?[[a,output,routes]]:[];
 });
 assert.deepEqual(c.outputTransitReviews.map(x=>x.outputActionId),expectedOutputTransit.map(([a])=>a.id));
 for(const [i,review] of c.outputTransitReviews.entries()){
 const [action,output,routes]=expectedOutputTransit[i];
 const resource=action.roles.resource;
 assert.equal(review.outputActorId,output.id);
 assert.equal(review.resourceActorId,resource);
 assert.equal(review.transitLayer,output.transitLayer);
 assert.ok(s.activeLayers.includes(review.transitLayer));
 assert.deepEqual(review.resourceToOutput,{fromActorId:resource,toActorId:output.id,kind:'control',actualEffect:null});
 const nativeOutputPaths=outputPaths.filter(x=>x.roles.resource===resource&&activeVisible.find(a=>a.id===x.roles.output).scope==='natal');
 assert.deepEqual(review.natalOutputActionIds,nativeOutputPaths.map(x=>x.id));
 assert.equal(review.natalOutputObserved,nativeOutputPaths.length?true:r.completeHour?false:null);
 assert.deepEqual(review.officerContexts.map(x=>x.supportRouteId),routes.map(x=>x.id));
 for(const [index,context] of review.officerContexts.entries()){
 const route=routes[index];
 assert.equal(context.officerActorId,route.roles.helper);
 assert.equal(context.natalGroundingBasis,route.groundingBasis);
 assert.equal(context.exposedOfficerContext.claimId,'resource-transit-output-exposed-officer');
 assert.ok(context.exposedOfficerContext.conditions.every(x=>x.state==='unresolved'));
 assert.deepEqual(context.outputToOfficer,{fromActorId:output.id,toActorId:route.roles.helper,kind:'control',actualEffect:null});
 assert.equal(context.actualEffect,null);
 if(nativeOutputPaths.length){
 assert.deepEqual(context.officerWithNatalOutputContext.claimIds,['resource-transit-output-officer-with-natal-output','resource-transit-output-officer-protection-commentary']);
 assert.ok(context.officerWithNatalOutputContext.conditions.every(x=>x.state==='unresolved'));
 officerWithNatalOutput++;
 }else{
 assert.equal(context.officerWithNatalOutputContext,null);
 officerWithoutNatalOutput++;
 }
 }
 assert.equal(review.actualFavorability,null);
 officerOutputTransit++;
 }
 const expectedTransit=c.actions.filter(a=>a.kind==='wealth'&&activeVisible.some(x=>x.id===a.roles.wealth&&x.scope==='transit')).flatMap(a=>{
 const supported=natal.routes.filter(route=>route.kind==='support'&&['resource-officer','resource-killing'].includes(route.ruleId)&&
 route.roles.target===a.roles.resource&&before.routes.some(x=>x.id===route.id));
 return supported.length?[[a,supported]]:[];
 });
 assert.deepEqual(c.wealthTransitReviews.map(x=>x.wealthActionId),expectedTransit.map(([a])=>a.id));
 for(const [i,review] of c.wealthTransitReviews.entries()){
 const [action,supports]=expectedTransit[i];
 const wealth=activeVisible.find(x=>x.id===action.roles.wealth);
 assert.equal(review.wealthActorId,wealth.id);
 assert.equal(review.resourceActorId,action.roles.resource);
 assert.equal(review.transitLayer,wealth.transitLayer);
 assert.ok(s.activeLayers.includes(review.transitLayer));
 assert.deepEqual(review.wealthToResource,action.edges[0]);
 assert.deepEqual(review.contexts.map(x=>x.supportRouteId),supports.map(x=>x.id));
 const seen=new Set();
 for(const [index,context] of review.contexts.entries()){
 const route=supports[index],officer=route.ruleId==='resource-officer';
 assert.equal(activeVisible.find(x=>x.id===context.authorityActorId).scope,'natal');
 assert.equal(context.authorityActorId,route.roles.helper);
 assert.equal(context.natalGroundingBasis,route.groundingBasis);
 assert.equal(context.interpretation,officer?'conditional-officer-support':'conditional-killing-and-resource-pressure');
 assert.deepEqual(context.wealthToAuthority,{fromActorId:wealth.id,toActorId:route.roles.helper,kind:'generate',actualEffect:null});
 assert.deepEqual(context.claimIds,[officer?'resource-transit-wealth-officer':'resource-transit-wealth-killing','resource-transit-wealth-use-commentary']);
 assert.ok(context.conditions.length&&context.conditions.every(x=>x.state==='unresolved'));
 assert.equal(context.actualEffect,null);
 seen.add(route.ruleId);
 if(officer)wealthOfficerTransit++;else wealthKillingTransit++;
 }
 if(seen.size===2)mixedWealthTransit++;
 assert.equal(review.actualFavorability,null);
 }
 const wealthPaths=c.actions.filter(a=>a.kind==='wealth'&&activeVisible.some(x=>x.id===a.roles.wealth));
 const pairs=wealthPaths.flatMap(w=>outputPaths.filter(o=>o.roles.resource===w.roles.resource).map(o=>[w,o]));
 assert.deepEqual(c.wealthOutputReviews.map(x=>[x.wealthActionId,x.outputActionId]),pairs.map(([w,o])=>[w.id,o.id]));
 for(const [i,review] of c.wealthOutputReviews.entries()){
 const [w,o]=pairs[i];
 const {resource,wealth}=w.roles,output=o.roles.output;
 assert.deepEqual(review.roles,{resource,wealth,output});
 assert.equal(review.claimId,'R02-output-generates-light-wealth');
 assert.deepEqual(review.outputToWealth,{fromActorId:output,toActorId:wealth,kind:'generate',actualEffect:null});
 assert.deepEqual(review.resourceToOutput,{fromActorId:resource,toActorId:output,kind:'control',actualEffect:null});
 assert.deepEqual(review.conditions.map(x=>x.id),['resource-heavy','wealth-light','output-generation-effective']);
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 const expected=activeVisible.find(a=>a.id===output).tenGod==='식신'?activeVisible.filter(a=>['정인','편인'].includes(a.tenGod)).flatMap(a=>{
 const contactIds=activeCombinations.filter(x=>x.slots.includes(slots.get(a.id))&&x.slots.includes(slots.get(wealth))).map(x=>x.id);
 return contactIds.length?[{id:a.id,contactIds}]:[];
 }):[];
 assert.deepEqual(review.foodPreservation.map(x=>({id:x.resourceActorId,contactIds:x.contactIds})),expected);
 for(const x of review.foodPreservation){
 assert.equal(x.matchedWealthTarget,x.resourceActorId===resource);
 assert.deepEqual(x.resourceToFood,{fromActorId:x.resourceActorId,toActorId:output,kind:'control',actualEffect:null});
 assert.ok(x.claimIds.every(id=>claims.has(id)));
 assert.equal(x.actualFoodPreserved,null);
 foodCombinationPairs++;
 }
 assert.equal(review.actualEffect,null);
 wealthOutputPairs++;
 }
 const killingRoutes=before.routes.filter(x=>x.ruleId==='resource-killing'&&x.kind==='support');
 assert.deepEqual(c.killingSupplyReviews.map(x=>x.routeId),killingRoutes.map(x=>x.id));
 for(const [index,review] of c.killingSupplyReviews.entries()){
 const route=killingRoutes[index];
 const {killing,resource,day}=review.roles;
 assert.deepEqual(review.roles,{killing:route.roles.helper,resource:route.roles.target,day:'visible:day'});
 assert.equal(review.groundingBasis,route.groundingBasis);
 assert.deepEqual(review.participants.map(p=>p.actorId),[killing,resource,day]);
 assert.equal(review.participants[0].tenGod,'편관');
 const expectedEdges=[[killing,resource,'generate'],[resource,day,'generate'],[killing,day,'control']];
 assert.deepEqual([...review.supplyEdges,review.dayPressure].map(e=>[e.fromActorId,e.toActorId,e.kind]),expectedEdges);
 assert.ok([...review.supplyEdges,review.dayPressure].every(e=>e.actualEffect===null));
 assert.deepEqual(review.outputActionIds,outputPaths.filter(a=>a.roles.resource===resource).map(a=>a.id));
 assert.deepEqual(review.contexts.map(x=>[x.id,x.assumedDirection]),[
  ['killing-supplies-light-resource','strong'],['weak-day-heavy-resource-original-reading','weak'],
  ['both-heavy-killing-caution','strong'],['killing-with-regulated-output',null],
 ]);
 for(const x of review.contexts){
  const direction=x.assumedDirection;
  const expectedPremise=direction===null?'not-specified':!s.completeScope||r.natalDirection===null?'unresolved':direction===r.natalDirection?'matches-native-hypothesis':'opposed-to-native-hypothesis';
  assert.equal(x.dayPremise,expectedPremise);
  assert.ok(x.claimIds.length>0&&x.claimIds.every(id=>killingClaims.has(id)));
  assert.ok(x.conditions.length>0&&x.conditions.every(condition=>condition.state==='unresolved'));
 }
 assert.deepEqual(review.contexts[3].conditions.map(x=>x.id),['killing-regulated','resource-delivery-effective','output-release-effective','output-role-resolved']);
 const expectedInterference=review.participants[0].layer==='visible'?c.actions.filter(a=>a.kind==='wealth'&&a.roles.resource===resource):[];
 assert.deepEqual(review.wealthInterference.map(x=>x.wealthActionId),expectedInterference.map(a=>a.id));
 for(const [index,row] of review.wealthInterference.entries()){
 const action=expectedInterference[index];
 const wealthActorId=action.roles.wealth;
 const threat=before.threats.find(t=>t.threatRouteId===action.originalRouteId);
 assert.equal(row.threatRouteId,threat.threatRouteId);
 assert.deepEqual(row.wealthToKilling,{fromActorId:wealthActorId,toActorId:killing,kind:'generate',actualEffect:null});
 const peerRescues=threat.rescueRouteIds.map(id=>before.routes.find(r=>r.id===id)).filter(r=>r.ruleId==='resource-peer-rescue');
 assert.deepEqual(row.peerRescues.map(p=>p.routeId),peerRescues.map(r=>r.id));
 for(const [peerIndex,rescue] of row.peerRescues.entries()){
 const route=peerRescues[peerIndex],peerId=route.roles.helper;
 assert.equal(rescue.groundingBasis,route.groundingBasis);
 assert.equal(rescue.peer.actorId,peerId);
 assert.equal(rescue.peer.tenGod,'겁재');
 assert.deepEqual(rescue.peerToWealth,{fromActorId:peerId,toActorId:wealthActorId,kind:'control',actualEffect:null});
 const expectedContacts=activeCombinations.filter(x=>x.slots.includes(slots.get(peerId))&&x.slots.includes(slots.get(killing))).map(x=>x.id);
 assert.deepEqual(rescue.peerKillingCombinationContactIds,expectedContacts);
 assert.equal(rescue.actualRescue,null);
 peerRescueLinks++;
 if(expectedContacts.length)peerKillingContacts++;
 }
 assert.ok(row.claimIds.every(id=>killingClaims.has(id)));
 assert.equal(row.actualPreservation,null);
 wealthInterference++;
 }
 assert.equal(review.actualEffect,null);
 killingReviews++;
 if(review.outputActionIds.length)killingWithOutput++;else killingWithoutOutput++;
 }
 const officerRoutes=before.routes.filter(x=>x.kind==='support'&&x.ruleId==='resource-officer');
 assert.deepEqual(c.officerUseReviews.map(x=>x.routeId),officerRoutes.map(x=>x.id));
 for(const [index,review] of c.officerUseReviews.entries()){
 const route=officerRoutes[index];
 const {officer,resource}=review.roles;
 assert.deepEqual(review.roles,{officer:route.roles.helper,resource:route.roles.target});
 assert.equal(review.groundingBasis,route.groundingBasis);
 assert.deepEqual(review.participants.map(p=>[p.actorId,p.tenGod]),[[officer,'정관'],[resource,review.participants[1].tenGod]]);
 assert.ok(['정인','편인'].includes(review.participants[1].tenGod));
 assert.deepEqual(review.officerToResource,{fromActorId:officer,toActorId:resource,kind:'generate',actualEffect:null});
 assert.deepEqual(review.independentUse.visibleKillingActorIds,activeKilling);
 assert.equal(review.independentUse.dayPremise,resourceInterpretationBranches('output',r.natalDirection,s.completeScope)[0].dayPremise);
 assert.equal(review.independentUse.actualRole,null);
 assert.equal(review.independentUse.officerPurity,null);
 assert.ok(review.independentUse.claimIds.every(id=>officerClaims.has(id)));
 assert.deepEqual(review.outputProtection.map(p=>p.output.actorId),activeOutput);
 for(const p of review.outputProtection){
 assert.equal(p.claimId,'R03-officer-protection-from-output');
 assert.deepEqual(p.outputToOfficer,{fromActorId:p.output.actorId,toActorId:officer,kind:'control',actualEffect:null});
 assert.deepEqual(p.resourceToOutput,{fromActorId:resource,toActorId:p.output.actorId,kind:'control',actualEffect:null});
 assert.equal(p.actualProtection,null);
 }
 assert.deepEqual(review.killingRegulation.map(x=>x.killingActorId),activeKilling);
 for(const row of review.killingRegulation){
 const targetSlot=slots.get(row.killingActorId);
 const expected=activeVisible.filter(a=>a.id!==row.killingActorId&&a.id!=='visible:day').flatMap(a=>{
 const ids=activeCombinations.filter(c=>c.slots.includes(targetSlot)&&c.slots.includes(slots.get(a.id))).map(c=>c.id);
 return ids.length?[{partnerActorId:a.id,contactIds:ids}]:[];
 });
 assert.deepEqual(row.combinations,expected);
 assert.deepEqual(row.outputControls.map(x=>x.outputActorId),activeOutput);
 for(const control of row.outputControls){
 assert.deepEqual(control.outputToKilling,{fromActorId:control.outputActorId,toActorId:row.killingActorId,kind:'control',actualEffect:null});
 assert.deepEqual(control.outputToOfficer,{fromActorId:control.outputActorId,toActorId:officer,kind:'control',actualEffect:null});
 }
 assert.ok(row.claimIds.every(id=>officerClaims.has(id)));
 assert.equal(row.actualKillingRestriction,null);
 assert.equal(row.actualOfficerPreserved,null);
 regulationPairs++;
 if(row.combinations.length)combinedKilling++;
 if(row.outputControls.length)controlledBoth++;
 }
 assert.equal(review.actualEffect,null);
 officerReviews++;
 if(activeKilling.length)officerWithKilling++;
 if(activeOutput.length)officerWithOutput++;else officerWithoutOutput++;
 }
 const outputByScope={natal:new Set(),transit:new Set()};
 for(const a of outputPaths){
  const actor=a.participants.find(p=>p.actorId===a.roles.output);
  outputByScope[actor.scope].add(actor.actorId);
 }
 assert.deepEqual(c.outputPathActorIds,{natal:[...outputByScope.natal],transit:[...outputByScope.transit]});
 if(outputPaths.length>outputByScope.natal.size+outputByScope.transit.size)mergedOutputPaths++;
 if(s.activeLayers.length===0)assert.deepEqual(c.outputPathActorIds.transit,[]);
 for(const a of c.actions){
 assert.deepEqual(a.branches,resourceInterpretationBranches(a.kind,r.natalDirection,s.completeScope));
 if(a.kind==='wealth'){
 const route=before.routes.find(x=>x.id===a.originalRouteId);assert.equal(a.roles.wealth,route.roles.obstacle);assert.equal(a.roles.resource,route.roles.target);assert.equal(a.originalGrounded,route.grounded);assert.deepEqual(a.groundedRescueRouteIds,before.threats.find(t=>t.threatRouteId===route.id).groundedRescueRouteIds);
 const actor=a.participants.find(row=>row.actorId===a.roles.wealth);
 const {exposedWealth,wealthRootDepth,resourceRootContext}=a.sourceObservations;
 assert.deepEqual(exposedWealth,{claimId:'R02-wealth-exposed',actorId:actor.actorId,observed:actor.layer==='visible'});
 assert.equal(wealthRootDepth.actorId,actor.actorId);
 assert.equal(wealthRootDepth.state,'unresolved');
 assert.equal(wealthRootDepth.unclashedSubstantialRootObserved,actor.rootIds.length?true:actor.layer==='visible'&&s.completeScope?false:null);
 assert.deepEqual(wealthRootDepth.unclashedSubstantialRootIds,actor.rootIds);
 assert.equal(wealthRootDepth.editionStatus,claims.get(wealthRootDepth.claimId).editionStatus);
 const resourceActor=a.participants.find(row=>row.actorId===a.roles.resource);
 assert.deepEqual(resourceRootContext,{
  claimId:'R02-deep-resource-root-commentary',actorId:resourceActor.actorId,state:'unresolved',
  unclashedSubstantialRootObserved:resourceActor.rootIds.length?true:resourceActor.layer==='visible'&&s.completeScope?false:null,
  unclashedSubstantialRootIds:resourceActor.rootIds,
 });
 wealth++;
 }
 else{assert.deepEqual(a.edges.map(e=>[e.fromActorId,e.toActorId,e.kind]),[[a.roles.resource,'visible:day','generate'],['visible:day',a.roles.output,'generate']]);assert.ok(a.participants.some(p=>p.actorId===a.roles.output&&['식신','상관'].includes(p.tenGod)&&p.layer==='visible'));assert.equal(a.originalGrounded,null);
 const resource=a.participants.find(p=>p.actorId===a.roles.resource);
 const outputActor=a.participants.find(p=>p.actorId===a.roles.output);
 const contactIds=resource.combinationContactIds.filter(id=>outputActor.combinationContactIds.includes(id));
 if(contactIds.length){
  assert.deepEqual(a.outputCombinationSourceObservation,{claimId:combinationAudit.id,matchScope:'structural-analogy',contactIds,resourceActorId:resource.actorId,outputActorId:outputActor.actorId,actualRestriction:null});
  combined++;
 }else{
  assert.equal(a.outputCombinationSourceObservation,null);
  if(resource.combinationContactIds.length||outputActor.combinationContactIds.length)otherPartner++;
 }
 output++;
 }
 if(a.participants.some(p=>p.hiddenId))hidden++;
 if(a.participants.some(p=>p.scope==='transit'))arrival++;
 matched+=a.branches.filter(b=>b.dayPremise==='matches-native-hypothesis').length;
 assert.equal(a.actualEffect,null);
 }
 }
 }
 }
 assert.ok(wealth>0&&output>0&&hidden>0&&arrival>0&&combined>0&&otherPartner>0&&mergedOutputPaths>0&&killingReviews>0&&killingWithOutput>0&&killingWithoutOutput>0&&officerWithKilling>0&&officerWithOutput>0&&officerWithoutOutput>0&&combinedKilling>0&&controlledBoth>0&&wealthInterference>0&&peerRescueLinks>0&&wealthOutputPairs>0&&wealthOfficerTransit>0&&wealthKillingTransit>0&&officerOutputTransit>0);
 console.log('V55_RESOURCE_CONDITIONAL '+JSON.stringify({wealth,output,hidden,arrival,matched,combined,otherPartner,mergedOutputPaths,killingReviews,killingWithOutput,killingWithoutOutput,officerReviews,officerWithKilling,officerWithOutput,officerWithoutOutput,regulationPairs,combinedKilling,controlledBoth,wealthInterference,peerRescueLinks,peerKillingContacts,wealthOutputPairs,foodCombinationPairs,wealthOfficerTransit,wealthKillingTransit,mixedWealthTransit,officerOutputTransit,officerWithNatalOutput,officerWithoutNatalOutput}));
});
test('a peer that restrains wealth can separately contact the same killing stem',()=>{
 // A modern calendar input reproducing the four pillar stems and branches.
 const birth={y:1970,m:12,d:20,hh:22,mm:0};
 const result=analyzeResourceConditionalJudgment({...opts,birth});
 const natal=result.frames[0].scenarios.find(s=>s.activeLayers.length===0);
 const reviews=natal.candidates.flatMap(c=>c.killingSupplyReviews);
 const killing=reviews.find(x=>x.roles.killing==='visible:year'&&x.roles.resource==='hidden:month:계');
 assert.ok(killing);
 const wealth=killing.wealthInterference.find(x=>x.wealthToKilling.fromActorId==='visible:month');
 assert.ok(wealth);
 const rescue=wealth.peerRescues.find(x=>x.peer.actorId==='visible:hour');
 assert.ok(rescue);
 assert.equal(rescue.peerToWealth.toActorId,'visible:month');
 assert.deepEqual(rescue.peerKillingCombinationContactIds,['stem.combine:year-hour']);
 assert.equal(rescue.actualRescue,null);
 assert.equal(wealth.actualPreservation,null);
});
test('a wealth combination can concern a visible resource that differs from the native anchor',()=>{
 // A calendar input reproducing the example pillars, with no transit active.
 const birth={y:2039,m:10,d:16,hh:10,mm:0};
 const targets=[{y:2040,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
 const result=analyzeResourceConditionalJudgment({...opts,birth,targets,transitLayers:['seun']});
 const natal=result.frames[0].scenarios.find(s=>s.activeLayers.length===0);
 const review=natal.candidates.flatMap(c=>c.wealthOutputReviews).find(x=>x.roles.resource==='hidden:month:무'&&x.roles.wealth==='visible:month'&&x.roles.output==='visible:hour');
 assert.ok(review);
 assert.deepEqual(review.foodPreservation.map(x=>[x.resourceActorId,x.matchedWealthTarget,x.contactIds,x.actualFoodPreserved]),
  [['visible:year',false,['stem.combine:year-month'],null]]);
 assert.equal(review.actualEffect,null);
});
test('the same active wealth stem preserves both native officer and killing contexts',()=>{
 const birth={y:1962,m:7,d:11,hh:0,mm:0};
 const result=analyzeResourceConditionalJudgment({...opts,birth,transitLayers:['wolun']});
 const scenarios=result.frames[0].scenarios;
 const natal=scenarios.find(s=>s.activeLayers.length===0);
 assert.ok(natal.candidates.every(c=>c.wealthTransitReviews.length===0));
 const current=scenarios.find(s=>s.activeLayers.includes('wolun'));
 const candidate=current.candidates.find(c=>c.candidateId==='principal:기');
 const wealth=candidate.wealthTransitReviews.find(x=>x.wealthActorId==='transit:wolun:visible');
 assert.ok(wealth);
 assert.deepEqual(wealth.contexts.map(x=>[x.authorityActorId,x.interpretation]),[
  ['visible:month','conditional-officer-support'],['visible:hour','conditional-killing-and-resource-pressure'],
 ]);
 assert.equal(wealth.actualFavorability,null);
});
test('officer output transit distinguishes observed natal output, its absence, and missing hour',()=>{
 const rows=[
  {birth:{y:1979,m:1,d:16,hh:17,mm:30},year:2026,layer:'wolun',candidateId:'projected:신',state:true},
  {birth:{y:1944,m:2,d:13,hh:4,mm:30},year:2028,layer:'seun',candidateId:'principal:갑',state:false},
  {birth:{y:1951,m:4,d:14,hh:null,mm:null},year:2026,layer:'seun',candidateId:'storage:임',state:null},
 ];
 for(const {birth,year,layer,candidateId,state} of rows){
 const targets=[{...opts.targets[0],y:year}];
 const r=analyzeResourceConditionalJudgment({...opts,birth,targets,transitLayers:[layer]});
 const scenario=r.frames[0].scenarios.find(s=>s.activeLayers.includes(layer));
 const candidate=scenario.candidates.find(c=>c.candidateId===candidateId);
 const review=candidate.outputTransitReviews.find(x=>x.outputActorId==='transit:'+layer+':visible');
 assert.ok(review);
 assert.equal(review.natalOutputObserved,state);
 assert.equal(review.natalOutputActionIds.length>0,state===true);
 assert.ok(review.officerContexts.every(x=>(x.officerWithNatalOutputContext!==null)===(state===true)));
 assert.equal(review.actualFavorability,null);
 }
});
test('all resource transit readings use same-anchor natal and active arrival evidence',()=>{
 const births=[
  {y:1962,m:7,d:11,hh:0,mm:30}, {y:1960,m:7,d:12,hh:20,mm:30},
  {y:1973,m:12,d:25,hh:10,mm:30}, {y:1974,m:12,d:9,hh:11,mm:30},
  {y:1987,m:4,d:22,hh:1,mm:30}, {y:1941,m:12,d:12,hh:2,mm:30},
 ];
 const seen=new Set();
 for(const birth of births){
 const result=analyzeResourceConditionalJudgment({...opts,birth});
 const claims=new Map(result.resourceTransitSourceAudit.claims.map(x=>[x.id,x]));
 assert.equal(claims.get('resource-transit-using-output').evidenceGrade,'B');
 assert.equal(claims.get('resource-transit-officer-killing-mixed').evidenceGrade,'A');
 assert.deepEqual(claims.get('resource-transit-existing-wealth').readings.map(x=>x.text),['印多遇財','印多遇財','印綬遇財']);
 const raw=result.base.synthesis.comparison.interaction.synthesis.frames[0].scenarios;
 const frame=result.frames[0];
 const nativeIndex=frame.scenarios.findIndex(s=>s.activeLayers.length===0);
 const native=frame.scenarios[nativeIndex];
 assert.ok(native.candidates.every(c=>!c.transitClauseReviews.length));
 for(const s of frame.scenarios)for(const c of s.candidates)for(const review of c.transitClauseReviews){
 seen.add(review.id);
 assert.ok(review.claimIds.length&&review.claimIds.every(id=>claims.has(id)));
 assert.ok(review.conditions.every(x=>x.state==='unresolved'));
 assert.equal(review.actualFavorability,null);
 for(const e of review.natalEvidence){
 const routes=raw[nativeIndex].candidates.find(x=>x.candidateId===c.candidateId).routes;
 const actions=native.candidates.find(x=>x.candidateId===c.candidateId).actions;
 assert.ok(e.actionIds.length||e.routeIds.length);
 for(const id of e.actionIds){
 const action=actions.find(a=>a.id===id);
 assert.equal(action.kind,e.role);
 assert.equal(action.roles.resource,review.resourceActorId);
 }
 for(const id of e.routeIds){
 const route=routes.find(r=>r.id===id);
 assert.equal(route.ruleId,'resource-'+e.role);
 assert.equal(route.roles.target,review.resourceActorId);
 }
 }
 for(const group of review.arrivalGroups){
 assert.ok(group.length);
 for(const a of group){
 assert.ok(s.activeLayers.includes(a.transitLayer));
 if(a.role==='wealth')assert.ok(c.actions.some(x=>x.kind==='wealth'&&x.roles.wealth===a.actorId&&x.roles.resource===review.resourceActorId));
 }
 }
 }
 if(birth.y===1962){
 const mixedId='mixed-officer-and-killing-with-authority-and-wealth';
 const scenario=layers=>frame.scenarios.find(s=>s.activeLayers.length===layers.length&&layers.every(layer=>s.activeLayers.includes(layer)));
 for(const layer of ['seun','wolun'])assert.ok(scenario([layer]).candidates.every(c=>c.transitClauseReviews.every(x=>x.id!==mixedId)));
 const mixed=scenario(['seun','wolun']).candidates.flatMap(c=>c.transitClauseReviews).find(x=>x.id===mixedId);
 assert.deepEqual(mixed.arrivalGroups.map(xs=>xs.map(x=>x.role)),[['killing'],['wealth']]);
 const readings=scenario(['wolun']).candidates.flatMap(c=>c.transitClauseReviews);
 assert.equal(readings.find(x=>x.id==='output-use-with-wealth').reading,'support');
 assert.equal(readings.find(x=>x.id==='light-resource-output-use-with-wealth').reading,'caution');
 }
 }
 assert.deepEqual([...seen].sort(),[
  'heavy-resource-wealth-moderation','killing-and-output-with-officer-or-wealth','killing-and-output-with-resource-or-output',
  'killing-use-with-output','light-resource-output-use-with-wealth','mixed-officer-and-killing-with-authority-and-wealth',
  'mixed-officer-and-killing-with-output','output-use-with-killing','output-use-with-officer','output-use-with-output',
  'output-use-with-wealth','wealth-context-with-peer-officer-or-resource','wealth-context-with-wealth',
 ]);
});
test('restricted chart does not generate resource readings',()=>{
 const r=analyzeResourceConditionalJudgment({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
