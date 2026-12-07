import {getSaju} from '../../core/calendar.js';
import {elementRelation} from '../../core/elements.js';
import {tenGodForStem} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';
import {analyzeKinship} from '../kinship/kinship-v1.js';
import {analyzeKinshipSourceContrasts} from '../kinship/kinship-source-contrasts-v1.js';
import {analyzeReferenceTransitJoint,REFERENCE_TRANSIT_JOINT_VERSION} from './reference-transit-joint-v1.js';
export const REFERENCE_TRANSIT_KINSHIP_VERSION='reference-transit-kinship-v1-preview';
const actorId=a=>a.layer==='visible'?'visible:'+a.position:'hidden:'+a.position+':'+a.stem;
export function projectReferenceTransitKinship(result,{saju,birthBasis,convention}){
 const base={convention:convention??null,status:result.status==='unavailable'?'restricted':convention===undefined?'convention-required':result.status,sources:[],views:[],actualFamily:null,actualEvents:null,relationshipQuality:null,selectionAuthority:false,empiricallyValidated:false,limitations:['natal-source-assignment-retained','arrival-match-not-person-or-event','alternative-not-activated','palace-contact-not-effective-change']};
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw new SajuError('reference-transit-kinship-basis','출생 근거를 명시해 주세요.');
 if(convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 if(base.status==='restricted'||base.status==='convention-required')return base;
 const sources=[];
 if(convention==='classical-male-chart')sources.push(analyzeKinship({saju,birthBasis,convention,policy:'ziping-kinship-relative-v1'}));
 sources.push(analyzeKinshipSourceContrasts({saju,birthBasis,convention}));
 const g=result.network,actors=new Map(result.actors.map(a=>[a.id,a])),nodeByActor=new Map([...g.natal.nodes,...g.transitNodes].flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const arrivals=result.arrivals;
 const views=sources.map(s=>{
  const sourceId=s.policy??s.version,bySource=new Map(s.actors.map(a=>[a.id,actorId(a)]));
  const project=(row,scope,i)=>{
   const nativeIds=row.actorIds===null?null:(row.actorIds??[...row.visibleIds,...row.hiddenIds]);
   const natalActorIds=nativeIds?.map(id=>bySource.get(id))??null;
   const matches=row.targetStems===null?null:arrivals.filter(a=>row.targetStems.includes(a.stem));
   const palacePositions=s.palaces.filter(p=>(p.roleIds??p.roles).includes(row.role)).map(p=>p.position);
   const natalNodes=new Set((natalActorIds??[]).map(id=>nodeByActor.get(id)));
   const palaceNodes=new Set(g.natal.nodes.filter(n=>palacePositions.includes(n.position)).map(n=>n.id));
   const contacts=result.pairs.filter(p=>palacePositions.includes(p.right)).map(p=>p.id);
   return {id:JSON.stringify([sourceId,scope,i]),role:row.role,scope,clause:row.sourceRef?.clause??row.starPolicy,sourceScope:row.scope??null,condition:row.condition??null,selected:null,natalObserved:row.observed,targetStems:structuredClone(row.targetStems),targetTenGods:structuredClone(row.targetTenGods),natalActorIds,arrivalIds:matches?.map(a=>a.id)??null,palacePositions,palaceContactIds:contacts,arrivalRelations:scope==='primary'?arrivals.flatMap(a=>(natalActorIds??[]).map(id=>{
    const n=actors.get(id),from=nodeByActor.get(a.id),to=nodeByActor.get(id);
    return {arrivalId:a.id,natalActorId:id,relativeTenGod:tenGodForStem(n.stem,a.stem),elementRelation:elementRelation(n.element,a.element),graphEdgeIds:g.newEdges.filter(e=>(e.from===from&&e.to===to)||(e.from===to&&e.to===from)).map(e=>e.id),effective:null};
   })):[],rolePathIds:scope==='primary'?result.pathChanges.newPaths.filter(p=>natalNodes.has(p.target)||natalNodes.has(p.threat)||natalNodes.has(p.helper)).map(p=>p.id):[],palacePathIds:scope==='primary'?result.pathChanges.newPaths.filter(p=>palaceNodes.has(p.target)).map(p=>p.id):[],effective:null};
  };
  const primary=(s.roles??s.primary).map((r,i)=>project(r,'primary',i));
  const alternatives=(s.alternatives??[]).map((r,i)=>project(r,'alternative',i));
  const sharedArrivals=arrivals.flatMap(a=>{const roleIds=primary.filter(r=>r.arrivalIds?.includes(a.id)).map(r=>r.id);return roleIds.length>1?[{arrivalId:a.id,roleIds,independentPersonConfirmed:null}]:[];});
  return {sourceId,primary,alternatives,sharedArrivals,palaces:s.palaces.map(p=>({position:p.position,roles:[...(p.roleIds??p.roles)],available:p.available,contactIds:result.pairs.filter(x=>x.right===p.position).map(x=>x.id),effective:null}))};
 });
 return {...base,sources:sources.map(s=>({id:s.policy??s.version,source:s.source??'sanming-six-kin',convention:s.convention})),views};
}
export function analyzeReferenceTransitKinship(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_KINSHIP_VERSION)throw new SajuError('reference-transit-kinship-policy','시간축 육친 정책을 명시해 주세요.');
 const r=analyzeReferenceTransitJoint({...input,policy:REFERENCE_TRANSIT_JOINT_VERSION});
 return {...r,version:REFERENCE_TRANSIT_KINSHIP_VERSION,kinship:projectReferenceTransitKinship(r,{saju:getSaju(input.birth),birthBasis:input.birthBasis,convention:input.convention})};
}
