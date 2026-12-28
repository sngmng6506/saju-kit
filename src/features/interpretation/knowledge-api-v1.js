import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from './chart-knowledge-v12.js';
import {SajuError} from '../../core/error.js';
export {CHART_KNOWLEDGE_VERSION};
const domainIds=['wealth','career','social','relationships','disposition','learning'];
const details=['profile','summary','compact','full'];
const pick=(obj,ids)=>Object.fromEntries(Object.entries(obj).filter(([id])=>ids.includes(id)));
const clone=structuredClone;
// Domain selection limits domain projections, not the global natal evidence.
export function analyzeKnowledge(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||input.policy!==CHART_KNOWLEDGE_VERSION)throw new SajuError('knowledge-input','해석 지식 정책을 명시해야 합니다.');
 return projectKnowledgeOutput(analyzeChartKnowledge(input),input);
}
// Request-owned projection; clone before domain selection.
export function projectKnowledgeOutput(knowledge,input){
 const detail=input.detail===undefined?'summary':input.detail;
 if(!details.includes(detail))throw new SajuError('knowledge-detail','지원하지 않는 출력 수준입니다.');
 const ids=input.domains===undefined?domainIds:input.domains;
 if(!Array.isArray(ids)||[...ids].some(id=>!domainIds.includes(id))||new Set(ids).size!==ids.length)throw new SajuError('knowledge-domains','해석 영역을 확인해 주세요.');
 const k=clone(knowledge);
 k.profile.domains=k.profile.domains.filter(d=>ids.includes(d.id));
 k.domainKnowledge.domains=pick(k.domainKnowledge.domains,ids);
 if(k.temporalKnowledge)k.temporalKnowledge.domains=pick(k.temporalKnowledge.domains,ids);
 const profile=k.profile;
 const summary={version:'knowledge-summary-v1-preview',headline:profile.headline,status:profile.status,
  sections:profile.sections.map(s=>({id:s.id,title:s.title,text:s.text})),
  structure:profile.structure?{family:profile.structure.family,label:profile.structure.label,subtypeStatus:profile.structure.subtypeStatus,subtypeCandidates:profile.structure.subtypeCandidates,ordinaryApplicability:profile.structure.ordinaryApplicability,reading:profile.structure.reading,strength:profile.structure.strength}:null,
  useful:profile.useful?{selection:profile.useful.selection?{status:profile.useful.selection.status,method:profile.useful.selection.method,element:profile.useful.selection.element,reason:profile.useful.selection.reason,reasonMeaning:profile.useful.selection.reasonMeaning,candidateElements:profile.useful.selection.candidateElements}:null,elements:profile.useful.elements}:null,
  mechanisms:profile.mechanisms?Object.fromEntries(['support','pressure','recovery','other','conflicting','opposed'].map(id=>[id,profile.mechanisms[id].map(g=>({ruleId:g.ruleId,label:g.label,state:g.state,meaning:g.meaning}))])):null,
  tenGods:k.tenGodKnowledge.tenGods.filter(g=>g.occurrences.length).map(g=>({tenGod:g.knowledge.tenGod,meaning:g.knowledge.meaning,stances:g.stances})),
  domains:profile.domains.map(({reference,...d})=>d),
  temporal:profile.temporal?{scope:profile.temporal.scope,daeun:profile.temporal.daeun,layers:profile.temporal.layers,jointRuleIds:profile.temporal.jointRuleIds}:null,
  empiricallyValidated:false,independentlyValidated:false,limitations:profile.limitations};
 // Compact retains referenced native witnesses, actor roles and objectives.
 // Full additionally includes raw V11 packet and the detailed projections.
 const compact={version:'knowledge-compact-v1-preview',profile,tenGodKnowledge:k.tenGodKnowledge,usefulRoleKnowledge:k.usefulRoleKnowledge,mechanismKnowledge:k.mechanismKnowledge,domainKnowledge:k.domainKnowledge,temporalKnowledge:k.temporalKnowledge,patternKnowledge:k.patternKnowledge,empiricallyValidated:false,independentlyValidated:false,limitations:k.limitations};
 return {version:CHART_KNOWLEDGE_VERSION,detail,scope:input.target===undefined?'natal':'temporal',status:k.status,selectedDomains:[...ids],result:clone(detail==='profile'?profile:detail==='summary'?summary:detail==='compact'?compact:k)};
}
