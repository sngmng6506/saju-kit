import {getSaju} from '../../core/calendar.js';
import {analyzeFlowRecovery,FLOW_RECOVERY_VERSION} from './flow-recovery-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {projectReferenceTransitNetwork} from '../reference/reference-transit-network-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';

export const FLOW_TRANSIT_VERSION='flow-transit-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const dependency=sets=>{
 const minimal=minimalLayerSets(sets);
 return {minimalLayerSets:minimal,necessaryLayers:minimal.length?minimal[0].filter(l=>minimal.every(s=>s.includes(l))):[],jointOnly:minimal.length>0&&minimal.every(s=>s.length>1)};
};
// Keep this comparison at graph-node level; do not promote transit edges
// to the natal occurrence-force evidence used by V47-2 through V47-4.
export function projectFlowTransitFrame(network,selected,natalPaths){
 const g=network;
 const transitNodes=g.transitNodes.filter(n=>selected.includes(n.transitLayer));
 const nodes=[...g.natal.nodes,...transitNodes],byId=new Map(nodes.map(n=>[n.id,n]));
 const edges=[...g.natal.edges,...g.newEdges.filter(e=>byId.has(e.from)&&byId.has(e.to))];
 const outgoing=new Map(nodes.map(n=>[n.id,[]]));
 for(const e of edges)if(e.type==='generate')outgoing.get(e.from).push(e);
 const required=ids=>unique(ids.map(id=>byId.get(id).transitLayer).filter(Boolean)).sort();
 const newPaths=[];
 for(const n of nodes){
 function extend(ids,es,slots){
 if(es.length>=2&&required(ids).length)newPaths.push({id:key(ids),nodeIds:ids,edgeIds:es,requiredTransitLayers:required(ids),actualFlow:null});
 if(es.length===4)return;
 for(const e of outgoing.get(ids.at(-1))){
 const next=byId.get(e.to);if(slots.has(next.physicalSlot))continue;
 extend([...ids,next.id],[...es,e.id],new Set([...slots,next.physicalSlot]));
 }
 }
 extend([n.id],[],new Set([n.physicalSlot]));
 }
 const families=new Map();
 const add=(p,isNatal)=>{
 const id=key([p.nodeIds[0],p.nodeIds.at(-1)]);
 if(!families.has(id))families.set(id,{id,sourceNodeId:p.nodeIds[0],targetNodeId:p.nodeIds.at(-1),natal:[],added:[]});
 families.get(id)[isNatal?'natal':'added'].push(p);
 };
 for(const p of natalPaths)add(p,true);
 for(const p of newPaths)add(p,false);
 const endpointChanges=[...families.values()].filter(f=>f.added.length).map(f=>{
 const oldMandatory=f.natal.length?f.natal[0].nodeIds.slice(1,-1).filter(id=>f.natal.every(p=>p.nodeIds.slice(1,-1).includes(id))):[];
 return {id:f.id,sourceNodeId:f.sourceNodeId,targetNodeId:f.targetNodeId,natalPathIds:f.natal.map(p=>p.id),newPathIds:f.added.map(p=>p.id),
 newConnection:!f.natal.length,previousMandatoryNodeIds:oldMandatory,
 bypasses:oldMandatory.map(nodeId=>({nodeId,pathIds:f.added.filter(p=>!p.nodeIds.includes(nodeId)).map(p=>p.id),...dependency(f.added.filter(p=>!p.nodeIds.includes(nodeId)).map(p=>p.requiredTransitLayers))})).filter(b=>b.pathIds.length),
 ...dependency(f.added.map(p=>p.requiredTransitLayers)),actualFlow:null};
 });
 const control=edges.filter(e=>e.type==='control');
 const pathIndex=paths=>{const m=new Map();for(const p of paths)for(const id of p.nodeIds){if(!m.has(id))m.set(id,[]);m.get(id).push(p.id);}return m;};
 const natalByNode=pathIndex(natalPaths),newByNode=pathIndex(newPaths);
 const pressures=control.filter(e=>required([e.from,e.to]).length).map(e=>({id:e.id,from:e.from,to:e.to,requiredTransitLayers:required([e.from,e.to]),natalPathIds:natalByNode.get(e.to)??[],newPathIds:newByNode.get(e.to)??[],actualObstruction:null}));
 const remedies=[];
 const incoming=new Map(nodes.map(n=>[n.id,edges.filter(e=>e.to===n.id)]));
 const byEdge=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e]));
 for(const p of control){
 if(!natalByNode.has(p.to)&&!newByNode.has(p.to))continue;
 const add=(kind,h,es)=>{
 const ids=[p.from,p.to,h];if(new Set(ids.map(id=>byId.get(id).physicalSlot)).size!==3)return;
 const layers=required(ids);if(!layers.length)return;
 remedies.push({id:key([kind,h,p.from,p.to]),kind,helperNodeId:h,pressureEdgeId:p.id,edgeIds:es.map(e=>e.id),requiredTransitLayers:layers,actualRecovery:null});
 };
 for(const e of incoming.get(p.from).filter(e=>e.type==='control'))add('protection',e.from,[e,p]);
 for(const e of incoming.get(p.to).filter(e=>e.type==='generate')){
 const first=byEdge.get(key([p.from,e.from,'generate']));if(first)add('mediation',e.from,[first,e,p]);
 }
 }
 return {transitNodes,edges:edges.filter(e=>required([e.from,e.to]).length),newPaths,endpointChanges,pressures,remedies,actualImpact:null};
}
export function analyzeFlowTransit(input){
 if(!input||input.policy!==FLOW_TRANSIT_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('flow-transit-input','유통 운세 정책을 확인해 주세요.');
 const temporal=analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION});
 const {targets,transitLayers,gender,...natalInput}=input;
 const base=analyzeFlowRecovery({...natalInput,policy:FLOW_RECOVERY_VERSION});
 const chart=getSaju(input.birth);
 const natalEvidence=base.base.base.base.base;
 const natalGraph={nodes:natalEvidence.flow.nodes.map(n=>({...n,physicalSlot:n.slot})),edges:natalEvidence.flow.edges,anchors:[]};
 const natalPaths=natalEvidence.flow.chains.map(p=>({id:p.id,nodeIds:p.nodeIds,edgeIds:p.edgeIds,requiredTransitLayers:[]}));
 const frames=temporal.frames.map(f=>{
 const meta={target:f.target,status:f.status,missingLayers:f.missingLayers,availableLayers:f.layers.filter(l=>l.pillar).map(l=>l.id)};
 const empty={...meta,transitNodes:[],edges:[],newPaths:[],endpointChanges:[],pressures:[],remedies:[],actualImpact:null};
 if(temporal.status==='restricted'||f.status==='unavailable')return empty;
 const g=projectReferenceTransitNetwork(chart,{...input,target:f.target},natalGraph).network;
 if(!g)return empty;
 return {...meta,...projectFlowTransitFrame(g,meta.availableLayers,natalPaths)};
 });
 return {version:FLOW_TRANSIT_VERSION,convention:base.convention,status:temporal.status,completeHour:temporal.completeHour,transitLayers:temporal.transitLayers,base,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['graph-node-comparison-not-literal-transit-force','natal-paths-preserved','new-path-not-effective-flow','bypass-not-bottleneck-removal','selected-available-layer-dependency-only','transit-locality-unresolved','sampled-not-continuous','no-event-or-useful-element-selection']};
}
