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
