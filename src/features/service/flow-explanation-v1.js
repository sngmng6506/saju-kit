import {SajuError} from '../../core/error.js';
import {analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION} from './unified-explanation-v1.js';
import {summarizeWholeChartFlow} from './whole-chart-flow-summary-v1.js';
export const FLOW_EXPLANATION_VERSION='flow-explanation-v1-preview';
// Explicitly separate co-participation from a matched directed relation.
// Native judgment and effective states never change.
export function analyzeFlowExplanation(input){
 if(!input||input.policy!==FLOW_EXPLANATION_VERSION||!input.birth||input.target!==undefined||input.targets!==undefined)throw new SajuError('flow-explanation-input','원국 유통 해설 정책과 출생 정보를 확인해 주세요.');
 const {policy,...options}=input;
 const unified=analyzeUnifiedExplanation({...options,policy:UNIFIED_EXPLANATION_VERSION});
 const packet=unified.natal.packet;
 const flow=summarizeWholeChartFlow({saju:{pillars:unified.chart.pillars},birthBasis:packet.status==='restricted'?'provisional-chart':input.birthBasis});
 const base={version:FLOW_EXPLANATION_VERSION,status:packet.status,sourceVersion:UNIFIED_EXPLANATION_VERSION,unified,flow,selectionAuthority:false,effectiveFlow:null,limitations:['actor-overlap-not-functional-support','edge-co-participation-not-native-witness-equivalence','element-match-not-useful-actor-selection','day-focused-representative-paths-only','no-new-judgment','restricted-packet-no-flow']};
 if(packet.status==='restricted')return {...base,routeLinks:[],usefulContext:null,palaceContext:[]};
 const actors=new Map(flow.occurrences.map(a=>[a.id,a]));
 const native=new Map(flow.edges.flatMap(e=>e.alternatives.map(a=>[a.id,{...a,kind:e.type}])));
 const reps=flow.groups.flatMap((g,i)=>g.representatives.map((a,j)=>({groupIndex:i,representativeIndex:j,actorIds:[...new Set(a.occurrenceEdgeIds.flatMap(id=>{const e=native.get(id);return [e.from,e.to];}))]})));
 const routeLinks=packet.routes.map(r=>{
  const roles=Object.entries(r.participants??{}).map(([role,a])=>({role,actorId:a?.id??null,bound:actors.has(a?.id)}));
  const bound=new Set(roles.filter(a=>a.bound).map(a=>a.actorId));
  const representativeRefs=reps.flatMap(({groupIndex,representativeIndex,actorIds})=>{const sharedActorIds=actorIds.filter(id=>bound.has(id));return sharedActorIds.length?[{groupIndex,representativeIndex,sharedActorIds}]:[];});
  const pressureRefs=flow.pressureReviews.flatMap((p,index)=>{const occurrenceEdgeIds=p.threatAlternatives.filter(id=>{const e=native.get(id);return bound.has(e.from)&&bound.has(e.to);});return occurrenceEdgeIds.length?[{index,occurrenceEdgeIds}]:[];});
  return {routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,roles,representativeRefs,pressureRefs,scope:'participant-context-only',effective:null};
 });
 const j=packet.judgment,u=j.useful,a=j.assistant;
 const usefulElements=[...new Set([...(u?.candidateElements??[]),...(u?.element?[u.element]:[])])];
 const elementByNode=new Map(flow.nodes.map(n=>[n.id,n.element]));
 const usefulContext={nativeUseful:structuredClone(u),nativeAssistant:structuredClone(a),elementMatchedActorIds:flow.occurrences.filter(o=>usefulElements.includes(elementByNode.get(o.nodeId))).map(o=>o.id),preferredAssistantObserved:a?.preferredActorId?actors.has(a.preferredActorId):null,specialFamily:j.formation.family,actualSupport:null};
 const palaceContext=['year','month','day','hour'].map(position=>{
  const ids=new Set(flow.nodes.filter(n=>n.position===position).map(n=>n.id));
  const actorIds=flow.occurrences.filter(a=>ids.has(a.nodeId)).map(a=>a.id);
  const selected=new Set(actorIds);
  return {position,available:unified.chart.pillars[position]!==null,actorIds,routeIds:routeLinks.filter(r=>r.roles.some(a=>selected.has(a.actorId))).map(r=>r.routeId),representativeRefs:reps.filter(r=>r.actorIds.some(id=>selected.has(id))).map(({groupIndex,representativeIndex})=>({groupIndex,representativeIndex})),effective:null};
 });
 return {...base,routeLinks,usefulContext,palaceContext};
}
