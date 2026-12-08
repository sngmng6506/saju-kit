// Separate native route function from relative anchor relations. A route
// involving an anchor is not necessarily beneficial or harmful to that anchor.
export function projectReferenceFunctionalContext(packet,reference,routeContext){
 const base={status:routeContext.status,canonicalReference:'day',selectionAuthority:false,actualImpact:null,limitations:['relative-relation-not-effective-force','native-route-kind-not-anchor-benefit','shared-root-not-independent-supply']};
 if(routeContext.status==='restricted')return {...base,views:[],sharedRoots:[],routeCrossIndex:[]};
 const views=routeContext.views.map(v=>{
  if(!v.available)return {position:v.position,available:false,anchorId:null,context:null};
  const n=reference.views.find(x=>x.position===v.position),o=n.observations;
  const routeGroups={},actorGroups={};
  for(const r of v.routes){
   const k=r.kind+':'+r.state;
   const entry=routeGroups[k]??={direct:[],contextual:[]};
   entry[r.anchorRoles.length?'direct':'contextual'].push(r.routeId);
   for(const p of r.participants){
    if(p.status!=='bound')continue;
    const g=actorGroups[p.relation]??={};
    const a=g[p.actorId]??=[];
    a.push({routeId:r.routeId,candidateId:r.candidateId,role:p.role,kind:r.kind,state:r.state});
   }
  }
  return {position:v.position,available:true,anchorId:v.anchorId,context:{generationReceived:o.groups.generationReceived.map(a=>a.actorId),controlReceived:o.groups.controlReceived.map(a=>a.actorId),generationGiven:o.groups.generationGiven.map(a=>a.actorId),controlGiven:o.groups.controlGiven.map(a=>a.actorId),peer:o.groups.peer.map(a=>a.actorId),roots:structuredClone(o.roots),month:structuredClone(o.month),forceProfile:structuredClone(o.forceProfile),pathIds:[...o.pathIds],sharedRootIds:[...o.sharedRootIds],routeGroups,actorGroups,effective:null}};
 });
 const selected=new Set(views.filter(v=>v.available).map(v=>v.anchorId));
 const sharedRoots=(reference.graph?.sharedRoots??[]).map(r=>({...structuredClone(r),uses:r.uses.filter(u=>selected.has(u.anchorId))})).filter(r=>r.uses.length>1);
 const routeCrossIndex=packet.routes.map(r=>({routeId:r.id,candidateId:r.candidateId,kind:r.kind,state:r.state,views:routeContext.views.filter(v=>v.available).map(v=>{const x=v.routes.find(x=>x.routeId===r.id);return {position:v.position,anchorId:v.anchorId,anchorRoles:[...x.anchorRoles],participantRelations:x.participants.map(p=>({role:p.role,actorId:p.actorId,relation:p.relation,relativeTenGod:p.relativeTenGod,canonicalTenGod:p.canonicalTenGod,status:p.status}))};}),effective:null}));
 return {...base,views,sharedRoots,routeCrossIndex};
}
