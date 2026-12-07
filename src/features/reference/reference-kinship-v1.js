import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from './reference-network-v1.js';
import {analyzeKinship} from '../kinship/kinship-v1.js';
import {analyzeKinshipSourceContrasts} from '../kinship/kinship-source-contrasts-v1.js';
import {tenGodForStem} from '../../core/natal.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_KINSHIP_VERSION='reference-kinship-v1-preview';
const actorId=a=>a.layer==='visible'?'visible:'+a.position:'hidden:'+a.position+':'+a.stem;
export function analyzeReferenceKinship({saju,policy,birthBasis,convention}={}){
 if(policy!==REFERENCE_KINSHIP_VERSION||!['verified-chart','provisional-chart'].includes(birthBasis))throw new SajuError('reference-kinship-policy','다중 관점 육친 정책과 출생 근거를 명시해 주세요.');
 if(convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const n=analyzeReferenceNetwork({saju,policy:REFERENCE_NETWORK_VERSION});
 return projectReferenceKinship(n,{saju,birthBasis,convention});
}
// Internal request-local projection. Source alternatives are never activated.
export function projectReferenceKinship(n,{saju,birthBasis,convention}){
 const base={version:REFERENCE_KINSHIP_VERSION,completeHour:n.completeHour,convention:convention??null,canonicalReference:'day',actualFamily:null,relationshipQuality:null,selectionAuthority:false,empiricallyValidated:false,limitations:['source-specific-symbols-not-person-identification','relative-ten-god-not-new-kinship-assignment','same-actor-not-independent-person','no-effective-action-or-family-outcome','alternative-not-activated']};
 if(birthBasis==='provisional-chart')return {...base,status:'restricted',actors:[],sources:[],views:[]};
 const actors=new Map(n.actors.map(a=>[a.id,a]));
 const nodeByActor=new Map(n.forceEvidence.occurrenceNodes.map(a=>[a.actorId,a.graphNodeId]));
 const canonical=new Map(n.references.find(r=>r.position==='day').relations.map(r=>[r.targetId,r.tenGod]));
 const sources=[];
 if(convention==='classical-male-chart')sources.push(analyzeKinship({saju,birthBasis,convention,policy:'ziping-kinship-relative-v1'}));
 if(convention)sources.push(analyzeKinshipSourceContrasts({saju,birthBasis,convention}));
 const views=sources.map(s=>{
  const sourceId=s.policy??s.version;
  const bySource=new Map(s.actors.map(a=>[a.id,actorId(a)]));
  const role=(row,clause,scope,i)=>{
   const ids=row.actorIds===null?null:(row.actorIds??[...row.visibleIds,...row.hiddenIds]).map(id=>bySource.get(id));
   return {id:JSON.stringify([sourceId,scope,i]),role:row.role,clause,scope,observed:row.observed,condition:row.condition??null,selected:null,actorIds:ids,targetStems:structuredClone(row.targetStems),targetTenGods:structuredClone(row.targetTenGods),palacePositions:s.palaces.filter(p=>(p.roleIds??p.roles).includes(row.role)).map(p=>p.position),effective:null};
  };
  const primary=(s.roles??s.primary).map((row,i)=>role(row,row.sourceRef?.clause??row.starPolicy,'primary',i));
  const alternatives=(s.alternatives??[]).map((row,i)=>role(row,row.sourceRef.clause,'alternative',i));
  const sharedActors=[...actors.keys()].flatMap(id=>{
   const roles=primary.filter(r=>r.actorIds?.includes(id)).map(r=>r.id);
   return roles.length>1?[{actorId:id,roleIds:roles,independentPersonConfirmed:null}]:[];
  });
  const pairs=[];
  for(let i=0;i<primary.length;i++)for(let j=i+1;j<primary.length;j++){
   const left=primary[i],right=primary[j];
   const relations=(left.actorIds??[]).flatMap(aId=>(right.actorIds??[]).map(bId=>{
    const a=actors.get(aId),b=actors.get(bId),from=nodeByActor.get(aId),to=nodeByActor.get(bId);
    const sameOccurrence=aId===bId;
    const edges=n.network.edges.filter(e=>(e.from===from&&e.to===to)||(e.from===to&&e.to===from));
    return {leftActorId:aId,rightActorId:bId,sameOccurrence,leftRelativeTenGod:tenGodForStem(a.stem,b.stem),rightRelativeTenGod:tenGodForStem(b.stem,a.stem),elementRelation:elementRelation(a.element,b.element),graphEdgeIds:sameOccurrence?[]:edges.map(e=>e.id),pathIds:sameOccurrence?[]:n.network.paths.filter(p=>(p.target===from&&p.threat===to)||(p.target===to&&p.threat===from)).map(p=>p.id),effective:null};
   }));
   if(relations.length)pairs.push({leftRoleId:left.id,rightRoleId:right.id,relations});
  }
  const anchors=n.references.filter(r=>r.available).map(r=>({anchorId:r.anchorId,roles:primary.map(p=>({roleId:p.id,relations:(p.actorIds??[]).map(id=>{const x=r.relations.find(q=>q.targetId===id);return {actorId:id,canonicalTenGod:canonical.get(id),relativeTenGod:x.tenGod,self:x.self,elementRelation:x.elementRelation};})}))}));
  return {sourceId,primary,alternatives,sharedActors,pairs,anchors,palaces:structuredClone(s.palaces)};
 });
 // Return all graph identities referenced by the projection; no dangling IDs.
 return {...base,status:!convention?'convention-required':n.completeHour?'diagnostic':'partial',actors:n.actors.map(a=>({...a,canonicalTenGod:canonical.get(a.id),graphNodeId:nodeByActor.get(a.id)})),sources:sources.map(s=>({id:s.policy??s.version,source:s.source??'sanming-six-kin',convention:s.convention})),views,graph:{nodes:n.network.nodes,edges:n.network.edges,paths:n.network.paths}};
}
