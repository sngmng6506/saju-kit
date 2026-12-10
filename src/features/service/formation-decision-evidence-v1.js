import {buildConditionalFormation,evaluateConditionalFormation} from '../pattern/conditional-formation.js';
import {minimalFormationConditions,reviewCertificateInteractions} from '../pattern/minimal-formation-conditions.js';
import {indexDecisionEvidence,explainDecisionFrontier} from '../pattern/decision-frontier.js';
import {projectHiddenEndpointEvidence} from './hidden-endpoint-evidence-v1.js';
import {CONDITIONAL_JUDGMENT_V4_VERSION} from './conditional-judgment-v4.js';
import {SajuError} from '../../core/error.js';
export const FORMATION_DECISION_EVIDENCE_VERSION='formation-decision-evidence-v1-preview';
const bad=()=>new SajuError('formation-decision-evidence-input','선택된 V4 패킷, 격국 후보 및 명시적 효력 가정을 확인해 주세요.');
// No implicit effect assignment. The caller must explicitly choose
// every assumed literal; a command variant is contextual only.
export function projectFormationDecisionEvidence(packet,query){
 if(packet?.version!==CONDITIONAL_JUDGMENT_V4_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['candidateId','assumptions','commandVariantId'].includes(k))||typeof query.candidateId!=='string'||!query.candidateId.length)throw bad();
 const rows=query.assumptions??[];
 if(!Array.isArray(rows)||rows.some(x=>!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['routeId','effective'].includes(k))||typeof x.routeId!=='string'||typeof x.effective!=='boolean')||new Set(rows.map(x=>x.routeId)).size!==rows.length)throw bad();
 if(query.commandVariantId!==undefined&&(typeof query.commandVariantId!=='string'||!query.commandVariantId.length))throw bad();
 const base={version:FORMATION_DECISION_EVIDENCE_VERSION,status:packet.status,target:packet.target,activeLayers:packet.activeLayers,missingLayers:packet.missingLayers,completeHour:packet.completeHour,candidateId:query.candidateId,assumptions:rows,commandVariantId:query.commandVariantId??null,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations:['explicit-hypothetical-effect-assumptions-only','enumerated-rule-graph-not-classical-necessary-and-sufficient-conditions','command-variant-context-not-effect-assignment','logical-certificates-not-joint-physical-feasibility','route-evidence-references-input-packet','no-final-selection']};
 const empty=state=>structuredClone({...base,state,formula:null,evaluation:null,certificate:null,interaction:null,critical:[],alternative:[],routeEvidence:[]});
 if(!packet.legacy?.legacy?.legacy?.evidence){if(rows.length||query.commandVariantId!==undefined)throw bad();return empty('restricted');}
 const review=packet.candidateReviews.find(x=>x.candidateId===query.candidateId);
 if(!review)throw bad();
 if(!review.graphCovered){if(rows.length||query.commandVariantId!==undefined)throw bad();return empty('graph-uncovered');}
 const c=packet.canonicalCandidates.find(x=>x.candidateId===query.candidateId),inter=packet.interactionCandidates.find(x=>x.candidateId===query.candidateId);
 if(!c||!inter)throw Error('formation decision candidate missing');
 const formula=buildConditionalFormation(c),ids=new Set(formula.variables);
 if(rows.some(x=>!ids.has(x.routeId)))throw bad();
 const hidden=projectHiddenEndpointEvidence(packet,{includeSourceCommand:true});
 if(query.commandVariantId!==undefined&&!hidden.commandVariants.some(v=>v.id===query.commandVariantId&&v.command!==null))throw bad();
 const h=hidden.candidates.find(x=>x.candidateId===query.candidateId);
 if(!h)throw Error('formation decision hidden candidate missing');
 const assumptions=new Map(rows.map(x=>[x.routeId,x.effective])),complete=packet.completeHour&&!packet.missingLayers.length;
 const evaluation=evaluateConditionalFormation(formula,assumptions,complete);
 const certificate=minimalFormationConditions(formula,assumptions,complete);
 const interaction=reviewCertificateInteractions(inter,assumptions,certificate);
 const index=indexDecisionEvidence(packet,c.candidateId,h);
 const frontier=explainDecisionFrontier(certificate,index,query.commandVariantId??null);
 const routeEvidence=new Map();
 const critical=[],alternative=[];
 for(const {route,observations,...literal} of frontier){
 if(!routeEvidence.has(route.routeId))routeEvidence.set(route.routeId,{...route,observations});
 // Critical = mandatory for model satisfaction OR a one-literal
 // sufficient blocking alternative. Not a physical importance ranking.
 const decisiveBlock=certificate.blocking.alternatives.some(b=>b.assignments.length===1&&b.assignments[0].routeId===literal.routeId&&b.assignments[0].effective===literal.effective);
 const row={...literal,decisiveBlock};
 (literal.mandatoryForSatisfaction||decisiveBlock?critical:alternative).push(row);
 }
 // Include explicit assumptions even if no open clause references them.
 for(const a of rows)if(!routeEvidence.has(a.routeId))routeEvidence.set(a.routeId,{...index.review(a.routeId),observations:null});
 return structuredClone({...base,state:evaluation.state,formula,evaluation,certificate,interaction,critical,alternative,routeEvidence:[...routeEvidence.values()]});
}

// LLM-facing projection: preserve the logical decision and observation truth,
// store each route condition once and keep source/edge identities for drill-down.
export const FORMATION_DECISION_COMPACT_VERSION='formation-decision-compact-v1-preview';
export function compactFormationDecisionEvidence(view){
 if(view?.version!==FORMATION_DECISION_EVIDENCE_VERSION||!Array.isArray(view.routeEvidence)||!Array.isArray(view.critical)||!Array.isArray(view.alternative))throw new SajuError('formation-decision-compact-input','기존 성패구응 판단 근거 조회 결과를 입력해 주세요.');
 const {status,state,target,activeLayers,missingLayers,completeHour,candidateId,assumptions,commandVariantId,formula,evaluation,certificate,interaction,critical,alternative,routeEvidence,limitations}=view;
 const routes=routeEvidence.map(r=>{
 const conditions=new Map();
 const add=c=>{
 const prior=conditions.get(c.condition);
 if(prior&&JSON.stringify(prior)!==JSON.stringify(c))throw Error('compact condition evidence mismatch');
 conditions.set(c.condition,c);
 };
 for(const c of r.observations??[])add(c);
 const sources=r.sources.map(s=>{
 for(const c of s.conditions)add(c);
 return {type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId,state:s.state,grounded:s.grounded,conditionIds:s.conditions.map(c=>c.condition),edges:s.edges.map(e=>({edgeId:e.edgeId,kind:e.kind,fromActorId:e.fromActorId,toActorId:e.toActorId,state:e.state})),actualEffect:null};
 });
 return {routeId:r.routeId,kind:r.kind,ruleId:r.ruleId,roles:r.roles,grounded:r.grounded,threatRouteIds:r.threatRouteIds,conditionalTargetObserved:r.conditionalTargetObserved,conditionalCommandVariantIds:r.conditionalCommandVariantIds,sources,conditions:[...conditions.values()],frontierObservationConditionIds:r.observations===null?null:r.observations.map(c=>c.condition),actualEffect:null};
 });
 return structuredClone({version:FORMATION_DECISION_COMPACT_VERSION,sourceVersion:FORMATION_DECISION_EVIDENCE_VERSION,status,state,target,activeLayers,missingLayers,completeHour,candidateId,assumptions,commandVariantId,formula,evaluation,certificate,interaction,critical,alternative,routeEvidence:routes,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations});
}

// A caller confirms the topic, candidate and temporal scope before projection.
// Keep the entire candidate-local conditional decision, even for useful/temporal questions.
export const FORMATION_EXPLANATION_VERSION='formation-explanation-v1-preview';
export const formationExplanationTopics=Object.freeze(['pattern','useful','methods','temporal']);
export function selectFormationExplanationEvidence(packet,query){
 const invalid=()=>new SajuError('formation-explanation-input','선택된 V4 패킷과 확인된 격국 후보·해설 주제를 입력해 주세요.');
 if(!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['policy','candidateId','topics','assumptions','commandVariantId'].includes(k))||query.policy!==FORMATION_EXPLANATION_VERSION||!Array.isArray(query.topics)||!query.topics.length||new Set(query.topics).size!==query.topics.length||query.topics.some(t=>!formationExplanationTopics.includes(t)))throw invalid();
 const topics=formationExplanationTopics.filter(t=>query.topics.includes(t)),wantMethods=topics.includes('useful')||topics.includes('methods'),wantTemporal=topics.includes('temporal');
 const decision=compactFormationDecisionEvidence(projectFormationDecisionEvidence(packet,{candidateId:query.candidateId,...(query.assumptions===undefined?{}:{assumptions:query.assumptions}),...(query.commandVariantId===undefined?{}:{commandVariantId:query.commandVariantId})}));
 const restricted=decision.state==='restricted',id=decision.candidateId;
 const keep=r=>r.candidateId===id,peer=r=>({candidateId:r.candidateId,kind:r.kind,family:r.family,graphCovered:r.graphCovered,nativePreferred:r.nativePreferred,reviewAxes:r.reviewAxes,actualPreference:null});
 const v3=packet.legacy,v2=v3?.legacy,v1=v2?.legacy,ev=v1?.evidence;
 const review=restricted?null:packet.candidateReviews.find(keep);
 const peers=restricted?[]:[...packet.candidateReviews.filter(r=>!keep(r)).map(peer),...packet.comparisonPeers.map(peer)];
 const canonical=restricted?null:packet.canonicalCandidates.find(keep)??null;
 // Include identity of all routes, even if no current certificate references them.
 // This closes method role references without treating omitted detailed evidence as negative.
 const routeIndex=(canonical?.routes??[]).map(r=>({id:r.id,kind:r.kind,ruleId:r.ruleId,roles:r.roles,grounded:r.grounded,threatRouteIds:r.threatRouteIds,actualEffect:null}));
 const actors=restricted?null:{visibleAndNative:ev.actors,natal:ev.natalActors,hidden:v3.hidden.map(h=>({id:h.id,nativeActorId:h.nativeActorId,slot:h.slot,scope:h.scope,branch:h.branch,stem:h.stem,element:h.element,role:h.role,tenGod:h.tenGod,state:h.state,actualAccess:null}))};
 const methods=!restricted&&wantMethods?{candidate:packet.methodCandidates.find(keep)??null,strengthPremises:v1.objectives?.strengthPremises??null,climateSources:v1.objectives?.climateSources??[],actualUsefulElement:null}:null;
 const temporal=!restricted&&wantTemporal?{structural:v1.comparisons.map(x=>({...x,candidates:x.candidates.filter(keep)})),capacity:v2.comparisons.map(x=>({...x,candidates:x.candidates.filter(keep)})),hidden:v3.hiddenComparisons,actualFavorability:null,actualOutcome:null}:null;
 const comparisons=restricted?[]:packet.comparisons.filter(p=>[p.leftCandidateId,p.rightCandidateId].includes(id));
 return structuredClone({version:FORMATION_EXPLANATION_VERSION,sourceVersion:packet.version,topics,status:decision.status,state:decision.state,candidateId:id,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,natal:restricted?null:packet.natal,review:review??null,peers,comparisons,decision,routeIndex,actors,methods,temporal,coverage:{candidateScope:'one-explicit-candidate-with-peer-summaries',methods:wantMethods?(restricted?'restricted':'included'):'not-requested',temporal:wantTemporal?(restricted?'restricted':'included'):'not-requested',omittedMeaning:'not-requested-not-absent'},selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...decision.limitations,'confirmed-topics-only-no-question-or-date-inference','selected-scenario-not-full-timeline','peer-summaries-not-complete-peer-evidence','source-ids-refer-to-original-selected-packet','omitted-context-not-negative-evidence','no-llm-semantic-validation']});
}
