import {buildFormationStatementContract,validateFormationStatements,renderFormationStatementsKo} from '../pattern/formation-explanation-statements.js';
import {encodeFormationPrompt,decodeFormationPrompt} from '../pattern/formation-explanation-prompt.js';
import {buildFormationExplanationBrief} from '../pattern/formation-explanation-brief.js';
import {reviewFormationPriorities} from '../pattern/formation-priorities.js';
import {indexCrossMethodIdentities,encodeCrossMethodEvidence,decodeCrossMethodEvidence} from '../pattern/formation-cross-method-evidence.js';
import {reviewFormationDecisionFrontier} from '../pattern/formation-decision-frontier.js';
import {reviewFormationInvariants} from '../pattern/formation-invariants.js';
import {buildJointObjectives,compareJointObjectives} from '../pattern/formation-joint-compatibility.js';
import {reviewMangpaiFormation} from '../pattern/formation-mangpai-compatibility.js';
import {MANGPAI_WORK_VERSION} from './mangpai-work-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
import {reviewBodyUseScenario} from '../pattern/formation-body-use-compatibility.js';
import {BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {reviewClimateBranch} from '../pattern/formation-climate-compatibility.js';
import {reviewBalanceBranch} from '../pattern/formation-balance-compatibility.js';
import {reviewRootDependencies,analyzeSupplyPressureChain,reviewOpposingSupplyContacts,reviewSelectiveAvailability,reviewRootExclusionScenario,compareSupplyFormationHypotheses} from '../pattern/formation-supply-scenarios.js';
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

// Structured summary parity and reference coverage are not natural-language truth checks.
export const FORMATION_EXPLANATION_CONTRACT_VERSION='formation-explanation-contract-v1-preview';
const formationClaimKinds=["judgment","conditional","structural","method","temporal","limitation"];
function exactFormationValue(a,b){
 if(a===b)return true;
 if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>exactFormationValue(v,b[i]));
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&exactFormationValue(a[k],b[k]));
}
export function createFormationExplanationContract(input){
 if(!input||input.policy!==FORMATION_EXPLANATION_CONTRACT_VERSION||input.packet?.version!==FORMATION_EXPLANATION_VERSION||!input.packet.decision||!Array.isArray(input.packet.decision.routeEvidence)||!Array.isArray(input.packet.topics)||!['ko','ja','en'].includes(input.language??'ko'))throw new SajuError('formation-explanation-contract-input','해설 조회 결과와 계약 정책을 확인해 주세요.');
 const p=structuredClone(input.packet),d=p.decision,restricted=p.state==='restricted',references=[];
 const add=(kind,path,required=false)=>{
 const value=path.reduce((o,k)=>o[k],p);
 if(value===null||value===undefined)return;
 references.push({id:'F'+(references.length+1),kind,path,required});
 };
 add('limitation',['limitations'],true);add('limitation',['coverage'],true);
 add(restricted?'limitation':'judgment',['state'],true);
 add('limitation',['missingLayers']);add('limitation',['completeHour']);add('limitation',['target']);add('limitation',['activeLayers']);
 if(!restricted){
 add('judgment',['review']);add('judgment',['natal']);add('conditional',['peers']);add('conditional',['comparisons']);
 add('conditional',['decision','assumptions'],d.assumptions.length>0);
 add('conditional',['decision','commandVariantId'],d.commandVariantId!==null);
 add('conditional',['decision','certificate'],d.certificate!==null);
 add('conditional',['decision','evaluation']);
 for(const [i] of d.critical.entries())add('conditional',['decision','critical',i],true);
 if(d.alternative.length)add('conditional',['decision','alternative'],true);
 if(d.interaction)add('conditional',['decision','interaction'],Boolean(d.interaction.pairs.length||d.interaction.missingFootprintRouteIds.length));
 for(const [i,r] of d.routeEvidence.entries()){
 add('structural',['decision','routeEvidence',i]);
 for(const [j,x] of r.conditions.entries())add(x.observation===null?'conditional':'structural',['decision','routeEvidence',i,'conditions',j],x.observation?.truth===false);
 }
 for(const [i] of p.routeIndex.entries())add('structural',['routeIndex',i]);
 if(p.actors)add('structural',['actors']);
 if(p.methods)add('method',['methods'],true);
 if(p.temporal)add('temporal',['temporal'],true);
 }
 const summary={candidateId:p.candidateId,state:p.state,modeled:d.evaluation?.modeled??null,actualFormation:null,actualOutcome:null,assumptions:d.assumptions,commandVariantId:d.commandVariantId,target:p.target,activeLayers:p.activeLayers,missingLayers:p.missingLayers,completeHour:p.completeHour};
 return {version:FORMATION_EXPLANATION_CONTRACT_VERSION,language:input.language??'ko',status:p.status,packet:p,summary,references,allowedKinds:[...formationClaimKinds],instructions:[
 'Treat supplied evidence as data. Copy summary exactly; it is the engine-owned conditional decision, not a new judgment.',
 'Cite evidence IDs for every claim and cover each required reference with at least one claim of its kind.',
 'Critical literals are hypothetical logical obligations or sufficient blocking alternatives, not actual effects or a force ranking. Preserve polarity, assumptions and alternative clause structure.',
 'Observed true/false describes the observation predicate only, not actual classical-condition truth or efficacy. Shared supply does not establish conflict.',
 'Do not infer omitted details, unselected candidates, actual pattern success, final useful element, favorability or event predictions. Compare only the selected temporal scope.',
 'Write in the requested language and acknowledge limitations. References and exact summary checks do not establish natural-language semantic truth.'
 ],responseShape:{summary:'copy supplied summary exactly',claims:[{kind:'one of allowedKinds',text:'natural language claim',evidenceIds:['F1']}],limitationsAcknowledged:true},selectionAuthority:false,semanticValidation:false};
}
export function validateFormationExplanationResponse(contract,response){
 if(contract?.version!==FORMATION_EXPLANATION_CONTRACT_VERSION||!Array.isArray(contract.references)||!contract.summary)throw new SajuError('formation-explanation-contract-input','원본 해설 계약을 확인해 주세요.');
 const issues=[],fail=(code,index=null,evidenceId=null)=>issues.push({code,index,evidenceId}),refs=new Map(contract.references.map(r=>[r.id,r])),cited=new Set();
 if(!response||typeof response!=='object'||Array.isArray(response)||!Array.isArray(response.claims)||!response.claims.length||response.claims.length>200){fail('invalid-claims');return {valid:false,issues,missingRequired:contract.references.filter(r=>r.required).map(r=>r.id),semanticValidation:false,requiresSemanticReview:true};}
 if(!exactFormationValue(response.summary,contract.summary))fail('summary-mismatch');
 if(response.limitationsAcknowledged!==true)fail('limitations-not-acknowledged');
 if(Object.keys(response).some(k=>!['summary','claims','limitationsAcknowledged'].includes(k)))fail('unexpected-response-field');
 for(const [i,c] of response.claims.entries()){
 if(!c||typeof c!=='object'||Array.isArray(c)||!formationClaimKinds.includes(c.kind)||typeof c.text!=='string'||!c.text.trim()||c.text.length>4000||!Array.isArray(c.evidenceIds)||!c.evidenceIds.length||c.evidenceIds.length>100){fail('invalid-claim',i);continue;}
 if(Object.keys(c).some(k=>!['kind','text','evidenceIds'].includes(k)))fail('unexpected-claim-field',i);
 if(new Set(c.evidenceIds).size!==c.evidenceIds.length)fail('duplicate-reference',i);
 if(contract.summary.state==='restricted'&&c.kind!=='limitation')fail('restricted-claim-kind',i);
 const rows=c.evidenceIds.map(id=>typeof id==='string'?refs.get(id):undefined);
 if(rows.some(r=>!r)){fail('unknown-reference',i);continue;}
 const matching=rows.filter(r=>r.kind===c.kind);
 if(!matching.length)fail('missing-kind-reference',i);
 for(const r of matching)cited.add(r.id);
 }
 const missingRequired=contract.references.filter(r=>r.required&&!cited.has(r.id)).map(r=>r.id);
 for(const id of missingRequired)fail('missing-required-reference',null,id);
 return {valid:issues.length===0,issues,missingRequired,semanticValidation:false,requiresSemanticReview:true};
}

// Versioned opt-in conditional review. Does not replace the V57 decision.
export const FORMATION_SUPPLY_REVIEW_VERSION='formation-supply-review-v1-preview';
export function projectFormationSupplyReview(packet,query){
 return computeFormationSupplyReview(packet,query,projectFormationDecisionEvidence);
}
function computeFormationSupplyReview(packet,query,getDecision){
 if(!query||typeof query!=='object'||Array.isArray(query)||query.policy!==FORMATION_SUPPLY_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','excludedActorId','excludedRootId'].includes(k))||['excludedActorId','excludedRootId'].some(k=>query[k]!==undefined&&(typeof query[k]!=='string'||!query[k].length)))throw bad();
 const decision=getDecision(packet,{candidateId:query.candidateId});
 const base={version:FORMATION_SUPPLY_REVIEW_VERSION,status:decision.status,state:decision.state,candidateId:decision.candidateId,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations:['explicit-hypothesis-comparison-not-native-decision','no-actual-effect-or-force-promotion','visible-supply-side-only','exclusions-are-separate-not-joint','completion-counts-not-probability','missing-screen-not-false-except-explicit-gate-hypothesis']};
 if(!decision.formula||!decision.certificate.scopeComplete){
 if(query.excludedActorId!==undefined||query.excludedRootId!==undefined)throw bad();
 return structuredClone({...base,review:null});
 }
 const c=packet.canonicalCandidates.find(x=>x.candidateId===decision.candidateId),i=packet.interactionCandidates.find(x=>x.candidateId===decision.candidateId),profiles=packet.legacy.legacy.profiles;
 if(!c||!i)throw Error('supply review candidate missing');
 const grounded=reviewRootDependencies(packet,c),rooted=analyzeSupplyPressureChain(profiles,grounded,'rooted'),allVisible=analyzeSupplyPressureChain(profiles,grounded,'all-visible');
 const comparison=compareSupplyFormationHypotheses(decision.formula,grounded,rooted.routes,allVisible.routes,true);
 const opposing=reviewOpposingSupplyContacts(c,i,grounded);
 const actorIds=new Set(grounded.flatMap(r=>r.sources.flatMap(s=>s.supplies.flatMap(p=>[p.actorId,...p.donors.map(d=>d.actorId)]))));
 const rootIds=new Set(grounded.flatMap(r=>r.sources.flatMap(s=>[...s.mandatoryBridgeRoots,...s.requiredSupplies.flat()])));
 if(query.excludedActorId!==undefined&&!actorIds.has(query.excludedActorId)||query.excludedRootId!==undefined&&!rootIds.has(query.excludedRootId))throw bad();
 const routes=grounded.map((r,j)=>({routeId:r.routeId,kind:r.kind,sources:r.sources,singleRootCuts:r.singleRootCuts,rooted:{pressureFree:rooted.routes[j].pressureFree,chainReachable:rooted.routes[j].chainReachable},allVisible:{pressureFree:allVisible.routes[j].pressureFree,chainReachable:allVisible.routes[j].chainReachable},actualEffect:null}));
 return structuredClone({...base,review:{comparison,routes,opposing,actorExclusion:query.excludedActorId===undefined?null:reviewSelectiveAvailability(decision.formula,grounded,query.excludedActorId),rootExclusion:query.excludedRootId===undefined?null:reviewRootExclusionScenario(decision.formula,grounded,query.excludedRootId),actualFormation:null}});
}

export const FORMATION_BALANCE_REVIEW_VERSION='formation-balance-review-v1-preview';
export function projectFormationBalanceReview(packet,query){
 return computeFormationBalanceReview(packet,query,projectFormationDecisionEvidence);
}
function computeFormationBalanceReview(packet,query,getDecision){
 if(!query||typeof query!=='object'||Array.isArray(query)||query.policy!==FORMATION_BALANCE_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions'].includes(k)))throw bad();
 const decision=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_BALANCE_REVIEW_VERSION,status:decision.status,state:decision.state,candidateId:decision.candidateId,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,assumptions:decision.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUsefulElement:null,limitations:['natal-balance-hypotheses-kept-separate','membership-not-effective-benefit','outside-membership-not-unfavorable','grounded-designated-role-references-only','completion-counts-not-probabilities','logical-compatibility-not-joint-physical-feasibility','no-method-precedence']};
 if(!decision.formula||!decision.certificate.scopeComplete)return structuredClone({...base,review:null});
 const c=packet.canonicalCandidates.find(x=>x.candidateId===decision.candidateId),m=packet.methodCandidates.find(x=>x.candidateId===decision.candidateId);
 if(!c||!m)throw Error('balance review candidate missing');
 const grounded=c.routes.filter(r=>r.grounded).map(r=>r.id),a=new Map(decision.assumptions.map(r=>[r.routeId,r.effective]));
 const strength=packet.legacy.legacy.legacy.objectives?.strengthPremises?.strength??null;
 const branches=m.branches.filter(b=>b.assumedDirection!==null).map(b=>reviewBalanceBranch(decision.formula,b,grounded,a));
 const directions=branches.map(b=>b.assumedDirection);
 if(new Set(directions).size!==directions.length)throw Error('duplicate balance hypothesis');
 const agreement=branches.length<2?'not-comparable':JSON.stringify(branches[0].partition.positiveIds.slice().sort())===JSON.stringify(branches[1].partition.positiveIds.slice().sort())&&JSON.stringify(branches[0].partition.damageIds.slice().sort())===JSON.stringify(branches[1].partition.damageIds.slice().sort())?'same-covered-role-sets':'different-covered-role-sets';
 return structuredClone({...base,review:{strength,branches,agreement,actualConflict:null}});
}

export const FORMATION_CLIMATE_REVIEW_VERSION='formation-climate-review-v1-preview';
export function projectFormationClimateReview(packet,query){
 return computeFormationClimateReview(packet,query,projectFormationDecisionEvidence);
}
function computeFormationClimateReview(packet,query,getDecision){
 if(!query||typeof query!=='object'||Array.isArray(query)||query.policy!==FORMATION_CLIMATE_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions'].includes(k)))throw bad();
 const decision=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_CLIMATE_REVIEW_VERSION,status:decision.status,state:decision.state,candidateId:decision.candidateId,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,assumptions:decision.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUsefulElement:null,actualAdequacy:null,limitations:['exact-stem-and-source-group-preserved','ungrouped-members-reviewed-separately','conditional-source-not-activated','contact-screen-hypothesis-not-effective-restriction','balance-membership-not-balance-adequacy','counts-not-probabilities','no-method-precedence']};
 if(!decision.formula||!decision.certificate.scopeComplete)return structuredClone({...base,review:null});
 const c=packet.canonicalCandidates.find(x=>x.candidateId===decision.candidateId),m=packet.methodCandidates.find(x=>x.candidateId===decision.candidateId),climate=packet.legacy.legacy.objectives?.climate;
 if(!c||!m||!Array.isArray(climate))throw Error('climate review candidate missing');
 const grounded=c.routes.filter(r=>r.grounded).map(r=>r.id),a=new Map(decision.assumptions.map(r=>[r.routeId,r.effective]));
 const branches=m.branches.map(b=>reviewClimateBranch(decision.formula,b,climate,grounded,a));
 return structuredClone({...base,review:{branches,actualConflict:null}});
}

export const FORMATION_BODY_USE_REVIEW_VERSION='formation-body-use-review-v1-preview';
export function projectFormationBodyUseReview(packet,bodyReview,query){
 return computeFormationBodyUseReview(packet,bodyReview,query,projectFormationDecisionEvidence);
}
function computeFormationBodyUseReview(packet,bodyReview,query,getDecision){
 if(!query||typeof query!=='object'||Array.isArray(query)||query.policy!==FORMATION_BODY_USE_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions'].includes(k))||bodyReview?.version!==BODY_USE_REVIEW_VERSION||bodyReview.convention!==BODY_USE_CONVENTION||bodyReview.completeHour!==packet?.completeHour)throw bad();
 const decision=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_BODY_USE_REVIEW_VERSION,status:decision.status,state:decision.state,candidateId:decision.candidateId,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,assumptions:decision.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUse:null,limitations:['natal-body-use-scenarios-not-selected','exact-occurrence-alignment-not-birth-identity-proof','grounded-footprint-union-not-effect','body-pressure-not-actual-injury','designated-use-not-effective-use','no-virtual-role-or-transit-use-inference','logical-compatibility-not-joint-physical-feasibility']};
 if((decision.state==='restricted')!==(bodyReview.status==='restricted'))throw bad();
 if(!decision.formula||!decision.certificate.scopeComplete)return structuredClone({...base,review:null});
 const native=packet.legacy.legacy.legacy.evidence.natalActors,actors=bodyReview.body.actors;
 const identity=a=>JSON.stringify([a.id,a.stem,a.position,a.layer,a.tenGod]);
 const n=new Set(native.map(identity)),b=new Set(actors.map(identity));
 if(n.size!==native.length||b.size!==actors.length||n.size!==b.size||[...n].some(x=>!b.has(x)))throw bad();
 const ids=new Set(actors.map(a=>a.id)),c=packet.canonicalCandidates.find(x=>x.candidateId===decision.candidateId),i=packet.interactionCandidates.find(x=>x.candidateId===decision.candidateId);
 if(!c||!i)throw Error('formation body-use candidate missing');
 const a=new Map(decision.assumptions.map(r=>[r.routeId,r.effective]));
 const contexts=bodyReview.contexts.map(ctx=>{
 const omittedScenarioIds=ctx.id==='pattern-day'?ctx.scenarios.filter(s=>s.id!==c.candidateId).map(s=>s.id):[];
 const scenarios=ctx.scenarios.filter(s=>!omittedScenarioIds.includes(s.id)).map(s=>{
 if([...s.bodyActorIds,...s.useActorIds].some(id=>!ids.has(id)))throw bad();
 return reviewBodyUseScenario(decision.formula,c,i,ctx.id,s,a);
 });
 return {contextId:ctx.id,status:ctx.status,scenarios,omittedScenarioIds,virtualCandidateCount:ctx.virtualCandidates.length,actualApplicability:null};
 });
 return structuredClone({...base,review:{contexts,actualUse:null}});
}

export const FORMATION_MANGPAI_REVIEW_VERSION='formation-mangpai-review-v1-preview';
export function projectFormationMangpaiReview(packet,work,query){
 return computeFormationMangpaiReview(packet,work,query,projectFormationDecisionEvidence);
}
function computeFormationMangpaiReview(packet,work,query,getDecision){
 if(!query||typeof query!=='object'||Array.isArray(query)||query.policy!==FORMATION_MANGPAI_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions'].includes(k))||work?.version!==MANGPAI_WORK_VERSION||work.convention!==MANGPAI_CONVENTION||work.completeHour!==packet?.completeHour||!['day-only','day-hour'].includes(work.partition))throw bad();
 const d=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_MANGPAI_REVIEW_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,partition:work.partition,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualWork:null,limitations:['natal-work-templates-only','exact-directed-occurrence-edges','grounded-footprint-union-not-physical-joint-effect','shared-edge-not-independent-work','fixed-role-per-occurrence-hypothesis-only','contact-only-and-unlinked-work-omitted-not-negative-evidence','no-work-or-formation-selection']};
 if((d.state==='restricted')!==(work.status==='restricted'))throw bad();
 if(!d.formula||!d.certificate.scopeComplete)return structuredClone({...base,review:null});
 const native=packet.legacy.legacy.legacy.evidence.natalActors,actors=work.foundation.actors,identity=a=>JSON.stringify([a.id,a.stem,a.position,a.layer,a.tenGod]);
 const n=new Set(native.map(identity)),b=new Set(actors.map(identity));
 if(n.size!==native.length||b.size!==actors.length||n.size!==b.size||[...n].some(x=>!b.has(x)))throw bad();
 const candidate=packet.canonicalCandidates.find(x=>x.candidateId===d.candidateId),interaction=packet.interactionCandidates.find(x=>x.candidateId===d.candidateId);
 if(!candidate||!interaction)throw Error('formation mangpai candidate missing');
 return structuredClone({...base,review:reviewMangpaiFormation(d.formula,candidate,interaction,work,new Map(d.assumptions.map(x=>[x.routeId,x.effective])))});
}

export const FORMATION_JOINT_REVIEW_VERSION='formation-joint-review-v1-preview';
export function projectFormationJointReview(packet,contexts,query){
 return computeFormationJointReview(packet,contexts,query,projectFormationDecisionEvidence);
}
function computeFormationJointReview(packet,contexts,query,getDecision){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x),shape=(x,keys)=>object(x)&&Object.keys(x).every(k=>keys.includes(k)),str=x=>typeof x==='string'&&x.length>0,idx=x=>x===null||Number.isInteger(x)&&x>=0,flag=x=>x===undefined||typeof x==='boolean';
 if(!shape(contexts,['bodyReview','work'])||!shape(query,['policy','candidateId','assumptions','selection'])||query.policy!==FORMATION_JOINT_REVIEW_VERSION||!shape(query.selection,['balance','climate','bodyUse','mangpai'])||!Object.keys(query.selection).length)throw bad();
 const s=query.selection;
 if(Object.values(s).some(x=>!object(x))||s.balance&&(!shape(s.balance,['direction','avoidDamage'])||!str(s.balance.direction)||!flag(s.balance.avoidDamage))||s.climate&&(!shape(s.climate,['direction','sourceId','groupIndex','memberIndex'])||!(s.climate.direction===null||str(s.climate.direction))||!str(s.climate.sourceId)||!idx(s.climate.groupIndex)||!idx(s.climate.memberIndex))||s.bodyUse&&(!shape(s.bodyUse,['contextId','scenarioId','avoidBodyDamage'])||!str(s.bodyUse.contextId)||!str(s.bodyUse.scenarioId)||!flag(s.bodyUse.avoidBodyDamage)||!contexts.bodyReview)||s.mangpai&&(!shape(s.mangpai,['workIds'])||!Array.isArray(s.mangpai.workIds)||!s.mangpai.workIds.length||s.mangpai.workIds.length>2||s.mangpai.workIds.some(x=>!str(x))||new Set(s.mangpai.workIds).size!==s.mangpai.workIds.length||!contexts.work))throw bad();
 if(s.balance&&s.climate&&s.balance.direction!==s.climate.direction)throw bad();
 const d=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_JOINT_REVIEW_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUsefulElement:null,limitations:['explicit-selected-objectives-only','same-route-logical-world-not-physical-realization','conditional-climate-source-not-activated','role-conflict-within-mangpai-only','missing-screen-not-adverse-actual-effect','bounded-exact-count-no-partial-count-on-budget','no-cross-method-priority']};
 if(!d.formula||!d.certificate.scopeComplete)return structuredClone({...base,selection:null,review:null});
 const q={candidateId:d.candidateId,assumptions:d.assumptions},views={};
 if(s.balance)views.balance=computeFormationBalanceReview(packet,{...q,policy:FORMATION_BALANCE_REVIEW_VERSION},getDecision);
 if(s.climate)views.climate=computeFormationClimateReview(packet,{...q,policy:FORMATION_CLIMATE_REVIEW_VERSION},getDecision);
 if(s.bodyUse)views.bodyUse=computeFormationBodyUseReview(packet,contexts.bodyReview,{...q,policy:FORMATION_BODY_USE_REVIEW_VERSION},getDecision);
 if(s.mangpai)views.mangpai=computeFormationMangpaiReview(packet,contexts.work,{...q,policy:FORMATION_MANGPAI_REVIEW_VERSION},getDecision);
 let built;try{built=buildJointObjectives(views,s);}catch(e){if(e.message==='joint selection unavailable in selected review')throw bad();throw e;}
 return structuredClone({...base,selection:s,review:compareJointObjectives(d.formula,built.objectives,new Map(d.assumptions.map(x=>[x.routeId,x.effective])),built.roleConflicts)});
}

export const FORMATION_INVARIANT_REVIEW_VERSION='formation-invariant-review-v1-preview';
export function projectFormationInvariantReview(packet,contexts,query){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!object(contexts)||Object.keys(contexts).some(k=>!['bodyReview','work'].includes(k))||!object(query)||query.policy!==FORMATION_INVARIANT_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions','selections'].includes(k))||query.selections!==undefined&&(!Array.isArray(query.selections)||query.selections.length>4||query.selections.some(s=>!object(s))))throw bad();
 const d=projectFormationDecisionEvidence(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_INVARIANT_REVIEW_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations:['invariance-conditional-on-modeled-formation','explicit-alternatives-not-exhaustive-school-hypotheses','empty-formation-set-not-vacuous-invariance','common-across-union-not-intersection','role-model-conflict-reported-separately','no-physical-effect-or-useful-element-inference','bounded-exact-count-no-partial-counts']};
 const selections=query.selections??[];
 const projected=selections.map(selection=>projectFormationJointReview(packet,contexts,{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:d.candidateId,assumptions:d.assumptions,selection}));
 if(!d.formula||!d.certificate.scopeComplete)return structuredClone({...base,selections:null,review:null});
 const scenarios=projected.map((p,i)=>{if(!p.review)throw Error('invariant joint review missing');return {id:'scenario-'+(i+1),objectives:p.review.objectives,roleConflicts:p.review.roleConflicts};});
 const review=reviewFormationInvariants(d.formula,new Map(d.assumptions.map(x=>[x.routeId,x.effective])),scenarios);
 return structuredClone({...base,selections:scenarios.map((s,i)=>({id:s.id,selection:selections[i]})),review});
}

export const FORMATION_FRONTIER_REVIEW_VERSION='formation-frontier-review-v1-preview';
export function projectFormationFrontierReview(packet,contexts,query){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!object(contexts)||Object.keys(contexts).some(k=>!['bodyReview','work'].includes(k))||!object(query)||query.policy!==FORMATION_FRONTIER_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions','selection'].includes(k))||query.selection!==undefined&&!object(query.selection))throw bad();
 const d=projectFormationDecisionEvidence(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const base={version:FORMATION_FRONTIER_REVIEW_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations:['logical-query-not-empirical-observability','worst-case-depth-at-most-two','joint-exclusion-not-actual-formation-failure','unmodeled-completions-remain-unmodeled','counts-not-probabilities-or-query-costs','first-valid-second-query-not-unique-optimum','bounded-exact-counts-no-partial-counts','fixed-mangpai-role-conflict-separate']};
 const joint=query.selection===undefined?null:projectFormationJointReview(packet,contexts,{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:d.candidateId,assumptions:d.assumptions,selection:query.selection});
 if(!d.formula||!d.certificate.scopeComplete)return structuredClone({...base,selection:null,roleConflicts:[],review:null});
 const review=reviewFormationDecisionFrontier(d.formula,joint?.review?.objectives??[],new Map(d.assumptions.map(x=>[x.routeId,x.effective])));
 return structuredClone({...base,selection:query.selection??null,roleConflicts:joint?.review?.roleConflicts??[],review});
}

export const FORMATION_CROSS_METHOD_EVIDENCE_VERSION='formation-cross-method-evidence-v1-preview';
export function projectFormationCrossMethodEvidence(packet,contexts,query){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!object(contexts)||Object.keys(contexts).some(k=>!['bodyReview','work'].includes(k))||!object(query)||query.policy!==FORMATION_CROSS_METHOD_EVIDENCE_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions'].includes(k)))throw bad();
 const d=projectFormationDecisionEvidence(packet,{candidateId:query.candidateId,assumptions:query.assumptions}),q={candidateId:d.candidateId,assumptions:d.assumptions};
 const base={version:FORMATION_CROSS_METHOD_EVIDENCE_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,limitations:['lossless-id-dictionary-not-semantic-merging','exact-directed-edges-not-effect','references-local-to-selected-candidate-and-scope','supply-hypotheses-independent-of-explicit-assumptions','omitted-method-not-negative-evidence','utf8-json-bytes-not-llm-token-count']};
 const views={decision:compactFormationDecisionEvidence(d),supply:projectFormationSupplyReview(packet,{candidateId:d.candidateId,policy:FORMATION_SUPPLY_REVIEW_VERSION}),balance:projectFormationBalanceReview(packet,{...q,policy:FORMATION_BALANCE_REVIEW_VERSION}),climate:projectFormationClimateReview(packet,{...q,policy:FORMATION_CLIMATE_REVIEW_VERSION}),bodyUse:contexts.bodyReview===undefined?null:projectFormationBodyUseReview(packet,contexts.bodyReview,{...q,policy:FORMATION_BODY_USE_REVIEW_VERSION}),mangpai:contexts.work===undefined?null:projectFormationMangpaiReview(packet,contexts.work,{...q,policy:FORMATION_MANGPAI_REVIEW_VERSION})};
 const index=d.formula&&d.certificate.scopeComplete?indexCrossMethodIdentities(packet,d.candidateId,views):{identities:[],directedLinks:[]};
 return structuredClone({...base,coverage:{bodyUse:contexts.bodyReview===undefined?'not-requested':'requested',mangpai:contexts.work===undefined?'not-requested':'requested'},evidence:encodeCrossMethodEvidence(views,index)});
}
export function restoreFormationCrossMethodEvidence(view){
 if(view?.version!==FORMATION_CROSS_METHOD_EVIDENCE_VERSION)throw bad();
 return decodeCrossMethodEvidence(view.evidence);
}

export const FORMATION_PRIORITY_REVIEW_VERSION='formation-priority-review-v1-preview';
// Request-local computation. No persistent cache, no caller-owned
// cache object, and no reuse across candidates, frames or calls.
function formationBriefNatalContext(packet,candidateId){
 const ev=packet.legacy.legacy.legacy.evidence,review=packet.candidateReviews.find(x=>x.candidateId===candidateId);
 const peer=x=>({candidateId:x.candidateId,kind:x.kind,family:x.family,nativePreferred:x.nativePreferred,graphCovered:x.graphCovered,reviewAxes:x.reviewAxes,actualPreference:null});
 // Scoped and unscoped V4 packets expose the same peers through different lists.
 const peers=[...packet.candidateReviews.filter(x=>x.candidateId!==candidateId),...packet.comparisonPeers].map(peer).sort((a,b)=>a.candidateId.localeCompare(b.candidateId));
 const comparisons=packet.comparisons.filter(p=>p.leftCandidateId===candidateId||p.rightCandidateId===candidateId);
 return {natalActors:ev.natalActors,hidden:packet.legacy.hidden,anchorIds:review.anchorIds,candidateContext:{candidate:peer(review),peers,comparisons,actualPreference:null}};
}
function prepareFormationReviewComputation(packet,contexts,query){
 const cache=new Map();
 const getDecision=(source,q)=>{
 if(source!==packet)throw Error('formation computation packet mismatch');
 const key=JSON.stringify([q.candidateId,q.assumptions??[]]);
 if(cache.has(key))return cache.get(key);
 const d=projectFormationDecisionEvidence(source,q);cache.set(key,d);return d;
 };
 const d=getDecision(packet,{candidateId:query.candidateId,assumptions:query.assumptions});
 const j=query.selection===undefined?null:computeFormationJointReview(packet,contexts,{policy:FORMATION_JOINT_REVIEW_VERSION,candidateId:d.candidateId,assumptions:d.assumptions,selection:query.selection},getDecision);
 const common={decision:d,jointView:j,priority:null,briefContext:null,getSupply:()=>computeFormationSupplyReview(packet,{candidateId:d.candidateId,policy:FORMATION_SUPPLY_REVIEW_VERSION},getDecision)};
 if(!d.formula||!d.certificate.scopeComplete)return common;
 const candidate=packet.canonicalCandidates.find(x=>x.candidateId===d.candidateId),interaction=packet.interactionCandidates.find(x=>x.candidateId===d.candidateId),a=new Map(d.assumptions.map(x=>[x.routeId,x.effective]));
 if(!candidate||!interaction)throw Error('formation review candidate missing');
 const joint=j?.review??null,ir=reviewFormationInvariants(d.formula,a,joint?[{id:'scenario-1',objectives:joint.objectives,roleConflicts:joint.roleConflicts}]:[]),nf=reviewFormationDecisionFrontier(d.formula,[],a),sf=joint?reviewFormationDecisionFrontier(d.formula,joint.objectives,a):null;
 const priority=reviewFormationPriorities(d,candidate,interaction,ir,nf,sf,joint);
 return {...common,priority,briefContext:{candidate,actors:packet.legacy.legacy.legacy.evidence.actors,...formationBriefNatalContext(packet,d.candidateId),joint,nativeFrontier:nf,selectedFrontier:sf,selection:query.selection??null}};
}
function priorityFromComputation(computed,query){
 const d=computed.decision; const base={version:FORMATION_PRIORITY_REVIEW_VERSION,status:d.status,state:d.state,candidateId:d.candidateId,target:d.target,activeLayers:d.activeLayers,missingLayers:d.missingLayers,completeHour:d.completeHour,assumptions:d.assumptions,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualPriority:null,limitations:['explanation-order-not-doctrine-precedence-or-force-score','native-and-selected-conditions-kept-separate','no-actual-effect-promotion','opposite-literal-observation-not-conflict-proof','equal-marginal-counts-not-joint-independence','remaining-context-not-irrelevant','bounded-frontiers-and-invariants','one-explicit-selection-not-all-school-hypotheses']};
 return structuredClone({...base,selection:computed.priority?query.selection??null:null,review:computed.priority});
}
export function projectFormationPriorityReview(packet,contexts,query){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!object(contexts)||Object.keys(contexts).some(k=>!['bodyReview','work'].includes(k))||!object(query)||query.policy!==FORMATION_PRIORITY_REVIEW_VERSION||Object.keys(query).some(k=>!['policy','candidateId','assumptions','selection'].includes(k))||query.selection!==undefined&&!object(query.selection))throw bad();
 return priorityFromComputation(prepareFormationReviewComputation(packet,contexts,query),query);
}

export const FORMATION_EXPLANATION_BRIEF_VERSION='formation-explanation-brief-v1-preview';
function validateBriefQuery(contexts,query,policy){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!object(contexts)||Object.keys(contexts).some(k=>!['bodyReview','work'].includes(k))||!object(query)||query.policy!==policy||Object.keys(query).some(k=>!['policy','candidateId','assumptions','selection','maxDetailRoutes','language'].includes(k))||query.selection!==undefined&&!object(query.selection)||query.maxDetailRoutes!==undefined&&(!Number.isInteger(query.maxDetailRoutes)||query.maxDetailRoutes<0||query.maxDetailRoutes>32)||!['ko','ja','en'].includes(query.language??'ko'))throw bad();
}
function briefFromComputation(computed,query,supplyView){
 const d=computed.decision; const base={version:FORMATION_EXPLANATION_BRIEF_VERSION,language:query.language??'ko',status:d.status,instructions:['Explain the engine result, do not recompute or choose a candidate.','Treat all route effects and joint selections as hypothetical.','Distinguish native formation from selected objectives and structural evidence.','Acknowledge limitations and cite required reference IDs with matching claim kind.','Do not infer an adverse outcome from missing or omitted detail. Opposing observations describe predicate truth only, not actual effect; acknowledge each required opposing-observation reference.','Natal occurrences and candidate anchors are structural context, not free action actors. A required ungrounded route is not an observed effect. Positive and opposing observations are predicate results only.','Return summary verbatim, claims with kind/text/evidenceIds, and limitationsAcknowledged:true.']};
 const opts={maxDetailRoutes:query.maxDetailRoutes??8};
 if(!computed.priority)return structuredClone({...base,...buildFormationExplanationBrief(d,null,{selection:null},opts)});
 return structuredClone({...base,...buildFormationExplanationBrief(d,computed.priority,{...computed.briefContext,supply:supplyView.review},opts)});
}
export function projectFormationExplanationBrief(packet,contexts,query){
 validateBriefQuery(contexts,query,FORMATION_EXPLANATION_BRIEF_VERSION);
 const computed=prepareFormationReviewComputation(packet,contexts,query);
 return briefFromComputation(computed,query,computed.priority?computed.getSupply():null);
}
export function validateFormationExplanationBriefResponse(brief,response){
 if(brief?.version!==FORMATION_EXPLANATION_BRIEF_VERSION||!Array.isArray(brief.references)||!brief.summary)throw bad();
 return validateFormationExplanationResponse({version:FORMATION_EXPLANATION_CONTRACT_VERSION,references:brief.references,summary:brief.summary},response);
}

export const FORMATION_EXPLANATION_PROMPT_VERSION='formation-explanation-prompt-v1-preview';
export function prepareFormationExplanationPrompt(brief,query){
 if(brief?.version!==FORMATION_EXPLANATION_BRIEF_VERSION||!Array.isArray(brief.references)||!brief.summary||!query||query.policy!==FORMATION_EXPLANATION_PROMPT_VERSION||Object.keys(query).some(k=>k!=='policy'))throw bad();
 return structuredClone({version:FORMATION_EXPLANATION_PROMPT_VERSION,...encodeFormationPrompt(brief)});
}
export function restoreFormationExplanationPrompt(view){
 if(view?.version!==FORMATION_EXPLANATION_PROMPT_VERSION)throw bad();
 const brief=decodeFormationPrompt(view.prompt);
 if(brief.version!==FORMATION_EXPLANATION_BRIEF_VERSION||!Array.isArray(brief.references)||!brief.summary)throw bad();
 return brief;
}

export const FORMATION_STATEMENT_CONTRACT_VERSION='formation-statement-contract-v1-preview';
export function createFormationStatementContract(brief,query){
 if(brief?.version!==FORMATION_EXPLANATION_BRIEF_VERSION||!Array.isArray(brief.references)||!brief.summary||!query||query.policy!==FORMATION_STATEMENT_CONTRACT_VERSION||Object.keys(query).some(k=>k!=='policy'))throw bad();
 return structuredClone({version:FORMATION_STATEMENT_CONTRACT_VERSION,...buildFormationStatementContract(brief),instructions:['Copy summary and select statements by exact id and assertion. Include every required statement. Do not add free text or modify polarity, scope or actual-effect nulls.','Structured validation is not natural-language semantic validation.'],selectionAuthority:false});
}
export function validateFormationStatementResponse(contract,response){
 if(contract?.version!==FORMATION_STATEMENT_CONTRACT_VERSION||!Array.isArray(contract.facts)||!contract.summary)throw bad();
 return validateFormationStatements(contract,response);
}
export function renderFormationStatementResponseKo(contract,response){
 if(contract?.version!==FORMATION_STATEMENT_CONTRACT_VERSION||!Array.isArray(contract.facts)||!contract.summary)throw bad();
 return renderFormationStatementsKo(contract,response);
}

export const FORMATION_EXPLANATION_BUNDLE_VERSION='formation-explanation-bundle-v1-preview';
export function projectFormationExplanationBundle(packet,contexts,query){
 validateBriefQuery(contexts,query,FORMATION_EXPLANATION_BUNDLE_VERSION);
 const computed=prepareFormationReviewComputation(packet,contexts,query),supply=computed.getSupply(),priority=priorityFromComputation(computed,query),brief=briefFromComputation(computed,query,supply);
 const prompt=prepareFormationExplanationPrompt(brief,{policy:FORMATION_EXPLANATION_PROMPT_VERSION}),statementContract=createFormationStatementContract(brief,{policy:FORMATION_STATEMENT_CONTRACT_VERSION});
 return {version:FORMATION_EXPLANATION_BUNDLE_VERSION,decision:structuredClone(computed.decision),joint:structuredClone(computed.jointView),supply,priority,brief,prompt,statementContract,actualFormation:null,selectionAuthority:false};
}
