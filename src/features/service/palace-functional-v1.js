import {buildUnifiedExplanation,restoreUnifiedTemporal,UNIFIED_EXPLANATION_VERSION} from './unified-explanation-v1.js';
const positions=['year','month','day','hour'];
// Palace location and kinship symbolism are separate evidence dimensions.
export function analyzePalaceFunctional(input,prepared=null){
 const u=buildUnifiedExplanation({...input,policy:UNIFIED_EXPLANATION_VERSION},true,prepared);
 const p=u.natal.packet;
 const base={version:'palace-functional-v1-research',status:p.status,unified:u,selectionAuthority:false,actualImpact:null,limitations:['palace-location-not-person-identification','source-specific-kinship-not-role-selection','co-location-not-functional-effect','joint-transit-witness-not-split','sampled-target-only']};
 if(p.status==='restricted')return {...base,palaces:[],unboundParticipants:[],frames:[]};
 const actors=u.natal.reference.actors,byId=new Map(actors.map(a=>[a.id,a]));
 const auxiliary=p.auxiliary;
 const nativeRoles=new Map(p.actors.map(a=>[a.actorId,a]));
 const unboundParticipants=p.routes.flatMap(r=>Object.entries(r.participants??{}).filter(([,a])=>!byId.has(a?.id)).map(([role,a])=>({routeId:r.id,role,actorId:a?.id??null})));
 const palaces=positions.map(position=>{
  const local=actors.filter(a=>a.position===position),ids=new Set(local.map(a=>a.id));
  const aux=auxiliary.palaces.find(a=>a.position===position);
  const roles=local.map(a=>({actorId:a.id,nativeRole:structuredClone(nativeRoles.get(a.id)??null),usefulElementMatch:p.judgment.useful?.candidateElements?.includes(a.element)||p.judgment.useful?.element===a.element||false,preferredAssistant:p.judgment.assistant?.preferredActorId===a.id}));
  const routes=p.routes.flatMap(r=>{const participants=Object.entries(r.participants??{}).filter(([,a])=>ids.has(a?.id)).map(([role,a])=>({role,actorId:a.id}));return participants.length?[{routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,participants,otherActorIds:[...new Set(Object.values(r.participants??{}).map(a=>a?.id).filter(id=>byId.has(id)&&!ids.has(id)))],effective:null}]:[];});
  const objectives=p.objectives.filter(o=>o.actorIds.some(id=>ids.has(id))).map(o=>({objectiveId:o.id,candidateId:o.candidateId,priority:o.priority,actorIds:o.actorIds.filter(id=>ids.has(id)),effective:null}));
  const kinship=auxiliary.kinship.map(s=>({sourceId:s.sourceId,palaceRoles:s.palaces.find(a=>a.position===position)?.roles??[],primary:s.primary.flatMap(r=>{const actorIds=(r.actorIds??[]).filter(id=>ids.has(id));return actorIds.length?[{roleId:r.id,role:r.role,actorIds}]:[];}),alternatives:s.alternatives.flatMap(r=>{const actorIds=(r.actorIds??[]).filter(id=>ids.has(id));return actorIds.length?[{roleId:r.id,role:r.role,actorIds,condition:r.condition??null,selected:null}]:[];})}));
  return {position,available:u.chart.pillars[position]!==null,actorIds:[...ids],roles,routes,objectives,kinship,starGroupIds:aux?.groupIds??[],stageCellIds:aux?.stageCellIds??[],actualImpact:null};
 });
 const timeline=restoreUnifiedTemporal(u);
 const frames=(timeline?.frames??[]).map((f,frameIndex)=>{
  const rows=f.temporalContext.rows;
  const packet={...timeline.shared.packet,...f.packet};
  const palaces=positions.map(position=>{
   const ids=new Set(actors.filter(a=>a.position===position).map(a=>a.id));
   const contacts=rows.flatMap((r,rowIndex)=>{
    const signalIndices=(r.evidence.signals??[]).flatMap((s,i)=>ids.has(s.actorId)?[i]:[]);
    const contactIndices=(r.evidence.contacts??[]).flatMap((s,i)=>ids.has(s.actorId)?[i]:[]);
    const participantIndices=(r.evidence.participants??[]).flatMap((s,i)=>ids.has(s.actorId)?[i]:[]);
    return signalIndices.length||contactIndices.length||participantIndices.length?[{rowIndex,kind:r.kind,layers:[...r.layers],signalIndices,contactIndices,participantIndices,actualImpact:null}]:[];
   });
   return {position,contacts,stageCellIds:(packet.temporal?.stageCells??[]).filter(c=>ids.has(c.anchorId)).map(c=>c.id),actualImpact:null};
  });
  return {frameIndex,status:f.status,palaces,actualImpact:null};
 });
 return {...base,palaces,unboundParticipants,frames};
}
