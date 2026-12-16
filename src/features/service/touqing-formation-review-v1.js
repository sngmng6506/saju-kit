// Link exact projected arrivals to request-local native routes. The arriving
// stem is not the hidden natal actor, even when its stem is identical.
import {stemInfo} from '../../core/elements.js';
export const TOUQING_FORMATION_REVIEW_VERSION='touqing-formation-review-v1-preview';
const copy=structuredClone,uniq=xs=>[...new Set(xs)],key=JSON.stringify;
const NATAL='/modules/unified/natal/packet',FRAME='/modules/unified/temporal/frames/',TOUQING='/modules/touqingReview/frames/';
const positive=new Set(['maintenance-candidate','recovery-candidate','pressure-relief-candidate']);
const adverse=new Set(['injury-candidate','pressure-increase-candidate']);
const sameThreat=(a,b)=>key(a??null)===key(b??null);
function nativeCounterparts(e,arrival,projections,natalRoutes){
 // Counterfactual single-role identity comparison only, not replacement.
 const ps=e.participants??[],incoming=ps.filter(p=>p.actorId===arrival.actorId);
 if(incoming.length!==1)return [];
 const target=incoming[0];
 return natalRoutes.flatMap(({r,i})=>{
  if(r.candidateId!==e.candidateId||r.ruleId!==e.ruleId||r.kind!==e.kind||!sameThreat(r.threat,e.threat)||Object.keys(r.participants??{}).length!==ps.length)return [];
  const replacement=r.participants[target.role];
  const indices=projections.filter(p=>p.hiddenActorId===replacement?.id).map(p=>p.projectionIndex);
  if(!indices.length||replacement.tenGod!==target.tenGod||replacement.element!==target.element||!ps.every(p=>p===target||r.participants[p.role]?.id===p.actorId))return [];
  return [{natalRoutePointer:NATAL+'/routes/'+i,natalRouteId:r.id,role:target.role,projectionIndices:indices,actualReplacement:null}];
 });
}
function rescueLink(rowIndex,row,frame,natalRoutes,index,linkedRows){
 if(row.kind==='existing'||row.evidence.kind!=='rescue')return null;
 const e=row.evidence;
 const refs=(frame.temporalContext.alternatives??[]).map((a,i)=>({a,i})).filter(({a})=>a.kind==='rescue-threat'&&a.rowIndex===rowIndex&&a.candidateId===e.candidateId);
 if(refs.length!==1||!e.threat)return {state:'unbound-threat-review',threatPointer:null,alternativePointer:null,threatLinkedToProjection:null,actualRescue:null};
 const {a,i}=refs[0];let threat=null;
 if(a.threat?.kind==='natal'){
  const hit=natalRoutes.find(({r})=>r.id===a.threat.routeId&&r.candidateId===e.candidateId&&r.ruleId===e.threat.ruleId&&r.witnessId===e.threat.witnessId&&r.kind==='damage');
  if(hit)threat={pointer:NATAL+'/routes/'+hit.i,linked:null};
 }else if(a.threat?.kind==='temporal'){
  const j=a.threat.rowIndex,t=frame.temporalContext.rows[j];
  if(t&&t.kind!=='existing'&&t.evidence.candidateId===e.candidateId&&t.evidence.ruleId===e.threat.ruleId&&t.evidence.witnessId===e.threat.witnessId&&t.evidence.kind==='damage')threat={pointer:FRAME+index+'/temporalContext/rows/'+j,linked:linkedRows.has(j)};
 }
 return {state:threat?'exact-threat-bound-review':'unbound-threat-review',threatPointer:threat?.pointer??null,alternativePointer:FRAME+index+'/temporalContext/alternatives/'+i,threatLinkedToProjection:threat?.linked??null,actualRescue:null};
}
export function projectTouqingFormationReview(result){
 const u=result.modules.unified,t=result.modules.touqingReview,p=u.natal.packet;
 const base={version:TOUQING_FORMATION_REVIEW_VERSION,status:t.status,scope:'native-ordinary-route-projection-review-not-formation-recalculation',selectionAuthority:false,empiricallyValidated:false,actualTransition:null,actualFormation:null,actualOutcome:null,
  limitations:['shared-arrival-not-hidden-origin-causation','native-candidate-local-not-alternative-rebase','joint-required-layers-not-independent-effects','counterpart-not-replacement','exact-threat-binding-not-rescue-confirmation','no-positive-negative-voting','frame-overview-includes-all-sampled-layers-read-exact-layer-sets','month-trigger-not-reclassification']};
 if(t.status==='restricted'||!u.temporal)return {...base,frames:[]};
 const natalRoutes=(p.routes??[]).map((r,i)=>({r,i})),routeById=new Map(natalRoutes.map(x=>[x.r.id,x]));
 const preferred=new Set(p.judgment?.pattern?.candidateIds??[]),alternatives=new Set(p.judgment?.ordinaryClassification?.alternativeCandidateIds??[]);
 const units=new Map((p.units??[]).map((r,i)=>[r.candidateId,{anchors:r.anchors??[],family:r.family,pointer:NATAL+'/units/'+i}]));
 // Do not use optional parallel modules: the default projection is invariant
 // under optional hypothesis analysis. Unmodeled alternatives remain unknown.
 const candidateIds=uniq([...preferred,...alternatives,...units.keys()]);
 return {...base,frames:t.frames.map((f,index)=>{
  const frame=u.temporal.frames[index],context=frame.temporalContext,rows=context?.rows??[];
  const out={target:copy(f.target),status:f.status==='diagnostic'&&context?.status==='diagnostic'?'diagnostic':'native-routes-unavailable',sourcePointer:TOUQING+index,routeReviews:[],candidateReviews:[],actualTransition:null};
  if(f.status!=='diagnostic')return out;
  // One arriving stem may correspond to several hidden slots. Group by
  // arrival identity and count a native route once, not once per slot.
  const arrivals=new Map();
  for(const [projectionIndex,x] of f.projectionReviews.entries()){
   const h=x.arrivalId;
   if(!arrivals.has(h))arrivals.set(h,{id:h,actorId:'transit:'+x.transitLayer+':stem',stem:x.arrivalStem,element:stemInfo(x.arrivalStem).element,layer:x.transitLayer,projections:[]});
   arrivals.get(h).projections.push({...x,projectionIndex});
  }
  if(context?.status==='diagnostic')for(const [rowIndex,row] of rows.entries()){
   const e=row.evidence,existing=row.kind==='existing',natal=existing?routeById.get(row.natalRouteId):null;
   if(existing&&(!natal||natal.r.candidateId!==e.candidateId||natal.r.ruleId!==e.ruleId||natal.r.witnessId!==e.witnessId))throw Error('touqing existing route provenance mismatch');
   const required=existing?row.layers:e.requiredTransitLayers;
   if(!Array.isArray(required))continue;
   const links=[];
   for(const a of arrivals.values()){
    if(!required.includes(a.layer))continue;
    const projectionIndices=a.projections.map(p=>p.projectionIndex),hiddenIds=new Set(a.projections.map(p=>p.hiddenActorId));
    if(existing){
     // Existing-route signals lack arrival IDs but carry the layer, exact
     // stem, location and polarity. Exclude transit hidden-stem signals.
     if(required.length!==1)continue;
     const signals=(e.signals??[]).flatMap((s,i)=>s.arrival?.location==='stem'&&s.arrival.stem===a.stem&&s.arrival.element===a.element&&natal.r.participants?.[s.participantRole]?.id===s.actorId?[{signalIndex:i,actorId:s.actorId,direction:s.direction,purpose:s.purpose}]:[]);
     if(!signals.length)continue;
     links.push({arrivalId:a.id,projectionIndices,signalIndices:signals.map(s=>s.signalIndex),nativeParticipantRoles:[],coParticipatingHiddenIds:uniq(signals.filter(s=>hiddenIds.has(s.actorId)).map(s=>s.actorId)),
      observedDirections:uniq(signals.map(s=>s.direction)),natalCounterparts:[],actualEffect:null});
    }else{
     const participants=(e.participants??[]).filter(p=>p.actorId===a.actorId&&p.stem===a.stem&&p.element===a.element);
     if(!participants.length)continue;
     links.push({arrivalId:a.id,projectionIndices,signalIndices:[],nativeParticipantRoles:uniq(participants.map(p=>p.role)),coParticipatingHiddenIds:uniq(e.participants.filter(p=>hiddenIds.has(p.actorId)).map(p=>p.actorId)),observedDirections:[],
      natalCounterparts:nativeCounterparts(e,a,a.projections,natalRoutes),actualEffect:null});
    }
   }
   if(!links.length)continue;
   // Preserve the complete joint requirement from the native route, even
   // if only one of its incoming actors matches a natal hidden stem.
   const directions=uniq(links.flatMap(l=>l.observedDirections));
   out.routeReviews.push({rowIndex,candidateId:e.candidateId,ruleId:e.ruleId,kind:existing?natal.r.kind:e.kind,routeType:existing?'existing-contact':'new-structural-witness',nativeStatus:e.status,requiredTransitLayers:copy(required),
    sourcePointer:FRAME+index+'/temporalContext/rows/'+rowIndex,natalRoutePointer:natal?NATAL+'/routes/'+natal.i:null,links,
    positiveContact:directions.some(d=>positive.has(d)),adverseContact:directions.some(d=>adverse.has(d)),reviewConditions:copy(e.conditions??[]),rescueReview:null,actualEffect:null});
  }
  const linked=new Set(out.routeReviews.map(r=>r.rowIndex));
  for(const r of out.routeReviews)r.rescueReview=rescueLink(r.rowIndex,rows[r.rowIndex],frame,natalRoutes,index,linked);
  for(const candidateId of uniq([...candidateIds,...out.routeReviews.map(r=>r.candidateId)])){
   const c=units.get(candidateId),anchors=new Set(c?.anchors.map(a=>a.id)??[]),rs=out.routeReviews.flatMap((r,i)=>r.candidateId===candidateId?[{r,i}]:[]);
   const by=predicate=>rs.filter(({r})=>predicate(r)).map(({i})=>i);
   const support=by(r=>r.routeType==='new-structural-witness'&&r.kind==='support'),damage=by(r=>r.routeType==='new-structural-witness'&&r.kind==='damage'),rescue=by(r=>r.routeType==='new-structural-witness'&&r.kind==='rescue');
   const maintain=by(r=>r.positiveContact),pressure=by(r=>r.adverseContact);
   const layerSets=new Map();
   for(const {r,i} of rs){const k=key([...r.requiredTransitLayers].sort());if(!layerSets.has(k))layerSets.set(k,{requiredTransitLayers:copy(r.requiredTransitLayers),routeIndices:[],positiveRouteIndices:[],adverseRouteIndices:[]});const layer=layerSets.get(k);
    layer.routeIndices.push(i);
    if(r.positiveContact||r.routeType==='new-structural-witness'&&['support','rescue'].includes(r.kind))layer.positiveRouteIndices.push(i);
    if(r.adverseContact||r.routeType==='new-structural-witness'&&r.kind==='damage')layer.adverseRouteIndices.push(i);
   }
   const layerSetReviews=[...layerSets.values()].map(l=>({...l,status:l.positiveRouteIndices.length&&l.adverseRouteIndices.length?'mixed-conditional-review':l.adverseRouteIndices.length?'damage-review':l.positiveRouteIndices.length?'support-or-rescue-review':'context-only',actualEffect:null}));
   const monthProjectionIndices=f.monthReview.projectionIndices.filter(i=>anchors.has(f.projectionReviews[i].hiddenActorId));
   const monthGroupIndices=f.monthReview.groupIndices.filter(i=>f.groupReviews[i].matchingHiddenActorIds.some(id=>anchors.has(id)));
   const covered=context?.status==='diagnostic'&&(p.units??[]).some(u=>u.candidateId===candidateId);
   const positiveObserved=!!(support.length||rescue.length||maintain.length),adverseObserved=!!(damage.length||pressure.length);
   out.candidateReviews.push({candidateId,family:c?.family??null,candidateSourcePointer:c?.pointer??null,scope:covered?'native-selected-ordinary-scope':'candidate-native-temporal-coverage-unavailable',
    priority:preferred.has(candidateId)?'preferred-ordinary':alternatives.has(candidateId)?'retained-alternative':'native-context',
    status:positiveObserved&&adverseObserved?'mixed-conditional-review':adverseObserved?'damage-review':positiveObserved?'support-or-rescue-review':covered?'no-projection-linked-route-observed':'unresolved-coverage',
    supportRouteIndices:support,damageRouteIndices:damage,rescueRouteIndices:rescue,existingPositiveContactIndices:maintain,existingAdverseContactIndices:pressure,existingContextOnlyIndices:by(r=>r.routeType==='existing-contact'&&!r.positiveContact&&!r.adverseContact),layerSetReviews,otherRouteIndices:by(r=>!['support','damage','rescue'].includes(r.kind)&&r.routeType==='new-structural-witness'),
    monthProjectionIndices,monthGroupIndices,actualFormation:null,actualTransition:null,actualOutcome:null});
  }
  return out;
 })};
}
