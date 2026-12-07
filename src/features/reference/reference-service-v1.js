import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from './reference-network-v1.js';
import {projectReferenceReading} from './reference-reading-v1.js';
import {projectReferenceKinship} from './reference-kinship-v1.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_SERVICE_VERSION='reference-service-v1-preview';
const positions=['year','month','day','hour'];
export function projectReferenceService(saju,{birthBasis,detail='summary',referencePositions=positions,convention}={}){
 if(!['verified-chart','provisional-chart'].includes(birthBasis)||!['summary','full'].includes(detail))throw new SajuError('reference-service-input','다중 관점 분석 범위와 출생 근거를 확인해 주세요.');
 if(!Array.isArray(referencePositions)||!referencePositions.length||new Set(referencePositions).size!==referencePositions.length||referencePositions.some(x=>!positions.includes(x)))throw new SajuError('reference-positions','기준 천간 위치를 확인해 주세요.');
 if(convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const n=analyzeReferenceNetwork({saju,policy:REFERENCE_NETWORK_VERSION});
 const reading=projectReferenceReading(n);
 const base={version:REFERENCE_SERVICE_VERSION,detail,status:birthBasis==='provisional-chart'?'restricted':n.completeHour?'diagnostic':'partial',completeHour:n.completeHour,canonicalReference:'day',selectedPositions:[...referencePositions],selectionAuthority:false,empiricallyValidated:false,limitations:[...new Set([...n.limitations,...reading.limitations,'summary-is-a-projection-not-new-inference','natal-only'])]};
 if(base.status==='restricted')return {...base,actors:[],sources:reading.sources,views:[],graph:null,comparisons:[],kinship:null,full:null};
 const views=reading.views.filter(v=>referencePositions.includes(v.position));
 const selected=new Set(views.filter(v=>v.available).map(v=>v.anchorId));
 const pathIds=new Set(views.flatMap(v=>v.observations?.pathIds??[]));
 const paths=n.network.paths.filter(p=>pathIds.has(p.id));
 const edgeIds=new Set([...views.flatMap(v=>[...(v.observations?.incomingEdgeIds??[]),...(v.observations?.outgoingEdgeIds??[])]),...paths.flatMap(p=>p.edgeIds)]);
 const graph={nodes:n.network.nodes.map(({id,position,layer,element,actorIds,physicalSlot})=>({id,position,layer,element,actorIds,physicalSlot})),edges:n.network.edges.filter(e=>edgeIds.has(e.id)),paths,sharedRoots:n.network.sharedRoots.filter(r=>r.uses.some(u=>selected.has(u.anchorId)))};
 const kinship=convention===undefined?null:projectReferenceKinship(n,{saju,birthBasis,convention});
 // Summary omits duplicated full force evidence; kinship is independently
 // self-contained when explicitly requested. Full retains all four anchors.
 return {...base,actors:n.actors,sources:reading.sources,views,graph,comparisons:n.forceEvidence.comparisons.filter(c=>selected.has(c.left)&&selected.has(c.right)),kinship,full:detail==='full'?n:null};
}
