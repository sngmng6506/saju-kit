import {elementRelation} from '../../core/elements.js';
const unique=xs=>[...new Set(xs)],intersection=(a,b)=>a.filter(x=>b.includes(x));
const control=(a,b)=>{const r=elementRelation(a.element,b.element);return r.type==='control'&&r.direction==='left-to-right';};
// Compare observed supply with a conservative screen that excludes
// dependency on the exact restricted occurrence. This is NOT a chart
// recomputation under removal, or a prediction of actual residual force.
export function projectResidualRoleSupply(context,{profiles,hidden,actors,completeScope}){
 const byActor=new Map(actors.map(a=>[a.id,a])),byProfile=new Map(profiles.map(p=>[p.actorId,p])),byHidden=new Map(hidden.map(h=>[h.id,h]));
 const physical=new Map(hidden.flatMap(h=>h.bridges.map(b=>[b.rootId,h.id])));
 const helper=byActor.get(context.roles.helper),restrictedId=context.roles.restricted;
 const roots=ids=>unique(ids.map(id=>{const p=physical.get(id);if(!p)throw Error('residual supply root missing');return p;}));
 const review=id=>{
 const participant=context.participants.find(p=>p.actorId===id),a=byActor.get(id);
 if(!participant||!a)throw Error('residual role participant missing');
 const p=byProfile.get(id);
 const h=participant.layer==='hidden'?hidden.find(h=>h.nativeActorId===id):null;
 if(!p&&!h)throw Error('residual role basis missing');
 const directRootIds=p?roots(p.rootIds):[];
 const directContextIds=participant.roots.filter(z=>z.role!=='residual'&&!z.clashExposed).map(z=>z.id);
 const exactProjectionActorIds=h?.exactProjectionActorIds??[];
 // Hidden participants remain inaccessible as independent donors.
 // Exact projections are alternative contexts, not confirmed substitutes.
 const projectionReviews=exactProjectionActorIds.map(actorId=>{
 const q=byProfile.get(actorId);if(!q)throw Error('residual projection missing');
 return {actorId,physicalRootIds:roots(q.rootIds),combinationContactIds:q.combinationContactIds,actualSubstitution:null};
 });
 const donors=(p?.donors??[]).filter(d=>d.kind==='generation').map(d=>{
 const q=byProfile.get(d.actorId),b=byActor.get(d.actorId);
 if(!q||!b)throw Error('residual donor missing');
 const physicalRootIds=roots(d.rootIds);
 const controllerIds=profiles.filter(v=>v.actorId!==d.actorId&&v.actorId!==id&&control(v,q)).map(v=>v.actorId);
 const dependsOnRestricted=d.actorId===restrictedId;
 const helperControlObserved=Boolean(helper&&helper.id!==b.id&&control(helper,b));
 const nativeRooted=p.rootedGenerationIds.includes(d.actorId);
 const eligibleUnderRestrictedDonorScreen=nativeRooted&&!dependsOnRestricted&&!helperControlObserved;
 return {actorId:d.actorId,physicalRootIds,combinationContactIds:d.combinationContactIds,controllerIds,dependsOnRestricted,helperControlObserved,nativeRooted,eligibleUnderRestrictedDonorScreen,actualSupply:null};
 });
 const screenedDonors=donors.filter(d=>d.eligibleUnderRestrictedDonorScreen);
 const supplied=unique([...directRootIds,...screenedDonors.flatMap(d=>d.physicalRootIds)]);
 const state=!completeScope?'scope-incomplete':h?'hidden-access-review':participant.combinationContactIds.length?'participant-combination-review':directRootIds.length?'direct-root-context-observed':screenedDonors.length?'screened-donor-context-observed':'no-covered-residual-supply';
 return {actorId:id,layer:participant.layer,directRootIds,directContextIds,exactDirectRootIds:p?roots(p.exactRootIds):[],projectionReviews,donors,screenedDonorIds:screenedDonors.map(d=>d.actorId),screenedPhysicalRootIds:supplied,combinationContactIds:participant.combinationContactIds,state,actualResidualForce:null};
 };
 const restricted=review(restrictedId),preserved=review(context.roles.preserved);
 const sharedDirectRootIds=intersection(restricted.directRootIds,preserved.directRootIds);
 const sharedContextRootIds=intersection(restricted.directContextIds,preserved.directContextIds);
 const sharedScreenedSupplyRootIds=intersection(restricted.screenedPhysicalRootIds,preserved.screenedPhysicalRootIds);
 const sharedScreenedDonorIds=intersection(restricted.screenedDonorIds,preserved.screenedDonorIds);
 // A distinct observation is not independent supply or effective force.
 const preservedDistinctRootIds=preserved.screenedPhysicalRootIds.filter(id=>!restricted.screenedPhysicalRootIds.includes(id)&&!restricted.directContextIds.includes(id));
 const restrictedDistinctRootIds=restricted.screenedPhysicalRootIds.filter(id=>!preserved.screenedPhysicalRootIds.includes(id)&&!preserved.directContextIds.includes(id));
 for(const id of [...sharedContextRootIds,...preservedDistinctRootIds,...restrictedDistinctRootIds])if(!byHidden.has(id))throw Error('residual physical root missing');
 return {contextId:context.id,motif:context.motif,mechanism:context.mechanism,candidateIds:context.candidateIds,restricted,preserved,sharedDirectRootIds,sharedContextRootIds,sharedScreenedSupplyRootIds,sharedScreenedDonorIds,preservedDistinctRootIds,restrictedDistinctRootIds,actualPreservation:null,actualRestriction:null,actualRelativeForce:null};
}
