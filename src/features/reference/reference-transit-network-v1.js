import {getSaju} from '../../core/calendar.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from './reference-network-v1.js';
import {projectReferenceTransit} from './reference-transit-v1.js';
export const REFERENCE_TRANSIT_NETWORK_VERSION='reference-transit-network-v1-preview';
const edgeId=e=>JSON.stringify([e.from,e.to,e.type]);
export function analyzeReferenceTransitNetwork(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_NETWORK_VERSION||!input.birth)throw new SajuError('reference-transit-network-policy','시간축 관계망 정책과 출생 정보를 확인해 주세요.');
 return projectReferenceTransitNetwork(getSaju(input.birth),input);
}
// Request-local natal graph may be reused across explicit temporal samples.
export function projectReferenceTransitNetwork(chart,input,preparedNetwork=null){
 const temporal=projectReferenceTransit(chart,input);
 const base={...temporal,version:REFERENCE_TRANSIT_NETWORK_VERSION,limitations:[...temporal.limitations,'natal-graph-preserved','transit-locality-unresolved','no-independent-transit-supply','new-edge-not-effective-change']};
 if(temporal.status==='unavailable')return {...base,network:null};
 const natal=preparedNetwork??analyzeReferenceNetwork({saju:chart,policy:REFERENCE_NETWORK_VERSION}).network;
 const arrivals=new Map();
 for(const a of temporal.arrivals){
  const layer=a.layer==='visible'?'stem':'branch';
  const slot='transit:'+a.transitLayer+':'+layer;
  const id=layer==='stem'?slot:slot+':'+a.element;
  if(!arrivals.has(id))arrivals.set(id,{id,scope:'transit',transitLayer:a.transitLayer,layer,element:a.element,physicalSlot:slot,actorIds:[]});
  arrivals.get(id).actorIds.push(a.id);
 }
 const transitNodes=[...arrivals.values()],nodes=[...natal.nodes.map(n=>({...n,scope:'natal'})),...transitNodes];
 const edges=[];
 for(const a of nodes)for(const b of nodes){
  if(a.scope==='natal'&&b.scope==='natal'||a.physicalSlot===b.physicalSlot)continue;
  const r=elementRelation(a.element,b.element);
  if(r.direction!=='left-to-right')continue;
  const requiredTransitLayers=[...new Set([a.transitLayer,b.transitLayer].filter(Boolean))].sort();
  const e={from:a.id,to:b.id,type:r.type,requiredTransitLayers,scope:a.scope===b.scope?'transit-transit':'natal-transit',distance:null,local:null,effective:null};
  edges.push({...e,id:edgeId(e)});
 }
 const anchorChanges=natal.anchors.map(a=>({...a,newIncomingEdgeIds:edges.filter(e=>e.to===a.nodeId).map(e=>e.id),newOutgoingEdgeIds:edges.filter(e=>e.from===a.nodeId).map(e=>e.id),effectiveChange:null}));
 const slots=[...new Set(transitNodes.map(n=>n.physicalSlot))].map(id=>({id,nodeIds:transitNodes.filter(n=>n.physicalSlot===id).map(n=>n.id),independentSupplyConfirmed:null}));
 return {...base,network:{natal,transitNodes,transitSlots:slots,newEdges:edges,anchorChanges}};
}
