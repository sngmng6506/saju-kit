// Research-only partial order over observed readiness flags.
// Absence of a caveat is not evidence of effective force.
export const ROUTE_ORDER_VERSION='route-observed-partial-order-v1';
const axes=[
 ['anchoredLocalSupport','positive',f=>f.allActorsAnchored&&f.allEdgesLocal],
 ['anchoredLocalActorControl','caveat',f=>f.anchoredLocalActorControl],
 ['allAnchorsClashExposed','caveat',f=>f.allAnchorsClashExposed],
 ['participantDependency','caveat',f=>f.participantDependency],
 ['interveningControl','caveat',f=>f.interveningControl],
 ['substantialRecipientSupport','caveat',f=>f.substantialRecipientSupport]
];
const unique=a=>[...new Set(a)].sort();
const intersection=(a,b)=>a.filter(x=>b.includes(x));
const key=(...x)=>JSON.stringify(x);
export const ROUTE_ORDER_AXES=Object.freeze(axes.map(a=>a[0]));
export function compareObservedRouteFeatures(a,b,complete,{omitAxes=[]}={}){
 if(!complete)return {relation:'partial',leftAdvantages:null,rightAdvantages:null};
 if(omitAxes.some(x=>!ROUTE_ORDER_AXES.includes(x)))throw Error('unknown omitted axis');
 const left=[],right=[];
 for(const [name,direction,read] of axes){
  if(omitAxes.includes(name))continue;
  const x=read(a.features),y=read(b.features);
  if(typeof x!=='boolean'||typeof y!=='boolean')throw Error('invalid readiness axis '+name);
  if(x===y)continue;
  ((direction==='positive'?x:!x)?left:right).push(name);
 }
 return {relation:left.length&&right.length?'incomparable':left.length?'left-dominates-observed':right.length?'right-dominates-observed':'equivalent-observed',leftAdvantages:left,rightAdvantages:right};
}
// An existential witness for disjoint acting/root footprints, not statistical
// or doctrinal independence. One observed substantial anchor per actor;
// sharing within a route is allowed, sharing across the two routes is not.
function footprints(route,participantSlots){
 if(route.actors.some(a=>participantSlots.includes(a.slot)||!a.anchorSlots.some(s=>!participantSlots.includes(s))))return [];
 const actorSlots=unique(route.actors.map(a=>a.slot)),sets=new Map();
 function walk(i,roots){
  if(i===route.actors.length){
   const slots=unique([...actorSlots,...roots]),id=key(slots);
   if(!sets.has(id))sets.set(id,{slots,anchors:roots.slice()});
   return;
  }
  for(const s of unique(route.actors[i].anchorSlots).filter(s=>!participantSlots.includes(s)))walk(i+1,[...roots,s]);
 }
 walk(0,[]);
 return [...sets.values()];
}
function separation(a,b,complete){
 if(!complete)return {status:'partial',witness:null};
 if(!a.length||!b.length)return {status:'no-observed-external-footprint',witness:null};
 for(const x of a)for(const y of b)if(!intersection(x.slots,y.slots).length)return {status:'disjoint-acting-anchor-witness',witness:{left:x,right:y}};
 return {status:'all-observed-footprints-overlap',witness:null};
}
export function compareRouteEvidence(candidate,{completeHour,participantSlots}){
 const routes=candidate.routes,byId=new Map(routes.map(r=>[r.id,r]));
 if(byId.size!==routes.length)throw Error('duplicate route identity');
 const options=new Map(routes.map(r=>[r.id,footprints(r,participantSlots)]));
 const groups=candidate.comparisonGroups.map(g=>{
  const ids=unique(g.routeIds),dominated=new Set(),comparisons=[];
  for(const id of ids){const r=byId.get(id);if(!r||r.recipient.id!==g.recipientId||!r.purposes.includes(g.purpose))throw Error('invalid comparison group');}
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
   const a=byId.get(ids[i]),b=byId.get(ids[j]),result=compareObservedRouteFeatures(a,b,completeHour);
   if(result.relation==='left-dominates-observed')dominated.add(b.id);
   if(result.relation==='right-dominates-observed')dominated.add(a.id);
   comparisons.push({left:a.id,right:b.id,...result,sharedObservedSlots:intersection(a.resources,b.resources),
    footprintSeparation:separation(options.get(a.id),options.get(b.id),completeHour),effectivePriority:null});
  }
  return {purpose:g.purpose,recipientId:g.recipientId,routeIds:ids,comparisons,
   maximalObservedRouteIds:completeHour?ids.filter(id=>!dominated.has(id)):null,
   effectiveWinner:null,selectionAuthority:false};
 });
 // Exact original edge contacts only. A control targeting a route actor
 // is a possible counter-route; no recursive defeat or cancellation.
 const actorIndex=new Map();
 for(const r of routes)for(const a of r.actors){
  if(!actorIndex.has(a.id))actorIndex.set(a.id,[]);
  actorIndex.get(a.id).push(r.id);
 }
 const counters=[];
 for(const r of routes)for(const e of r.edges.filter(e=>e.type==='control')){
  for(const affected of actorIndex.get(e.to)??[]){
   if(affected===r.id)continue;
   counters.push({controllerRouteId:r.id,affectedRouteId:affected,edge:{...e},actorId:e.to,confirmed:null});
  }
 }
 return {candidateId:candidate.candidateId,groups,counterRouteContacts:counters,
  routeFootprints:routes.map(r=>({routeId:r.id,observedExternalFootprintCount:options.get(r.id).length})),
  effectivePriority:null,selectionAuthority:false};
}
