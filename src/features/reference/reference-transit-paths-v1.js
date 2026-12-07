import {analyzeReferenceTransitNetwork,REFERENCE_TRANSIT_NETWORK_VERSION} from './reference-transit-network-v1.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_TRANSIT_PATHS_VERSION='reference-transit-paths-v1-preview';
const id=(...parts)=>JSON.stringify(parts);
export function projectReferenceTransitPaths(result){
 const g=result.network;
 const base={...result,version:REFERENCE_TRANSIT_PATHS_VERSION,limitations:[...result.limitations,'new-path-not-confirmed-rescue','existing-path-not-invalidated','layer-dependency-is-structural','no-temporal-locality-inference']};
 if(!g)return {...base,pathChanges:null};
 const nodes=new Map([...g.natal.nodes,...g.transitNodes].map(n=>[n.id,n]));
 const edges=[...g.natal.edges,...g.newEdges];
 const incoming=new Map([...nodes.keys()].map(n=>[n,edges.filter(e=>e.to===n)]));
 const find=(from,to,type)=>edges.find(e=>e.from===from&&e.to===to&&e.type===type);
 const natalPathIds=new Set(g.natal.paths.map(p=>p.id));
 const newPaths=[],anchorChanges=[];
 for(const anchor of g.natal.anchors){
  const target=anchor.nodeId;
  const threats=incoming.get(target).filter(e=>e.type==='control');
  const add=(kind,helper,threat,pathEdges)=>{
   if(new Set([helper,threat,target].map(n=>nodes.get(n).physicalSlot)).size!==3)return;
   const pathId=id(kind,helper,threat,target);
   const requiredTransitLayers=[...new Set([helper,threat,target].map(n=>nodes.get(n).transitLayer).filter(Boolean))].sort();
   if(!requiredTransitLayers.length||natalPathIds.has(pathId))return;
   newPaths.push({id:pathId,kind,helper,threat,target,edgeIds:pathEdges.map(e=>e.id),requiredTransitLayers,threatOrigin:nodes.get(threat).scope==='transit'||nodes.get(threat).transitLayer?'transit':'natal',local:null,effective:null});
  };
  for(const threatEdge of threats){
   const threat=threatEdge.from;
   for(const e of incoming.get(threat).filter(e=>e.type==='control'))add('protection',e.from,threat,[e,threatEdge]);
   for(const e of incoming.get(target).filter(e=>e.type==='generate')){
    const first=find(threat,e.from,'generate');
    if(first)add('mediation',e.from,threat,[first,e,threatEdge]);
   }
  }
  const paths=newPaths.filter(p=>p.target===target);
  anchorChanges.push({anchorId:anchor.anchorId,nodeId:target,existingPathIds:[...anchor.pathIds],existingThreatEdgeIds:threats.filter(e=>!e.requiredTransitLayers).map(e=>e.id),newThreatEdgeIds:threats.filter(e=>e.requiredTransitLayers).map(e=>e.id),newPathsForExistingThreatIds:paths.filter(p=>p.threatOrigin==='natal').map(p=>p.id),newPathsForNewThreatIds:paths.filter(p=>p.threatOrigin==='transit').map(p=>p.id),effectiveChange:null});
 }
 return {...base,pathChanges:{newPaths,anchorChanges,existingPathsInvalidated:null}};
}
export function analyzeReferenceTransitPaths(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_PATHS_VERSION)throw new SajuError('reference-transit-paths-policy','시간축 보호·통관 정책을 명시해 주세요.');
 return projectReferenceTransitPaths(analyzeReferenceTransitNetwork({...input,policy:REFERENCE_TRANSIT_NETWORK_VERSION}));
}
