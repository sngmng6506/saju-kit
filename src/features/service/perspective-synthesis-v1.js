// Relative-label variation is not judgment disagreement. Native tensions
// and recovery links are candidate-local, and never promoted to effects.
export function projectPerspectiveSynthesis(result){
 const {packet,routeContext,functionalContext}=result;
 const base={canonicalReference:'day',selectionAuthority:false,actualImpact:null,limitations:['relative-label-difference-not-conflict','native-role-tension-not-effective-interference','bound-rescue-not-confirmed-recovery']};
 if(routeContext.status==='restricted')return {...base,status:'restricted',pairs:[],tensions:[],recoveries:[]};
 const views=routeContext.views.filter(v=>v.available),pairs=[];
 const byRoute=new Map(packet.routes.map(r=>[r.id,r]));
 const byView=new Map(views.map(v=>[v.position,new Map(v.routes.map(r=>[r.routeId,r]))]));
 const lookup=(v,id)=>{const r=byView.get(v.position).get(id);if(!r)throw Error('missing route view');return r;};
 for(let i=0;i<views.length;i++)for(let j=i+1;j<views.length;j++){
  const a=views[i],b=views[j],routes=[];
  for(const r of packet.routes){
   const x=lookup(a,r.id),y=lookup(b,r.id);
   if(x.state!==r.state||y.state!==r.state||x.candidateId!==r.candidateId||y.candidateId!==r.candidateId)throw Error('native route mismatch');
   const participants=x.participants.map(p=>{
    const q=y.participants.find(q=>q.role===p.role&&q.actorId===p.actorId);
    if(!q)throw Error('participant mismatch');
    const comparable=p.status==='bound'&&q.status==='bound';
    return {role:p.role,actorId:p.actorId,left:{relation:p.relation,tenGod:p.relativeTenGod},right:{relation:q.relation,tenGod:q.relativeTenGod},relationChanged:comparable?p.relation!==q.relation:null,tenGodChanged:comparable?p.relativeTenGod!==q.relativeTenGod:null};
   });
   routes.push({routeId:r.id,candidateId:r.candidateId,nativeState:r.state,leftAnchorRoles:x.anchorRoles,rightAnchorRoles:y.anchorRoles,participants,judgmentDisagreement:false});
  }
  const sharedRootIds=functionalContext.sharedRoots.filter(r=>r.uses.some(u=>u.anchorId===a.anchorId)&&r.uses.some(u=>u.anchorId===b.anchorId)).map(r=>r.actorId);
  pairs.push({left:a.position,right:b.position,routes,sharedRootIds});
 }
 const bind=(candidateId,id)=>{const r=byRoute.get(id);if(!r||r.candidateId!==candidateId)throw Error('candidate route mismatch');return r;};
 const tensions=packet.conflictReview.flatMap(c=>c.roleTensions.map(t=>{
  bind(c.candidateId,t.positiveRouteId);bind(c.candidateId,t.damageRouteId);
  return {...structuredClone(t),candidateId:c.candidateId,views:views.map(v=>({position:v.position,positiveRoles:lookup(v,t.positiveRouteId).anchorRoles,damageRoles:lookup(v,t.damageRouteId).anchorRoles,actorRelation:lookup(v,t.positiveRouteId).participants.find(p=>p.actorId===t.actorId&&p.role===t.positiveRole)?.relation??null})),effectiveInterference:null};
 }));
 const recoveries=packet.recoveryLinks.filter(l=>l.status==='linked').map(l=>{
  const r=byRoute.get(l.recoveryId);if(!r)throw Error('missing rescue');bind(r.candidateId,l.threatId);
  return {...structuredClone(l),candidateId:r.candidateId,views:views.map(v=>({position:v.position,rescueRoles:lookup(v,l.recoveryId).anchorRoles,threatRoles:lookup(v,l.threatId).anchorRoles})),effective:null};
 });
 return {...base,status:routeContext.status,pairs,tensions,recoveries};
}
