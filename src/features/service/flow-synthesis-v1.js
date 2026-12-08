import {analyzeFlowRecovery,FLOW_RECOVERY_VERSION} from './flow-recovery-v1.js';
import {analyzeFlowTransit,FLOW_TRANSIT_VERSION} from './flow-transit-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';

export const FLOW_SYNTHESIS_VERSION='flow-synthesis-v1-preview';
const unique=xs=>[...new Set(xs)];
const byId=xs=>new Map(xs.map(x=>[x.id,x]));
function index(xs,fn){
 const m=new Map();
 for(const x of xs)for(const k of unique(fn(x))){
 if(!m.has(k))m.set(k,[]);
 m.get(k).push(x);
 }
 return m;
}
function natalRows(natal){
 const conflict=natal.base,bottleneck=conflict.base,orientation=bottleneck.base;
 const paths=byId(orientation.paths),contacts=index(conflict.contacts,c=>[c.witnessId]);
 const alternatives=index(natal.alternatives,a=>[a.threatId]),endpoints=index(bottleneck.endpoints,e=>e.witnessIds);
 return bottleneck.paths.flatMap(p=>p.witnesses.map(w=>{
 const endpoint=endpoints.get(w.id)[0],c=contacts.get(w.id)??[],pressureIds=unique(c.map(x=>x.pressureId));
 const remedies=pressureIds.flatMap(id=>alternatives.get(id)??[]),path=paths.get(p.pathId);
 return {id:w.id,pathId:p.pathId,endpointId:endpoint.id,actorIds:w.actorIds,nodeIds:path.nodeIds,
 mandatoryInteriorActorIds:endpoint.mandatoryInteriorActorIds,pressureIds,contactIds:c.map(x=>x.id),remedyIds:unique(remedies.map(x=>x.id)),
 contextActorIds:unique([...c.map(x=>x.sourceActorId),...remedies.map(x=>x.helperId)]),
 dayRole:path.dayRole,orientation:path.orientation,scope:'natal-occurrence',independentEvidence:false,actualFlow:null};
 }));
}
export function analyzeFlowSynthesis(input){
 if(!input||input.policy!==FLOW_SYNTHESIS_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION||input.target!==undefined)throw new SajuError('flow-synthesis-input','전역 유통 종합 정책을 확인해 주세요.');
 const temporal=input.targets!==undefined?analyzeFlowTransit({...input,policy:FLOW_TRANSIT_VERSION}):null;
 const natal=temporal?.base??analyzeFlowRecovery({...input,policy:FLOW_RECOVERY_VERSION});
 const {base:discard,...transit}=temporal??{};
 return {version:FLOW_SYNTHESIS_VERSION,convention:natal.convention,status:temporal?.status??natal.status,natal,transit:temporal?transit:null,natalRows:natalRows(natal),
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['natal-occurrence-and-transit-graph-distinct','context-not-direct-path-participation','shared-evidence-not-independent','no-effective-flow-or-classical-pattern-adjudication','no-fortune-or-event-prediction']};
}
export function selectFlowEvidence(result,query={}){
 const bad=()=>new SajuError('flow-synthesis-query','전역 유통 근거 조회 조건을 확인해 주세요.');
 if(result?.version!==FLOW_SYNTHESIS_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['frameIndex','position','actorId','nodeId','endpointId','dayRole','transitLayer'].includes(k)))throw bad();
 const {frameIndex,position,actorId,nodeId,endpointId,dayRole,transitLayer}=query;
 if(position!==undefined&&!['year','month','day','hour'].includes(position)||dayRole!==undefined&&!['source','sink','intermediate','outside'].includes(dayRole)||[actorId,nodeId,endpointId].some(v=>v!==undefined&&(typeof v!=='string'||!v.length))||transitLayer!==undefined&&!['daeun','seun','wolun','ilun'].includes(transitLayer))throw bad();
 const isTransit=frameIndex!==undefined;
 if(isTransit&&(!Number.isInteger(frameIndex)||!result.transit||frameIndex<0||frameIndex>=result.transit.frames.length)||!isTransit&&transitLayer!==undefined||isTransit&&actorId!==undefined)throw bad();
 const natal=result.natal,conflict=natal.base,bottleneck=conflict.base,orientation=bottleneck.base,e=orientation.base;
 const nodes=byId(e.flow.nodes);
 const matchNode=ids=>(nodeId===undefined||ids.includes(nodeId))&&(position===undefined||ids.some(id=>nodes.get(id)?.position===position));
 const role=ids=>{const i=ids.indexOf('day:stem');return i<0?'outside':i===0?'source':i===ids.length-1?'sink':'intermediate';};
 const flags={selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:result.limitations};
 if(!isTransit){
 const rows=result.natalRows.filter(r=>matchNode(r.nodeIds)&&(actorId===undefined||r.actorIds.includes(actorId))&&(endpointId===undefined||r.endpointId===endpointId)&&(dayRole===undefined||r.dayRole===dayRole));
 const ids=field=>new Set(rows.flatMap(r=>r[field]));
 const pick=(xs,field)=>{const selected=ids(field);return xs.filter(x=>selected.has(x.id));};
 const pathIds=ids('pathId'),witnessIds=ids('id'),actorIds=new Set(rows.flatMap(r=>[...r.actorIds,...r.contextActorIds]));
 const paths=orientation.paths.filter(p=>pathIds.has(p.id)),witnesses=bottleneck.paths.flatMap(p=>p.witnesses.filter(w=>witnessIds.has(w.id)));
 const endpointIds=ids('endpointId');
 const endpoints=bottleneck.endpoints.filter(e=>endpointIds.has(e.id)).map(e=>({id:e.id,sourceActorId:e.sourceActorId,targetActorId:e.targetActorId,selectedWitnessIds:e.witnessIds.filter(id=>witnessIds.has(id)),totalObservedWitnessCount:e.witnessIds.length,mandatoryInteriorActorIds:e.mandatoryInteriorActorIds,actualFlow:null}));
 const pressures=pick(conflict.pressures,'pressureIds').map(p=>({id:p.id,graphEdgeId:p.graphEdgeId,sourceActorId:p.sourceActorId,targetActorId:p.targetActorId,screen:p.screen,blockers:p.blockers,actualObstruction:null}));
 const remedies=pick(natal.alternatives,'remedyIds'),contacts=pick(conflict.contacts,'contactIds');
 const edgeIds=new Set([...witnesses.flatMap(w=>w.edgeIds),...pressures.map(p=>p.id),...remedies.flatMap(a=>a.edgeIds)]);
 const occurrenceEdges=e.edgeEvidence.flatMap(x=>x.alternatives.filter(a=>edgeIds.has(a.id)).map(a=>({...a,graphEdgeId:x.edgeId})));
 const graphIds=new Set([...paths.flatMap(p=>p.edgeIds),...occurrenceEdges.map(x=>x.graphEdgeId)]);
 const graphEdges=e.flow.edges.filter(x=>graphIds.has(x.id));
 const nodeIds=new Set([...paths.flatMap(p=>p.nodeIds),...graphEdges.flatMap(x=>[x.from,x.to])]);
 return structuredClone({version:FLOW_SYNTHESIS_VERSION,status:natal.status,scope:'natal-occurrence',query,rows,paths,witnesses,endpoints,pressures,contacts,remedies,evidence:{nodes:e.flow.nodes.filter(n=>nodeIds.has(n.id)),actors:e.occurrences.filter(a=>actorIds.has(a.id)),graphEdges,occurrenceEdges},...flags});
 }
 const f=result.transit.frames[frameIndex],endpointByPath=index(f.endpointChanges,x=>x.newPathIds);
 const paths=f.newPaths.filter(p=>matchNode(p.nodeIds)&&(endpointId===undefined||(endpointByPath.get(p.id)??[]).some(x=>x.id===endpointId))&&(dayRole===undefined||role(p.nodeIds)===dayRole)&&(transitLayer===undefined||p.requiredTransitLayers.includes(transitLayer)));
 const pathIds=new Set(paths.map(p=>p.id)),pathNodes=new Set(paths.flatMap(p=>p.nodeIds));
 const pathById=byId(paths);
 const dependency=ids=>{
 const minimal=minimalLayerSets(ids.map(id=>pathById.get(id).requiredTransitLayers));
 return {minimalLayerSets:minimal,necessaryLayers:minimal.length?minimal[0].filter(l=>minimal.every(s=>s.includes(l))):[],jointOnly:minimal.length>0&&minimal.every(s=>s.length>1)};
 };
 const endpoints=f.endpointChanges.flatMap(x=>{
 const selectedPathIds=x.newPathIds.filter(id=>pathIds.has(id));
 if(!selectedPathIds.length)return [];
 const bypasses=x.bypasses.flatMap(b=>{
 const pathIds=b.pathIds.filter(id=>pathById.has(id));
 return pathIds.length?[{nodeId:b.nodeId,pathIds,...dependency(pathIds)}]:[];
 });
 return [{id:x.id,sourceNodeId:x.sourceNodeId,targetNodeId:x.targetNodeId,selectedPathIds,previousMandatoryNodeIds:x.previousMandatoryNodeIds,newConnection:x.newConnection,totalNewPathCount:x.newPathIds.length,...dependency(selectedPathIds),bypasses}];
 });
 const pressures=f.pressures.filter(p=>pathNodes.has(p.to)).map(p=>({...p,newPathIds:p.newPathIds.filter(id=>pathIds.has(id))}));
 const graphEdges=[...e.flow.edges,...f.edges],edgeMap=byId(graphEdges);
 const remedies=f.remedies.filter(a=>pathNodes.has(edgeMap.get(a.pressureEdgeId)?.to));
 const edgeIds=new Set([...paths.flatMap(p=>p.edgeIds),...pressures.map(p=>p.id),...remedies.flatMap(a=>a.edgeIds)]);
 const selectedEdges=graphEdges.filter(x=>edgeIds.has(x.id)),nodeIds=new Set([...pathNodes,...selectedEdges.flatMap(x=>[x.from,x.to])]);
 return structuredClone({version:FLOW_SYNTHESIS_VERSION,status:f.status,scope:'transit-graph',query,target:f.target,missingLayers:f.missingLayers,paths,endpoints,pressures,remedies,evidence:{nodes:[...e.flow.nodes,...f.transitNodes].filter(n=>nodeIds.has(n.id)),graphEdges:selectedEdges},...flags});
}
