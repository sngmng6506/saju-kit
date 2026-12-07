import {getSaju} from '../../core/calendar.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../reference/reference-network-v1.js';
import {projectChartPairContacts} from './chart-pair-contacts-v1.js';
export const CHART_PAIR_NETWORK_VERSION='chart-pair-network-v1-preview';
const sides=['left','right'];
const edgeId=(from,to,type)=>JSON.stringify([from,to,type]);
export function analyzeChartPairNetwork(input){
 if(!input||input.policy!==CHART_PAIR_NETWORK_VERSION||sides.some(s=>!input[s]?.birth||!['verified-chart','provisional-chart'].includes(input[s].birthBasis)))throw new SajuError('chart-pair-input','두 명식의 출생 정보와 분석 정책을 확인해 주세요.');
 return projectChartPairNetwork(Object.fromEntries(sides.map(s=>[s,getSaju(input[s].birth)])),input);
}
export function projectChartPairNetwork(charts,input){
 const result=projectChartPairContacts(charts,input);
 const base={...result,version:CHART_PAIR_NETWORK_VERSION,limitations:[...result.limitations,'own-natal-network-preserved','cross-chart-rooting-not-inferred','cross-chart-locality-undefined','cross-chart-edge-not-effective-action']};
 if(result.status==='restricted')return {...base,network:null};
 const natal=Object.fromEntries(sides.map(side=>[side,analyzeReferenceNetwork({saju:charts[side],policy:REFERENCE_NETWORK_VERSION}).network]));
 // Native graphs are kept intact in their own namespaces. The overlay
 // projects identities only, without changing rooting or force evidence.
 const nodes=sides.flatMap(side=>natal[side].nodes.map(n=>({id:side+':'+n.id,side,nativeId:n.id,position:n.position,layer:n.layer,element:n.element,physicalSlot:side+':'+n.physicalSlot,actorIds:n.actorIds.map(id=>side+':'+id)})));
 const actorNode=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const contacts=new Map(result.contacts.pairs.map(p=>[JSON.stringify([p.left,p.right]),p.id]));
 const witnesses=new Map();
 for(const p of result.pairs){
  const l=actorNode.get(p.leftActorId),r=actorNode.get(p.rightActorId);
  const id=JSON.stringify([l,r]);
  if(!witnesses.has(id))witnesses.set(id,[]);
  witnesses.get(id).push(p.id);
 }
 const crossEdges=[];
 for(const l of nodes.filter(n=>n.side==='left'))for(const r of nodes.filter(n=>n.side==='right')){
  const relation=elementRelation(l.element,r.element);
  if(relation.type==='same')continue;
  const [from,to]=relation.direction==='left-to-right'?[l,r]:[r,l];
  crossEdges.push({id:edgeId(from.id,to.id,relation.type),from:from.id,to:to.id,type:relation.type,fromSide:from.side,toSide:to.side,contactId:contacts.get(JSON.stringify([l.position,r.position])),actorPairIds:witnesses.get(JSON.stringify([l.id,r.id]))??[],distance:null,local:null,effective:null});
 }
 const ownEdgeLinks=sides.flatMap(side=>natal[side].edges.map(e=>({id:edgeId(side+':'+e.from,side+':'+e.to,e.type),nativeId:e.id,side,from:side+':'+e.from,to:side+':'+e.to,type:e.type,local:e.local,distance:e.distance,effective:null})));
 const anchors=sides.flatMap(side=>natal[side].anchors.map(a=>{
  const nodeId=side+':'+a.nodeId;
  return {side,anchorId:side+':'+a.anchorId,nodeId,nativeAnchorId:a.anchorId,ownIncomingEdgeIds:ownEdgeLinks.filter(e=>e.to===nodeId).map(e=>e.id),ownOutgoingEdgeIds:ownEdgeLinks.filter(e=>e.from===nodeId).map(e=>e.id),crossIncomingEdgeIds:crossEdges.filter(e=>e.to===nodeId).map(e=>e.id),crossOutgoingEdgeIds:crossEdges.filter(e=>e.from===nodeId).map(e=>e.id),effectiveChange:null};
 }));
 const slots=sides.flatMap(side=>natal[side].slots.map(s=>({id:side+':'+s.id,side,nodeIds:s.nodeIds.map(id=>side+':'+id),independentSupplyConfirmed:null})));
 return {...base,network:{natal,nodes,slots,ownEdgeLinks,crossEdges,anchors}};
}
