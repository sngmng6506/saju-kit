// Lossless encoding of the pairwise projection, not a new judgment.
export function compactPerspectiveSynthesis(result,expanded){
 const {pairs,...base}=expanded;
 const views=result.routeContext.views.filter(v=>v.available);
 const routes=result.packet.routes.map(r=>({routeId:r.id,candidateId:r.candidateId,nativeState:r.state}));
 const indexes=views.map(v=>new Map(v.routes.map(r=>[r.routeId,r])));
 const evidence=routes.map(r=>{
  const rows=indexes.map(m=>{const row=m.get(r.routeId);if(!row)throw Error('missing route');return row;});
  const participants=(rows[0]?.participants??[]).map(p=>({role:p.role,actorId:p.actorId,views:rows.map(row=>{
   const q=row.participants.find(q=>q.role===p.role&&q.actorId===p.actorId);
   if(!q)throw Error('missing participant');
   return {relation:q.relation,tenGod:q.relativeTenGod,bound:q.status==='bound'};
  })}));
  return {...r,anchorRoles:rows.map(row=>row.anchorRoles),participants};
 });
 return {...base,viewPositions:views.map(v=>v.position),evidence,pairIndex:pairs.map(p=>({left:views.findIndex(v=>v.position===p.left),right:views.findIndex(v=>v.position===p.right),sharedRootIds:p.sharedRootIds}))};
}
export function expandPerspectiveSynthesis(compact){
 const {viewPositions,evidence,pairIndex,...base}=compact;
 const pairs=pairIndex.map(({left,right,sharedRootIds})=>({
  left:viewPositions[left],right:viewPositions[right],sharedRootIds,
  routes:evidence.map(r=>({routeId:r.routeId,candidateId:r.candidateId,nativeState:r.nativeState,leftAnchorRoles:r.anchorRoles[left],rightAnchorRoles:r.anchorRoles[right],participants:r.participants.map(p=>{
   const a=p.views[left],b=p.views[right],comparable=a.bound&&b.bound;
   return {role:p.role,actorId:p.actorId,left:{relation:a.relation,tenGod:a.tenGod},right:{relation:b.relation,tenGod:b.tenGod},relationChanged:comparable?a.relation!==b.relation:null,tenGodChanged:comparable?a.tenGod!==b.tenGod:null};
  }),judgmentDisagreement:false}))
 }));
 return {...base,pairs};
}
