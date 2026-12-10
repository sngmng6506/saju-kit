import {createObjectiveInformationAudit} from './v62-objective-information-audit.mjs';
import {createLayerComparisonAudit} from './v62-layer-comparison-audit.mjs';
import {createRepresentativeCaseAudit} from './v62-representative-case-audit.mjs';
import {buildFormationExplanationBrief} from '../../src/features/pattern/formation-explanation-brief.js';
import {reviewFormationPriorities} from '../../src/features/pattern/formation-priorities.js';
import {indexCrossMethodIdentities,encodeCrossMethodEvidence,decodeCrossMethodEvidence} from '../../src/features/pattern/formation-cross-method-evidence.js';
import {reviewFormationDecisionFrontier} from '../../src/features/pattern/formation-decision-frontier.js';
import {reviewFormationInvariants} from '../../src/features/pattern/formation-invariants.js';
import {buildJointObjectives,compareJointObjectives} from '../../src/features/pattern/formation-joint-compatibility.js';
import {createSelectiveAvailabilityAudit} from './v58-selective-availability.mjs';
import {createPressureChainAudit} from './v58-pressure-chain.mjs';
import {createRootDependencyAudit} from './v58-root-dependency.mjs';
import {createFormationAmbiguityAudit} from './v58-formation-ambiguity.mjs';
import {createConditionalFormationAudit} from './v57-conditional-formation.mjs';
import {createHiddenSourceCommandAudit} from './v57-hidden-source-command.mjs';
import {createHiddenEndpointAudit} from './v57-hidden-endpoint-conditions.mjs';
import {createClassicalConditionAudit} from './v57-classical-condition-observations.mjs';
import {createAbstentionAudit} from './v57-abstention-audit.mjs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeSelectiveRoleJudgment,selectSelectiveRoleEvidence,SELECTIVE_ROLE_JUDGMENT_VERSION,projectHiddenEndpointEvidence,projectFormationDecisionEvidence,compactFormationDecisionEvidence,selectFormationExplanationEvidence,FORMATION_EXPLANATION_VERSION,projectFormationSupplyReview,FORMATION_SUPPLY_REVIEW_VERSION,projectFormationBalanceReview,FORMATION_BALANCE_REVIEW_VERSION,projectFormationClimateReview,FORMATION_CLIMATE_REVIEW_VERSION,projectFormationBodyUseReview,FORMATION_BODY_USE_REVIEW_VERSION,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION,BODY_USE_CONVENTION,projectFormationMangpaiReview,FORMATION_MANGPAI_REVIEW_VERSION,analyzeMangpaiWork,MANGPAI_WORK_VERSION,MANGPAI_CONVENTION} from 'saju-kit/service';
const ambiguityAudit=createFormationAmbiguityAudit(),rootDependencyAudit=createRootDependencyAudit(),pressureChainAudit=createPressureChainAudit(),selectiveAvailabilityAudit=createSelectiveAvailabilityAudit();
const abstention=createAbstentionAudit(),conditionAudit=createClassicalConditionAudit(),hiddenEndpointAudit=createHiddenEndpointAudit(),hiddenSourceCommandAudit=createHiddenSourceCommandAudit(),formationAudit=createConditionalFormationAudit();
const supplyIntegration={rows:0,complete:0,restrictedOrIncomplete:0,agreement:{},states:{},nativeUnchanged:0};
const balanceIntegration={rows:0,complete:0,branches:0,mixedActors:0,positiveRequired:0,damageAbsenceRequired:0,bothCompatible:0,neitherFormationPossible:0,byDirection:{}};
const climateIntegration={rows:0,complete:0,branches:0,groups:0,bySourceKind:{},initialScreenReady:0,screenAndFormationPossible:0,allThree:0,allThreeWithoutDamage:0,formationWithoutScreen:0,initialReadyButNoCompatibleFormation:0};
const bodyUseIntegration={rows:0,complete:0,contexts:0,scenarios:0,partitions:0,linkedRoutes:0,exactRescues:0,positiveRequired:0,bodyPressureAbsenceRequired:0,bothCompatible:0,byContext:{}};
const mangpaiIntegration={rows:0,complete:0,workRows:0,allEdges:0,partialEdges:0,formationCompatible:0,roleConflicts:0,roleConflictWithCompatibleEdges:0,omittedContactOnly:0,omittedNoExactEdge:0,byTemplate:{}};
let decisionCurrentRows=0,decisionCritical=0,decisionAlternative=0,decisionBytes=0,compactDecisionBytes=0,compactSmallerRows=0,explanationRows=0,topicBytes={pattern:0,useful:0,temporal:0};
let viewNovel=0,viewCurrentNovel=0,viewEndpoint=0,viewBytes=0,viewCurrentBytes=0,sourceNovel=0,sourceCurrentNovel=0,sourceRows=0,combinedBytes=0,combinedCurrentBytes=0,sourceAllExact=0,sourceDisagreement=0;
const c={charts:0,scenarios:0,originalWitnesses:0,originalGrounded:0,projectionAlternatives:0,contexts:0,chartsWithContexts:0,byMotif:{},uniqueContexts:0,linkedContexts:0,candidateLinks:0,nativeMembership:0,routeRefs:0,operationEdgeRefs:0,sharedRootRefs:0,purposeRefs:0,sharedSupplyContexts:0,nonmonotoneConditions:0,matchedChanges:0,newContexts:0,fullBytes:0,currentPacketBytes:0,analysisTimes:[],packetTimes:[]};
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
const representativeCaseAudit=createRepresentativeCaseAudit(),layerAudit=createLayerComparisonAudit(),objectiveInformationAudit=createObjectiveInformationAudit();
const briefIntegration={rows:0,complete:0,routes:0,detailed:0,omitted:0,unavailable:0,requiredReferences:0,briefBytes:0,aggregateBytes:0,smaller:0};
const priorityIntegration={rows:0,complete:0,routes:0,groups:{},reasons:{},oppositeObjectiveLiteral:0,contactRoutes:0,conflictSets:0};
const sharedEvidenceIntegration={rows:0,complete:0,lossless:0,compressed:0,rawBytes:0,encodedBytes:0,sharedIds:0,sharedRouteIds:0,sharedPhysicalRootIds:0,exactDirectedLinks:0,aliasedIds:0};
const frontierIntegration={rows:0,complete:0,baseline:{states:{},oneSided:0,queries:0,statesEvaluated:0,visits:0},selected:{states:{},oneSided:0,queries:0,statesEvaluated:0,visits:0}};
const invariantIntegration={rows:0,complete:0,routeRows:0,baselineForced:0,baselineNoFormation:0,selectedRows:0,selectedNonempty:0,selectedEmpty:0,selectedBudget:0,additionalForced:0,unresolvedBudgetRoutes:0,fullyExact:0,visits:0};
const jointIntegration={rows:0,selected:0,withAllFour:0,states:{},objectiveCounts:{},jointOnlyConflicts:0,minimalConflicts:0,exactAllSubsets:0,budgetLimited:0};
for(let i=0;i<240;i++){
 const missing=i%8===0;let birth={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 for(let shift=0;;shift++){try{getSaju(birth);break;}catch(e){if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;birth={...birth,d:birth.d+1};}}
 const start=performance.now(),r=analyzeSelectiveRoleJudgment({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets:[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}],transitLayers:['daeun','seun','wolun','ilun'],policy:SELECTIVE_ROLE_JUDGMENT_VERSION});c.analysisTimes.push(performance.now()-start);c.fullBytes+=Buffer.byteLength(JSON.stringify(r));
 abstention.observeChart(r);conditionAudit.observeChart(r);hiddenEndpointAudit.observeChart(r);hiddenSourceCommandAudit.observeChart(r);
 const work=analyzeMangpaiWork({birth,birthBasis:'verified-chart',policy:MANGPAI_WORK_VERSION,convention:MANGPAI_CONVENTION,partition:i%2?'day-hour':'day-only'});
 const formationRows=[],bodyReview=analyzeBodyUseReview({birth,birthBasis:'verified-chart',policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION});
 const f=r.frames[0],tr=r.transit.frames[0];if(tr.dependencies.length)c.chartsWithContexts++;c.uniqueContexts+=tr.dependencies.length;
 for(const d of tr.dependencies)for(const x of [...Object.values(d.restricted),...Object.values(d.preserved),d.distinctPreservedRoot])if(x.nonmonotone)c.nonmonotoneConditions++;
 for(const x of tr.layerComparisons){c.newContexts+=x.newContextIds.length;c.matchedChanges+=x.matched.filter(m=>!['unchanged-covered-context','scope-incomplete'].includes(m.preserved.state)).length;}
 for(const [j,s] of f.scenarios.entries()){
 const t=performance.now(),p=selectSelectiveRoleEvidence(r,{frameIndex:0,activeLayers:s.activeLayers});c.packetTimes.push(performance.now()-t);
 if(j===f.scenarios.length-1)c.currentPacketBytes+=Buffer.byteLength(JSON.stringify(p));
 const view=projectHiddenEndpointEvidence(p.legacy.legacy);const novel=view.candidates.reduce((n,c)=>n+c.contexts.length,0);viewNovel+=novel;viewEndpoint+=view.candidates.reduce((n,c)=>n+c.hiddenEndpointWitnesses,0);viewBytes+=Buffer.byteLength(JSON.stringify(view));if(j===f.scenarios.length-1){viewCurrentNovel+=novel;viewCurrentBytes+=Buffer.byteLength(JSON.stringify(view));}
 const combined=projectHiddenEndpointEvidence(p.legacy.legacy,{includeSourceCommand:true});
 formationRows.push({packet:p.legacy.legacy,hidden:combined,current:j===f.scenarios.length-1});
 if(j===f.scenarios.length-1)layerAudit.observe(i,formationRows.map(x=>x.packet));
 if(j===f.scenarios.length-1)for(const c of p.legacy.legacy.candidateReviews){
 const q=projectFormationDecisionEvidence(p.legacy.legacy,{candidateId:c.candidateId});
 if(!q.formula||!q.certificate.scopeComplete)representativeCaseAudit.observe({chartIndex:i,packet:p.legacy.legacy,review:c,decision:q,pillars:getSaju(birth).pillars});
 assert.deepEqual(q.assumptions,[]);assert.equal(q.actualFormation,null);decisionCurrentRows++;decisionCritical+=q.critical.length;decisionAlternative+=q.alternative.length;const v=compactFormationDecisionEvidence(q);for(const k of ['state','formula','evaluation','certificate','critical','alternative','interaction','assumptions','actualFormation'])assert.deepEqual(v[k],q[k]);const full=Buffer.byteLength(JSON.stringify(q)),small=Buffer.byteLength(JSON.stringify(v));decisionBytes+=full;compactDecisionBytes+=small;compactSmallerRows+=Number(small<full);
 // Audit a rotating representative topic per chart rather than tripling the full audit runtime.
 const topic=['pattern','useful','temporal'][i%3],ex=selectFormationExplanationEvidence(p.legacy.legacy,{policy:FORMATION_EXPLANATION_VERSION,candidateId:c.candidateId,topics:[topic]});assert.deepEqual(ex.decision,v);assert.equal(ex.actualOutcome,null);topicBytes[topic]+=Buffer.byteLength(JSON.stringify(ex));explanationRows++;
 const supply=projectFormationSupplyReview(p.legacy.legacy,{policy:FORMATION_SUPPLY_REVIEW_VERSION,candidateId:c.candidateId});supplyIntegration.rows++;assert.equal(supply.state,q.state);assert.equal(supply.actualFormation,null);supplyIntegration.nativeUnchanged++;
 const balance=projectFormationBalanceReview(p.legacy.legacy,{policy:FORMATION_BALANCE_REVIEW_VERSION,candidateId:c.candidateId});balanceIntegration.rows++;assert.equal(balance.state,q.state);assert.equal(balance.actualUsefulElement,null);
 const climate=projectFormationClimateReview(p.legacy.legacy,{policy:FORMATION_CLIMATE_REVIEW_VERSION,candidateId:c.candidateId});climateIntegration.rows++;assert.equal(climate.state,q.state);assert.equal(climate.actualAdequacy,null);
 const bu=projectFormationBodyUseReview(p.legacy.legacy,bodyReview,{policy:FORMATION_BODY_USE_REVIEW_VERSION,candidateId:c.candidateId});bodyUseIntegration.rows++;assert.equal(bu.state,q.state);assert.equal(bu.actualUse,null);
 const mp=projectFormationMangpaiReview(p.legacy.legacy,work,{policy:FORMATION_MANGPAI_REVIEW_VERSION,candidateId:c.candidateId});mangpaiIntegration.rows++;assert.equal(mp.state,q.state);assert.equal(mp.actualWork,null);
 jointIntegration.rows++;const selection=representativeJointSelection(balance,climate,bu,mp);
 {
 const packet=p.legacy.legacy,views={decision:compactFormationDecisionEvidence(q),supply,balance,climate,bodyUse:bu,mangpai:mp},complete=q.formula&&q.certificate.scopeComplete,index=complete?indexCrossMethodIdentities(packet,c.candidateId,views):{identities:[],directedLinks:[]};
 const w=encodeCrossMethodEvidence(views,index),restored=decodeCrossMethodEvidence(JSON.parse(JSON.stringify(w))),m=w.metrics,b=sharedEvidenceIntegration;
 assert.deepEqual(restored,{...views,directedLinks:index.directedLinks});assert.ok(m.encodedBytes<=m.rawBytes);b.rows++;b.complete+=Number(Boolean(complete));b.lossless++;b.compressed+=Number(w.encoding==='id-dictionary');
 for(const k of ['rawBytes','encodedBytes','sharedIds','sharedRouteIds','sharedPhysicalRootIds','exactDirectedLinks','aliasedIds'])b[k]+=m[k];
 }
 invariantIntegration.rows++;frontierIntegration.rows++;priorityIntegration.rows++;briefIntegration.rows++;
 if(q.formula&&q.certificate.scopeComplete){
 const b=Object.keys(selection).length?buildJointObjectives({balance,climate,bodyUse:bu,mangpai:mp},selection):null;
 const ir=reviewFormationInvariants(q.formula,new Map(),b?[{id:'scenario-1',objectives:b.objectives,roleConflicts:b.roleConflicts}]:[]);
 frontierIntegration.complete++;const frontiers={};
 for(const [kind,os] of [['baseline',[]],['selected',b?.objectives??[]]]){
 const fr=reviewFormationDecisionFrontier(q.formula,os,new Map()),f=frontierIntegration[kind];frontiers[kind]=fr;f.states[fr.resolution]=(f.states[fr.resolution]??0)+1;f.oneSided+=Number(fr.queries.some(x=>x.onePolarityDecisive));f.queries+=fr.queries.length;f.statesEvaluated+=fr.states;f.visits+=fr.visits;assert.equal(fr.baseline.total,ir.baseline.total);
 if(kind==='baseline'&&fr.root)assert.equal(fr.root.counts.jointSatisfied,ir.baseline.satisfied);
 if(kind==='selected'&&fr.root&&ir.scenarios[0]?.formationCount!==null&&ir.scenarios[0])assert.equal(fr.root.counts.jointSatisfied,ir.scenarios[0].formationCount);
 }

 const packet=p.legacy.legacy,candidate=packet.canonicalCandidates.find(x=>x.candidateId===c.candidateId),interaction=packet.interactionCandidates.find(x=>x.candidateId===c.candidateId),joint=b?compareJointObjectives(q.formula,b.objectives,new Map(),b.roleConflicts):null,pr=reviewFormationPriorities(q,candidate,interaction,ir,frontiers.baseline,b?frontiers.selected:null,joint);
 if(joint)objectiveInformationAudit.observe(joint,i,c.candidateId);
 const brief=buildFormationExplanationBrief(q,pr,{candidate,actors:packet.legacy.legacy.legacy.evidence.actors,natalActors:packet.legacy.legacy.legacy.evidence.natalActors,hidden:packet.legacy.hidden,anchorIds:c.anchorIds,supply:supply.review,joint,nativeFrontier:frontiers.baseline,selectedFrontier:b?frontiers.selected:null,selection:b?selection:null});
 representativeCaseAudit.observe({chartIndex:i,packet,review:c,decision:q,brief,priority:pr,supply,pillars:getSaju(birth).pillars});
 const bi=briefIntegration;bi.complete++;bi.routes+=brief.coverage.totalRoutes;bi.detailed+=brief.coverage.detailedRoutes;bi.omitted+=brief.coverage.omittedDetailRoutes;bi.unavailable+=brief.coverage.unavailableDetailRoutes;bi.requiredReferences+=brief.references.filter(x=>x.required).length;
 const briefBytes=Buffer.byteLength(JSON.stringify(brief)),aggregateBytes=Buffer.byteLength(JSON.stringify({decision:q,supply,balance,climate,bodyUse:bu,mangpai:mp,joint,invariants:ir,frontiers,priority:pr}));bi.briefBytes+=briefBytes;bi.aggregateBytes+=aggregateBytes;bi.smaller+=Number(briefBytes<aggregateBytes);
 assert.equal(brief.summary.state,q.state);assert.equal(brief.analysis.routes.length,q.formula.variables.length);assert.ok(brief.coverage.detailedRoutes<=8);
 const refs=new Map(brief.analysis.routes.map(r=>[r.ref,r.routeId]));assert.deepEqual(brief.analysis.native.supportRefs.map(x=>refs.get(x)),q.formula.supports);assert.deepEqual(brief.analysis.native.threats.map(t=>({threatId:refs.get(t.threatRef),rescueIds:t.rescueRefs.map(x=>refs.get(x))})),q.formula.threats);
 for(const x of brief.references)assert.notEqual(x.path.reduce((v,k)=>v[k],brief),undefined);
 priorityIntegration.complete++;priorityIntegration.routes+=pr.rows.length;priorityIntegration.conflictSets+=pr.minimalObjectiveConflicts.length;
 assert.deepEqual(pr.groups.flatMap(g=>g.routeIds).sort(),q.formula.variables.slice().sort());
 for(const rr of pr.rows){priorityIntegration.groups[rr.priority]=(priorityIntegration.groups[rr.priority]??0)+1;for(const reason of rr.reasons)priorityIntegration.reasons[reason]=(priorityIntegration.reasons[reason]??0)+1;priorityIntegration.oppositeObjectiveLiteral+=Number(rr.oppositeObjectiveLiteralObserved);priorityIntegration.contactRoutes+=Number(rr.restrictionContacts.length>0);assert.equal(rr.actualEffect,null);}
 invariantIntegration.complete++;invariantIntegration.routeRows+=ir.routes.length;invariantIntegration.baselineForced+=ir.routes.filter(r=>['required-effective','required-ineffective'].includes(r.baseline.state)).length;
 invariantIntegration.baselineNoFormation+=Number(ir.baseline.satisfied==='0');invariantIntegration.selectedRows+=ir.scenarios.length;invariantIntegration.selectedNonempty+=ir.scenarios.filter(s=>s.state==='nonempty').length;invariantIntegration.selectedEmpty+=ir.excludedEmptyScenarioIds.length;invariantIntegration.selectedBudget+=ir.incompleteScenarioIds.length;invariantIntegration.additionalForced+=ir.routes.filter(r=>r.selectionIntroducedInvariant).length;invariantIntegration.unresolvedBudgetRoutes+=ir.routes.filter(r=>r.commonState==='budget-exceeded').length;invariantIntegration.fullyExact+=Number(ir.complete);invariantIntegration.visits+=ir.visits;
 for(const r of ir.routes){assert.equal(BigInt(r.baseline.effectiveFormationCount)+BigInt(r.baseline.ineffectiveFormationCount),BigInt(ir.baseline.satisfied));if(r.selectionIntroducedInvariant)assert.equal(r.baseline.state,'both-possible');}
 }
 if(Object.keys(selection).length){const b=buildJointObjectives({balance,climate,bodyUse:bu,mangpai:mp},selection),j=compareJointObjectives(q.formula,b.objectives,new Map(),b.roleConflicts);jointIntegration.selected++;jointIntegration.withAllFour+=Number(b.objectives.length===4);jointIntegration.states[j.state]=(jointIntegration.states[j.state]??0)+1;jointIntegration.objectiveCounts[b.objectives.length]=(jointIntegration.objectiveCounts[b.objectives.length]??0)+1;jointIntegration.jointOnlyConflicts+=Number(j.state==='joint-only-obstruction');jointIntegration.minimalConflicts+=j.minimalConflicts.length;jointIntegration.exactAllSubsets+=Number(j.conflictSearchComplete);jointIntegration.budgetLimited+=Number(!j.conflictSearchComplete);assert.equal(j.baseline.total,supply.review.comparison.scenarios[0].counts.total);}

 if(mp.review){mangpaiIntegration.complete++;const m=mp.review;mangpaiIntegration.omittedContactOnly+=m.omitted.contactOnly;mangpaiIntegration.omittedNoExactEdge+=m.omitted.noExactEdge;for(const row of m.rows){const k=mangpaiIntegration.byTemplate[row.templateId]??={rows:0,allEdges:0,formationCompatible:0};mangpaiIntegration.workRows++;k.rows++;const all=row.coverageState==='all-edges-linked';mangpaiIntegration.allEdges+=Number(all);k.allEdges+=Number(all);mangpaiIntegration.partialEdges+=Number(!all);mangpaiIntegration.formationCompatible+=Number(row.coverage.formationAndCoveragePossible);k.formationCompatible+=Number(row.coverage.formationAndCoveragePossible);assert.equal(row.coverage.baseline.total,supply.review.comparison.scenarios[0].counts.total);}
 mangpaiIntegration.roleConflicts+=m.conflicts.length;mangpaiIntegration.roleConflictWithCompatibleEdges+=m.conflicts.filter(x=>x.edgeCoverageAndFormationPossible).length;}
 if(bu.review){bodyUseIntegration.complete++;for(const ctx of bu.review.contexts){bodyUseIntegration.contexts++;const k=bodyUseIntegration.byContext[ctx.contextId]??={scenarios:0,partitions:0,linkedRoutes:0,exactRescues:0};for(const sc of ctx.scenarios){bodyUseIntegration.scenarios++;k.scenarios++;bodyUseIntegration.linkedRoutes+=sc.refs.length;k.linkedRoutes+=sc.refs.length;bodyUseIntegration.exactRescues+=sc.rescueLinks.length;k.exactRescues+=sc.rescueLinks.length;if(sc.partition){bodyUseIntegration.partitions++;k.partitions++;bodyUseIntegration.positiveRequired+=Number(sc.partition.positiveRequiredForModeledFormation===true);bodyUseIntegration.bodyPressureAbsenceRequired+=Number(sc.partition.damageAbsenceRequiredForModeledFormation===true);bodyUseIntegration.bothCompatible+=Number(sc.partition.bothEffectiveCompatibleWithModeledFormation);assert.equal(sc.partition.counts.total,supply.review.comparison.scenarios[0].counts.total);}}}}
 if(climate.review){climateIntegration.complete++;for(const b of climate.review.branches){climateIntegration.branches++;for(const s of b.sources)for(const g of s.groups){const x=g.partition,k=climateIntegration.bySourceKind[s.kind]??={groups:0,initialScreenReady:0,allThree:0};climateIntegration.groups++;k.groups++;climateIntegration.initialScreenReady+=Number(x.initialScreenReady);k.initialScreenReady+=Number(x.initialScreenReady);climateIntegration.screenAndFormationPossible+=Number(x.screenAndFormationPossible);climateIntegration.allThree+=Number(x.allThreeScreenCompatible);k.allThree+=Number(x.allThreeScreenCompatible);climateIntegration.allThreeWithoutDamage+=Number(x.allThreeWithoutDesignatedDamage);climateIntegration.formationWithoutScreen+=Number(x.formationWithoutScreenPossible);climateIntegration.initialReadyButNoCompatibleFormation+=Number(x.initialScreenReady&&!x.screenAndFormationPossible);assert.equal(x.counts.total,supply.review.comparison.scenarios[0].counts.total);}}}
 if(balance.review){balanceIntegration.complete++;for(const b of balance.review.branches){const x=b.partition,d=balanceIntegration.byDirection[b.assumedDirection]??={branches:0,positiveRequired:0,damageAbsenceRequired:0,bothCompatible:0};balanceIntegration.branches++;d.branches++;balanceIntegration.mixedActors+=b.actors.filter(a=>a.roleState==='mixed').length;balanceIntegration.positiveRequired+=Number(x.positiveRequiredForModeledFormation===true);d.positiveRequired+=Number(x.positiveRequiredForModeledFormation===true);balanceIntegration.damageAbsenceRequired+=Number(x.damageAbsenceRequiredForModeledFormation===true);d.damageAbsenceRequired+=Number(x.damageAbsenceRequiredForModeledFormation===true);balanceIntegration.bothCompatible+=Number(x.bothEffectiveCompatibleWithModeledFormation);d.bothCompatible+=Number(x.bothEffectiveCompatibleWithModeledFormation);balanceIntegration.neitherFormationPossible+=Number(x.cells[0].formationPossible);assert.equal(x.counts.total,supply.review.comparison.scenarios[0].counts.total);}}
 if(!supply.review)supplyIntegration.restrictedOrIncomplete++;else{ supplyIntegration.complete++;const x=supply.review.comparison;supplyIntegration.agreement[x.agreement]=(supplyIntegration.agreement[x.agreement]??0)+1;for(const s of x.scenarios){const b=supplyIntegration.states[s.id]??={};b[s.state]=(b[s.state]??0)+1;}assert.equal(x.scenarios[0].modeled,q.evaluation.modeled); }
 }
 const n=combined.candidates.reduce((a,c)=>a+c.sourceCommand.contexts.length,0);
 sourceNovel+=n;sourceRows+=combined.candidates.reduce((a,c)=>a+c.sourceCommand.hiddenSourceWitnesses,0);
 combinedBytes+=Buffer.byteLength(JSON.stringify(combined));
 if(j===f.scenarios.length-1){sourceCurrentNovel+=n;combinedCurrentBytes+=Buffer.byteLength(JSON.stringify(combined));}
 for(const c of combined.candidates)for(const x of c.sourceCommand.contexts){if(x.sourceAgreement.allListedSourcesExact)sourceAllExact++;if(x.sourceAgreement.opposedSourceIds.length)sourceDisagreement++;}
 assert.deepEqual(combined.candidates.map(({sourceCommand,...c})=>c),view.candidates);
 assert.deepEqual(p.links,s.links);assert.equal(p.contexts.length,p.residualReviews.length);c.scenarios++;
 for(const x of p.legacy.legacy.legacy.legacy.candidates)for(const w of x.witnesses){c.originalWitnesses++;if(['direct-root-route','route-with-indirect-supply'].includes(w.state))c.originalGrounded++;}
 for(const x of p.legacy.legacy.legacy.projectedCandidates)for(const w of x.witnesses)c.projectionAlternatives+=w.alternatives.length;
 for(const x of p.contexts){c.contexts++;c.byMotif[x.motif]=(c.byMotif[x.motif]??0)+1;}
 for(const x of p.residualReviews)if(x.sharedContextRootIds.length||x.sharedScreenedSupplyRootIds.length)c.sharedSupplyContexts++;
 for(const x of p.links){if(x.candidates.length)c.linkedContexts++;for(const l of x.candidates){c.candidateLinks++;if(l.nativeMembership)c.nativeMembership++;c.routeRefs+=l.routes.length;c.purposeRefs+=l.purposeRefs.length;for(const rr of l.routes){c.operationEdgeRefs+=rr.operationEdgeIds.length;c.sharedRootRefs+=rr.sharedExposedRootIds.length;}assert.equal(l.actualFormation,null);}}
 assert.equal(p.actualOutcome,null);
 }
 formationAudit.observeChart(formationRows);ambiguityAudit.observeChart(formationRows);rootDependencyAudit.observeChart(formationRows);pressureChainAudit.observeChart(formationRows);selectiveAvailabilityAudit.observeChart(formationRows);
 c.charts++;
}
assert.equal(c.charts,240);assert.equal(c.scenarios,3528);assert.equal(c.originalWitnesses,23654);assert.equal(c.originalGrounded,8508);assert.equal(c.projectionAlternatives,10181);assert.ok(c.contexts>0);
const stats=xs=>{const a=xs.sort((a,b)=>a-b);return {medianMs:a[Math.floor(a.length/2)],p95Ms:a[Math.floor((a.length-1)*.95)]};};
const {analysisTimes,packetTimes,...rest}=c;
console.log('V56_INTEGRATED_AUDIT '+JSON.stringify({...rest,analysis:stats(analysisTimes),selection:stats(packetTimes),scope:'same-synthetic-panel-not-expert-gold'}));

const diagnosis=abstention.summary();
assert.equal(diagnosis.charts,240);assert.equal(diagnosis.all.scenarios,3528);assert.equal(diagnosis.all.witnesses,23654);assert.equal(diagnosis.all.hiddenWitnesses,13260);assert.equal(diagnosis.all.visibleOnlyWitnesses,10394);assert.equal(diagnosis.all.groundedOriginal,8508);assert.equal(diagnosis.all.groundedAlternativeOnly,1396);assert.equal(diagnosis.current.scenarios,240);assert.equal(Object.values(diagnosis.all.nextReview).reduce((a,b)=>a+b,0),diagnosis.all.witnesses);assert.equal(Object.values(diagnosis.all.candidatePrimary).reduce((a,b)=>a+b,0),diagnosis.all.candidateRows);
console.log('V57_ABSTENTION_AUDIT '+JSON.stringify(diagnosis));

const conditionSummary=conditionAudit.summary();
assert.equal(conditionSummary.charts,240);
for(const b of [conditionSummary.original,conditionSummary.projected,conditionSummary.currentOriginal,conditionSummary.currentProjected]){
 assert.equal(Object.values(b.byCondition).reduce((a,x)=>a+x.rows,0),b.rows);
 for(const x of Object.values(b.byCondition))assert.equal(Object.values(x.states).reduce((a,n)=>a+n,0),x.rows);
}
assert.ok(conditionSummary.original.rows>0&&conditionSummary.projected.rows>0);
console.log('V57_CLASSICAL_CONDITION_OBSERVATIONS '+JSON.stringify(conditionSummary));

const hiddenEndpointSummary=hiddenEndpointAudit.summary();
assert.equal(hiddenEndpointSummary.charts,240);assert.equal(hiddenEndpointSummary.all.originalWitnesses,23654);assert.equal(hiddenEndpointSummary.all.hiddenEndpointWitnesses,11418);
for(const b of [hiddenEndpointSummary.all,hiddenEndpointSummary.current]){assert.equal(Object.values(b.states).reduce((a,n)=>a+n,0),b.hiddenEndpointWitnesses);assert.ok(b.novelContexts<=b.states['rooted-visible-to-month-hidden-target']||b.novelContexts===0);}
console.log('V57_HIDDEN_ENDPOINT_CONDITIONS '+JSON.stringify(hiddenEndpointSummary));

assert.equal(viewNovel,hiddenEndpointSummary.all.novelContexts);assert.equal(viewCurrentNovel,hiddenEndpointSummary.current.novelContexts);assert.equal(viewEndpoint,hiddenEndpointSummary.all.hiddenEndpointWitnesses);assert.equal(viewNovel,758);assert.equal(viewCurrentNovel,52);console.log('V57_HIDDEN_ENDPOINT_SERVICE '+JSON.stringify({viewNovel,viewCurrentNovel,viewEndpoint,viewBytes,viewCurrentBytes}));

const hiddenSourceSummary=hiddenSourceCommandAudit.summary();
assert.equal(hiddenSourceSummary.charts,240);assert.equal(hiddenSourceSummary.all.rows,3922);assert.equal(hiddenSourceSummary.current.rows,373);for(const b of [hiddenSourceSummary.all,hiddenSourceSummary.current]){assert.equal(Object.values(b.states).reduce((a,n)=>a+n,0),b.rows);assert.ok(b.novel<=b.modeStableContexts&&b.modeStableContexts<=b.exactContexts&&b.exactContexts<=b.rows);}
console.log('V57_HIDDEN_SOURCE_COMMAND '+JSON.stringify(hiddenSourceSummary));

assert.equal(sourceNovel,305);assert.equal(sourceCurrentNovel,17);assert.equal(sourceRows,3922);assert.equal(sourceNovel,hiddenSourceSummary.all.novel);assert.equal(sourceCurrentNovel,hiddenSourceSummary.current.novel);console.log('V57_COMBINED_HIDDEN_VIEW '+JSON.stringify({sourceNovel,sourceCurrentNovel,sourceRows,combinedBytes,combinedCurrentBytes,sourceAllExact,sourceDisagreement,combinedNovel:sourceNovel+viewNovel}));

const formation=formationAudit.summary();assert.equal(formation.charts,240);assert.equal(formation.all.candidates,7728);assert.equal(formation.all.covered,6080);assert.equal(formation.all.groundedThreats,3122);assert.equal(formation.all.groundedThreatsWithoutGroundedRescue,2316);for(const b of [formation.all,formation.current]){assert.equal(Object.values(b.baseline).reduce((a,n)=>a+n,0),b.covered);assert.equal(Object.values(b.targetTransitions).reduce((a,n)=>a+n,0),b.covered);assert.equal(Object.values(b.commandTransitions).reduce((a,n)=>a+n,0),b.commandVariants);}
console.log('V57_CONDITIONAL_FORMATION '+JSON.stringify(formation));

for(const b of [formation.all,formation.current]){assert.equal(b.certificates.baseline.rows,b.covered);assert.equal(b.certificates.target.rows,b.covered);assert.equal(b.certificates.command.rows,b.commandVariants);for(const x of Object.values(b.certificates)){assert.ok(x.bothPossible<=x.satisfyPossible&&x.bothPossible<=x.blockPossible);assert.equal(Object.values(x.minSatisfy).reduce((a,n)=>a+n,0),x.satisfyPossible);assert.equal(Object.values(x.minBlock).reduce((a,n)=>a+n,0),x.blockPossible);}}
console.log('V57_MINIMAL_FORMATION '+JSON.stringify({all:formation.all.certificates,current:formation.current.certificates}));

assert.equal(formation.frontier.charts,240);for(const scope of ['all','current'])for(const kind of ['baseline','target','command']){const x=formation.frontier[scope][kind];assert.equal(x.rows,formation[scope].certificates[kind].rows);assert.equal(x.literals,x.positiveLiterals+x.negativeLiterals);assert.equal(x.literals,x.literalWithObservation+x.unobservedOnly);assert.equal(Object.values(x.byEvidence).reduce((a,n)=>a+n,0),x.literals);for(const p of Object.values(x.byCondition))assert.equal(p.rows,p.observedTrue+p.observedFalse+p.unresolved);}
console.log('V57_DECISION_FRONTIER '+JSON.stringify(formation.frontier));

assert.equal(decisionCurrentRows,518);console.log('V57_FORMATION_DECISION_SERVICE '+JSON.stringify({decisionCurrentRows,decisionCritical,decisionAlternative,decisionBytes,compactDecisionBytes,compactSmallerRows,compactReduction:1-compactDecisionBytes/decisionBytes}));

assert.equal(explanationRows,decisionCurrentRows);console.log('V57_FORMATION_EXPLANATION_AUDIT '+JSON.stringify({explanationRows,topicBytes}));

const ambiguity=ambiguityAudit.summary();assert.equal(ambiguity.charts,240);
for(const kind of ['explicit','groundedHypothesis']){
 const all=ambiguity.all[kind],cur=ambiguity.current[kind];assert.equal(all.rows,formation.all.candidates);assert.equal(cur.rows,formation.current.candidates);
 for(const b of [all,cur]){assert.equal(Object.values(b.categories).reduce((a,n)=>a+n,0),b.rows);assert.equal(Object.values(b.byFamily).reduce((a,f)=>a+f.rows,0),b.rows);}
 assert.equal(cur.oneQueryDecisiveRows+cur.noSingleDecisiveRows,Object.values(cur.unresolvedBefore).reduce((a,n)=>a+n,0));assert.ok(cur.twoPolarityDecisiveRows<=cur.oneQueryDecisiveRows);assert.ok(cur.pivotalRoutes<=cur.queriedRoutes);
}
console.log('V58_FORMATION_AMBIGUITY '+JSON.stringify(ambiguity));

const rootDependency=rootDependencyAudit.summary(),rd=rootDependency.current;assert.equal(rootDependency.charts,240);assert.equal(rd.candidateRows,formation.current.candidates);assert.equal(rd.graphUncovered+rd.incomplete+rd.coveredComplete,rd.candidateRows);assert.equal(rd.fragileRoutes+rd.robustToSingleCutRoutes,rd.groundedRoutes);assert.ok(rd.fragilePivotalRoutes<=rd.pivotalGroundedRoutes);assert.ok(rd.changedCandidateRootCuts<=rd.distinctCandidateRootCuts);assert.equal(Object.values(rd.transitions).reduce((a,n)=>a+n,0),rd.distinctCandidateRootCuts);console.log('V58_ROOT_DEPENDENCY '+JSON.stringify(rootDependency));

const pressureChain=pressureChainAudit.summary();assert.equal(pressureChain.charts,240);assert.equal(pressureChain.coveredComplete,rd.coveredComplete);
for(const b of Object.values(pressureChain.current)){assert.equal(b.candidates,rd.coveredComplete);assert.equal(b.routes,rd.groundedRoutes);assert.equal(b.pressureFree+b.chainOnly+b.unresolved,b.routes);assert.ok(b.reachablePressures<=b.pressureRows);assert.ok(b.chainDecidedFromUnresolved<=b.chainStateChanges);}
assert.ok(pressureChain.current.allVisible.chainOnly+pressureChain.current.allVisible.pressureFree<=pressureChain.current.rooted.chainOnly+pressureChain.current.rooted.pressureFree);
console.log('V58_PRESSURE_CHAIN '+JSON.stringify(pressureChain));

const selectiveAvailability=selectiveAvailabilityAudit.summary(),sa=selectiveAvailability.current;assert.equal(selectiveAvailability.charts,240);assert.equal(sa.candidates,rd.coveredComplete);assert.equal(sa.groundedRoutes,rd.groundedRoutes);assert.equal(Object.values(sa.pairOutcomes).reduce((a,n)=>a+n,0),sa.pairScenarios);assert.equal(Object.values(sa.actorCategories).reduce((a,n)=>a+n,0),sa.actorScenarios);assert.equal(sa.gateBlockedFromAmbiguous+sa.gateSatisfiedFromAmbiguous,sa.gateDecisiveFromAmbiguous);assert.ok(sa.retractionChanges<=sa.actorScenarios);console.log('V58_SELECTIVE_AVAILABILITY '+JSON.stringify(selectiveAvailability));

assert.equal(supplyIntegration.rows,518);assert.equal(supplyIntegration.nativeUnchanged,518);assert.equal(supplyIntegration.complete,rd.coveredComplete);assert.equal(supplyIntegration.complete+supplyIntegration.restrictedOrIncomplete,supplyIntegration.rows);for(const b of Object.values(supplyIntegration.states))assert.equal(Object.values(b).reduce((a,n)=>a+n,0),rd.coveredComplete);assert.deepEqual(supplyIntegration.states['all-grounded'],pressureChain.current.rooted.baselineStates);assert.deepEqual(supplyIntegration.states['rooted-chain'],pressureChain.current.rooted.chainStates);assert.deepEqual(supplyIntegration.states['all-visible-chain'],pressureChain.current.allVisible.chainStates);console.log('V58_SUPPLY_INTEGRATION '+JSON.stringify(supplyIntegration));

assert.equal(balanceIntegration.rows,518);assert.equal(balanceIntegration.complete,rd.coveredComplete);assert.equal(Object.values(balanceIntegration.byDirection).reduce((a,b)=>a+b.branches,0),balanceIntegration.branches);console.log('V59_BALANCE_COMPATIBILITY '+JSON.stringify(balanceIntegration));

assert.equal(climateIntegration.rows,518);assert.equal(climateIntegration.complete,rd.coveredComplete);assert.equal(Object.values(climateIntegration.bySourceKind).reduce((a,b)=>a+b.groups,0),climateIntegration.groups);assert.ok(climateIntegration.allThreeWithoutDamage<=climateIntegration.allThree&&climateIntegration.allThree<=climateIntegration.screenAndFormationPossible&&climateIntegration.screenAndFormationPossible<=climateIntegration.initialScreenReady);console.log('V59_CLIMATE_COMPATIBILITY '+JSON.stringify(climateIntegration));

assert.equal(bodyUseIntegration.rows,518);assert.equal(bodyUseIntegration.complete,rd.coveredComplete);assert.equal(Object.values(bodyUseIntegration.byContext).reduce((a,b)=>a+b.scenarios,0),bodyUseIntegration.scenarios);assert.ok(bodyUseIntegration.partitions<=bodyUseIntegration.scenarios);console.log('V59_BODY_USE_COMPATIBILITY '+JSON.stringify(bodyUseIntegration));

assert.equal(mangpaiIntegration.rows,518);assert.equal(mangpaiIntegration.complete,rd.coveredComplete);assert.equal(mangpaiIntegration.workRows,mangpaiIntegration.allEdges+mangpaiIntegration.partialEdges);assert.ok(mangpaiIntegration.formationCompatible<=mangpaiIntegration.allEdges);assert.ok(mangpaiIntegration.roleConflictWithCompatibleEdges<=mangpaiIntegration.roleConflicts);console.log('V59_MANGPAI_COMPATIBILITY '+JSON.stringify(mangpaiIntegration));

assert.equal(jointIntegration.rows,518);assert.ok(jointIntegration.selected<=rd.coveredComplete);assert.equal(Object.values(jointIntegration.states).reduce((a,b)=>a+b,0),jointIntegration.selected);assert.equal(jointIntegration.exactAllSubsets+jointIntegration.budgetLimited,jointIntegration.selected);console.log('V59_JOINT_COMPATIBILITY '+JSON.stringify(jointIntegration));

assert.equal(invariantIntegration.rows,518);assert.equal(invariantIntegration.complete,rd.coveredComplete);assert.equal(invariantIntegration.selectedRows,invariantIntegration.selectedNonempty+invariantIntegration.selectedEmpty+invariantIntegration.selectedBudget);assert.ok(invariantIntegration.baselineForced<=invariantIntegration.routeRows);console.log('V60_FORMATION_INVARIANTS '+JSON.stringify(invariantIntegration));

assert.equal(frontierIntegration.rows,518);assert.equal(frontierIntegration.complete,rd.coveredComplete);for(const k of ['baseline','selected'])assert.equal(Object.values(frontierIntegration[k].states).reduce((a,b)=>a+b,0),rd.coveredComplete);console.log('V60_FORMATION_FRONTIER '+JSON.stringify(frontierIntegration));

assert.equal(sharedEvidenceIntegration.rows,518);assert.equal(sharedEvidenceIntegration.lossless,518);assert.equal(sharedEvidenceIntegration.complete,rd.coveredComplete);assert.ok(sharedEvidenceIntegration.encodedBytes<=sharedEvidenceIntegration.rawBytes);console.log('V60_CROSS_METHOD_EVIDENCE '+JSON.stringify(sharedEvidenceIntegration));

assert.equal(priorityIntegration.rows,518);assert.equal(priorityIntegration.complete,rd.coveredComplete);assert.equal(priorityIntegration.routes,invariantIntegration.routeRows);assert.equal(Object.values(priorityIntegration.groups).reduce((a,b)=>a+b,0),priorityIntegration.routes);assert.equal(priorityIntegration.conflictSets,jointIntegration.minimalConflicts);console.log('V60_FORMATION_PRIORITIES '+JSON.stringify(priorityIntegration));

assert.equal(briefIntegration.rows,518);assert.equal(briefIntegration.complete,rd.coveredComplete);assert.equal(briefIntegration.routes,priorityIntegration.routes);assert.equal(briefIntegration.routes,briefIntegration.detailed+briefIntegration.omitted+briefIntegration.unavailable);console.log('V60_EXPLANATION_BRIEF '+JSON.stringify(briefIntegration));

const caseAudit=representativeCaseAudit.finish();assert.equal(caseAudit.summary.rows,briefIntegration.rows);assert.equal(caseAudit.summary.complete,briefIntegration.complete);assert.equal(caseAudit.summary.nativeRequired,invariantIntegration.baselineForced);assert.equal(Object.values(caseAudit.summary.routes).reduce((a,b)=>a+b,0),briefIntegration.routes);
console.log('V62_CASE_COVERAGE '+JSON.stringify({...caseAudit,examples:undefined}));
for(const e of caseAudit.examples)console.log('V62_CASE_EXAMPLE '+JSON.stringify(e));

assert.equal(caseAudit.summary.knownDayAbsent,0);assert.equal(caseAudit.summary.knownMonthActorsOmitted,0);assert.equal(caseAudit.summary.knownNatalActorsOmitted,0);assert.equal(caseAudit.summary.anchorActorsOmitted,0);assert.equal(caseAudit.summary.positiveObservationDetailOmitted,0);

console.log('V62_LAYER_COMPARISON '+JSON.stringify(layerAudit.finish()));

const objectiveInfo=objectiveInformationAudit.finish();assert.equal(objectiveInfo.rows,jointIntegration.selected);assert.equal(objectiveInfo.fullJointNonempty,jointIntegration.states['jointly-possible']??0);assert.equal(Object.values(objectiveInfo.conflictsBySize).reduce((a,b)=>a+b,0),jointIntegration.minimalConflicts);console.log('V62_OBJECTIVE_INFORMATION '+JSON.stringify(objectiveInfo));
