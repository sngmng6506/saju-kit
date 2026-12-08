import {analyzePalaceRelations} from './palace-relations-v1.js';
// Source symbols are not people. Preserve primary/alternative rows even
// when unobserved, unresolved, or sharing the same literal occurrence.
export function analyzePalaceKinshipFunctional(input,prepared=null){
 const relations=analyzePalaceRelations(input,prepared),p=relations.functional.unified.natal.packet;
 const base={version:'palace-kinship-functional-v1-research',status:p.status,relations,selectionAuthority:false,actualFamily:null,relationshipQuality:null,limitations:['source-specific-symbol-not-person','palace-and-star-not-equivalent','actor-overlap-not-family-effect','alternatives-not-activated','no-source-winner','no-relationship-quality']};
 if(p.status==='restricted')return {...base,kinshipStatus:'restricted',sources:[],contrasts:[]};
 const actors=new Map(relations.functional.palaces.flatMap(q=>q.roles.map(a=>[a.actorId,{...a,position:q.position}])));
 const bindings=new Map(relations.routeBindings.map(r=>[r.routeId,r]));
 const sources=p.auxiliary.kinship.map(s=>{
  const project=(role,scope)=>{
   const ids=role.actorIds===null?null:new Set(role.actorIds);
   const palacePositions=s.palaces.filter(q=>q.roles.includes(role.role)).map(q=>q.position);
   const occurrences=(role.actorIds??[]).map(id=>{
    const a=actors.get(id);
    const routeRefs=p.routes.flatMap(r=>{
     const roles=Object.entries(r.participants??{}).filter(([,x])=>x?.id===id).map(([k])=>k);
     if(!roles.length)return [];
     const edgeRefs=bindings.get(r.id).bindings.flatMap((b,i)=>b.from===id||b.to===id?[i]:[]);
     return [{routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,roles,edgeRefs,effective:null}];
    });
    return {actorId:id,position:a?.position??null,placement:!a?'unbound':palacePositions.includes(a.position)?'in-symbolic-palace':'outside-symbolic-palace',nativeRole:a?.nativeRole??null,usefulElementMatch:a?.usefulElementMatch??null,preferredAssistant:a?.preferredAssistant??null,routeRefs,actualImpact:null};
   });
   const routeIds=new Set(occurrences.flatMap(a=>a.routeRefs.map(r=>r.routeId)));
   const recoveryRefs=relations.recoveries.flatMap((r,i)=>routeIds.has(r.threatId)||routeIds.has(r.recoveryId)?[i]:[]);
   const tensionRefs=relations.tensions.flatMap((t,i)=>ids?.has(t.actorId)?[i]:[]);
   return {roleId:role.id,role:role.role,scope,sourceRef:role.sourceRef,condition:role.condition,observed:role.observed,actorIds:role.actorIds,palacePositions,occurrences,recoveryRefs,tensionRefs,selected:null,actualImpact:null};
  };
  return {sourceId:s.sourceId,convention:s.convention,primary:s.primary.map(r=>project(r,'primary')),alternatives:s.alternatives.map(r=>project(r,'alternative'))};
 });
 const contrasts=[];
 for(let i=0;i<sources.length;i++)for(let j=i+1;j<sources.length;j++){
  const a=sources[i],b=sources[j];
  for(const x of a.primary)for(const y of b.primary.filter(r=>r.role===x.role)){
   const left=x.actorIds,right=y.actorIds;
   contrasts.push({role:x.role,leftSourceId:a.sourceId,rightSourceId:b.sourceId,leftRoleId:x.roleId,rightRoleId:y.roleId,sharedActorIds:left===null||right===null?null:left.filter(id=>right.includes(id)),leftOnlyActorIds:left===null||right===null?null:left.filter(id=>!right.includes(id)),rightOnlyActorIds:left===null||right===null?null:right.filter(id=>!left.includes(id)),selection:null});
  }
 }
 return {...base,kinshipStatus:sources.length?'source-context':'convention-required',sources,contrasts};
}
