import {SajuError} from '../../core/error.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {analyzeAuxiliaryContext,AUXILIARY_CONTEXT_VERSION} from './auxiliary-context-v1.js';
export const AUXILIARY_FUNCTION_VERSION='auxiliary-function-v1-preview';
export function analyzeAuxiliaryFunction(input){
 if(!input||input.policy!==AUXILIARY_FUNCTION_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('auxiliary-function-input','보조 기능 해석 정책과 출생 정보를 확인해 주세요.');
 return projectAuxiliaryFunction(buildChartKnowledge({...input,target:undefined,policy:CHART_KNOWLEDGE_VERSION}),input);
}
// Internal: bundle belongs to the same request.
export function projectAuxiliaryFunction({saju,knowledge},input){
 const context=analyzeAuxiliaryContext({saju,birthBasis:input.birthBasis,convention:input.convention,policy:AUXILIARY_CONTEXT_VERSION});
 const u=knowledge.usefulRoleKnowledge;
 const restricted=context.status!=='diagnostic'||u.scope==='restricted'||knowledge.tenGodKnowledge.scope==='restricted';
 const base={version:AUXILIARY_FUNCTION_VERSION,status:context.status,context,judgmentStatus:knowledge.status,judgment:knowledge.judgment,scope:restricted?'restricted':u.scope,selectionAuthority:false,empiricallyValidated:false,limitations:['co-location-not-functional-efficacy','element-direction-not-actor-role','candidate-specific-evidence-not-merged','no-new-judgment-or-combined-score']};
 if(restricted)return {...base,roles:[],unresolvedRoleIds:[],links:[]};
 const actors=new Map(context.actors.map(a=>[a.id,a]));
 const roles=[],unresolvedRoleIds=[];
 for(const role of knowledge.tenGodKnowledge.tenGods.flatMap(t=>t.occurrences)){
  const a=actors.get(role.actorId);
  if(!a||a.stem!==role.stem||a.position!==role.position||a.layer!==role.layer||a.canonicalTenGod!==role.tenGod){unresolvedRoleIds.push(role.actorId);continue;}
  roles.push({...structuredClone(role),preferredAssistant:role.actorId===u.assistant?.preferredActorId,elementDirections:[...(u.elements.find(e=>e.element===a.element)?.directions??[])],effective:null});
 }
 const byId=new Map(roles.map(r=>[r.actorId,r]));
 const links=context.links.map(l=>({groupId:l.groupId,position:l.position,matchedRoleIds:l.actorIds.filter(id=>byId.has(id)),coLocatedRoleIds:l.coLocatedActorIds.filter(id=>byId.has(id)),effective:null}));
 return {...base,roles,unresolvedRoleIds,links};
}
