// Reuse the actual occurrence IDs. Non-day views are relative analogues,
// not new pattern, strength or useful-element decisions.
export function projectReferenceRouteContext(packet,reference){
 const base={canonicalReference:'day',selectionAuthority:false,actualImpact:null};
 if(packet.status==='restricted'||reference.status==='restricted')return {...base,status:'restricted',views:[]};
 const actors=new Map(reference.actors.map(a=>[a.id,a]));
 const views=reference.views.map(v=>{
  if(!v.available)return {position:v.position,available:false,anchorId:null,routes:[]};
  const relations=new Map();
  for(const [relation,group] of Object.entries(v.observations.groups))for(const a of group)relations.set(a.actorId,{relation,relativeTenGod:a.relativeTenGod,canonicalTenGod:a.canonicalTenGod});
  const routes=packet.routes.map(r=>{
   const participants=Object.entries(r.participants??{}).filter(([,a])=>a?.id).map(([role,a])=>{
    const actor=actors.get(a.id);
    if(!actor)return {role,actorId:a.id,status:'unbound',relation:null,relativeTenGod:null,canonicalTenGod:null};
    if(a.id===v.anchorId)return {role,actorId:a.id,status:'bound',relation:'self',relativeTenGod:'비견',canonicalTenGod:v.anchor.canonicalTenGod};
    const rel=relations.get(a.id);
    if(!rel)throw Error('missing reference relation');
    return {role,actorId:a.id,status:'bound',...rel};
   });
   return {routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,participants,anchorRoles:participants.filter(p=>p.actorId===v.anchorId).map(p=>p.role),effective:null};
  });
  return {position:v.position,available:true,anchorId:v.anchorId,routes};
 });
 return {...base,status:reference.status,views};
}
