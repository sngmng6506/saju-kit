import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceTransitJoint,REFERENCE_TRANSIT_JOINT_VERSION} from './reference-transit-joint-v1.js';
import {projectReferenceTransitKinship} from './reference-transit-kinship-v1.js';
export const REFERENCE_TRANSIT_SERVICE_VERSION='reference-transit-service-v1-preview';
const positions=['year','month','day','hour'];
export function analyzeReferenceTransitService(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_SERVICE_VERSION||!input.birth)throw new SajuError('reference-transit-service-input','시간축 서비스 정책과 출생 정보를 확인해 주세요.');
 const selected=input.referencePositions??positions,detail=input.referenceDetail??'summary';
 if(!['summary','full'].includes(detail)||!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(p=>!positions.includes(p)))throw new SajuError('reference-transit-service-options','시간축 분석 범위를 확인해 주세요.');
 if(input.convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(input.convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const r=analyzeReferenceTransitJoint({...input,policy:REFERENCE_TRANSIT_JOINT_VERSION});
 const base={version:REFERENCE_TRANSIT_SERVICE_VERSION,detail,status:r.status,completeHour:r.completeHour,calendar:r.calendar,daeun:r.daeun,canonicalReference:'day',referencePositions:[...selected],selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:[...r.limitations,'summary-omits-scenario-enumeration','kinship-and-branch-groups-not-anchor-filtered']};
 if(!r.network)return {...base,actors:[],arrivals:[],references:[],pairs:[],graph:null,groups:[],families:[],kinship:null,full:null};
 const g=r.network,references=r.references.filter(a=>selected.includes(a.position)),anchors=new Set(references.filter(a=>a.available).map(a=>a.anchorId));
 const changes=r.pathChanges.anchorChanges.filter(a=>anchors.has(a.anchorId)),targetNodes=new Set(changes.map(a=>a.nodeId));
 const kinship=input.convention===undefined?null:projectReferenceTransitKinship(r,{saju:getSaju(input.birth),birthBasis:input.birthBasis,convention:input.convention});
 const pathIds=new Set(changes.flatMap(a=>[...a.existingPathIds,...a.newPathsForExistingThreatIds,...a.newPathsForNewThreatIds]));
 const edgeIds=new Set(changes.flatMap(a=>[...a.existingThreatEdgeIds,...a.newThreatEdgeIds]));
 for(const a of g.anchorChanges.filter(a=>anchors.has(a.anchorId)))for(const id of [...a.newIncomingEdgeIds,...a.newOutgoingEdgeIds])edgeIds.add(id);
 const pairIds=new Set(references.flatMap(a=>a.pairIds));
 for(const v of kinship?.views??[]){
  for(const p of v.palaces)for(const id of p.contactIds)pairIds.add(id);
  for(const role of [...v.primary,...v.alternatives]){
   for(const id of [...role.rolePathIds,...role.palacePathIds])pathIds.add(id);
   for(const id of role.palaceContactIds)pairIds.add(id);
   for(const rel of role.arrivalRelations)for(const id of rel.graphEdgeIds)edgeIds.add(id);
  }
 }
 const families=r.joint.pathFamilies.filter(f=>targetNodes.has(f.target));
 for(const f of families)for(const id of f.pathIds)pathIds.add(id);
 const paths=[...g.natal.paths,...r.pathChanges.newPaths].filter(p=>pathIds.has(p.id));
 for(const p of paths)for(const id of p.edgeIds)edgeIds.add(id);
 return {...base,actors:r.actors,arrivals:r.arrivals,references,pairs:r.pairs.filter(p=>pairIds.has(p.id)),graph:{nodes:[...g.natal.nodes,...g.transitNodes],edges:[...g.natal.edges,...g.newEdges].filter(e=>edgeIds.has(e.id)),paths,anchorChanges:changes},groups:r.joint.groups,families,kinship,full:detail==='full'?r:null};
}
