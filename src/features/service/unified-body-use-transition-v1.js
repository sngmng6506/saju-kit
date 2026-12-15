import {SajuError} from '../../core/error.js';
const bad=()=>new SajuError('unified-body-use-transition-evidence','체용 전환의 공통 관측 근거를 확인해 주세요.');
const key=JSON.stringify,sorted=xs=>[...xs].sort(),sameSet=(a,b)=>key(sorted(a))===key(sorted(b));
const instant=t=>t&&key([t.y,t.m,t.d,t.hh,t.mm,t.timeBasis]);
const comparison=c=>({relation:c.relation,leftOnly:c.leftOnly,rightOnly:c.rightOnly,unknown:c.unknown,sharedRootPositions:c.sharedRootPositions,forceComparison:null});
// Same-request only. Relations are looked up, not created: a body-use
// interpretation may never invent an additional physical observation.
export function projectUnifiedBodyUseTransition(transition,stem,summary,observations){
 if(!transition||transition.completeHour!==summary.completeHour||!transition.natal||!transition.forceReview||!transition.outcomeReview||
 transition.frames.length!==stem.frames.length||!sameSet(transition.referencePositions,stem.referencePositions))throw bad();
 const registry=new Map(observations.map(o=>[key([o.kind,o.participantIds]),o.id]));
 const actorMatch=(actors,expected)=>actors.length===expected.length&&actors.every(a=>expected.some(b=>b.id===a.id&&b.stem===a.stem&&b.element===a.element));
 if(!actorMatch(transition.natal.actors,stem.primaryEvidence.actors))throw bad();
 function scope(actors,pairs,views,force,outcome){
  const byId=new Map(actors.map(a=>[a.id,a])),pairMap=new Map(pairs.map(p=>[p.id,p]));
  if(byId.size!==actors.length||pairMap.size!==pairs.length||!force?.evidence||!outcome)throw bad();
  const obs=id=>{
   const p=pairMap.get(id);if(!p)throw bad();
   const ids=p.relation.kind==='same'?sorted(p.participantIds):[p.relation.from,p.relation.to];
   const found=registry.get(key([p.relation.kind,ids]));if(!found)throw bad();return found;
  };
  const pressureMap=new Map(outcome.pressures.map(p=>[p.id,p]));
  const profiles=Object.entries(force.evidence.profiles).map(([id,p])=>{
   if(!byId.has(id)||p.occurrenceId!==id)throw bad();
   return {actorId:id,axes:p.axes,unexposedSubstantialRootSlots:p.rootPositions,clashExposedRootSlots:p.rootClashExposed,actualForce:null};
  });
  const relationReviews=force.evidence.relations.map(r=>({observationId:obs(r.relationId),screen:r.screen,blockers:r.blockers,comparison:comparison(r.relative),actualEffect:null}));
  const pressures=outcome.pressures.map(p=>({observationId:obs(p.id),sourceActorId:p.sourceActorId,targetActorId:p.targetActorId,pathState:p.pathState,
   paths:p.paths.map(q=>({id:q.id,kind:q.kind,helperActorId:q.helperActorId,actionObservationIds:q.actionRelationIds.map(obs),screen:q.screen,requiredTransitLayers:q.requiredTransitLayers,actualRecovery:null})),actualInjury:null}));
  const role=(v,c)=>[...v.roles,...v.arrivalRoles].find(r=>r.actorId===c.useActorId)??null;
  const resultViews=outcome.views.map(v=>{
   const raw=views.find(x=>x.position===v.position);
   if(!raw||raw.available!==v.available)throw bad();
   if(!v.available)return {position:v.position,available:false,bodyActorId:null,lifeStages:null,candidates:[],actualSuccess:null};
   if(!byId.has(v.bodyActorId)||raw.body.actorId!==v.bodyActorId)throw bad();
   return {position:v.position,available:true,bodyActorId:v.bodyActorId,lifeStages:raw.lifeStages,candidates:v.candidates.map(c=>{
    if(!byId.has(c.useActorId))throw bad();
    const scenario=raw.useScenarios.find(s=>s.id===c.scenarioId),source=scenario?.candidates.find(x=>x.actorId===c.useActorId);
    if(!source||source.relationId!==c.relationId||source.role!==c.role)throw bad();
    // Native relative labels in natal-only roles are available in the
    // original stem view; for frame natal candidates the label is joined
    // separately below from the original natal view.
    const rel=role(raw,c)??role(transition.natal.views.find(x=>x.position===v.position),c);
    if(!rel||rel.relationId!==c.relationId||rel.role!==c.role)throw bad();
    return {id:c.id,useActorId:c.useActorId,relativeTenGod:rel.relativeTenGod,role:c.role,scenarioId:c.scenarioId,assumption:scenario.assumption,
     observationId:obs(c.relationId),clues:c.clues.map(cl=>({...cl,predicates:cl.predicates.map(p=>({...p,refs:p.refs.map(r=>{
      if(r.owner==='physical-relation')return {...r,owner:'observation',id:obs(r.id)};
      if(['force-profile','visible-actor'].includes(r.owner)&&!byId.has(r.id))throw bad();
      return r;
     })}))})),
     pressureObservationIds:c.pressureIds.map(id=>{if(!pressureMap.has(id))throw bad();return obs(id);}),
     recoveryCandidates:c.recoveryCandidates.map(({pressureId,collateralPressureIds,...q})=>{
      if(!pressureMap.get(pressureId)?.paths.some(p=>p.id===q.pathId)||collateralPressureIds.some(id=>!pressureMap.has(id)))throw bad();
      return {...q,pressureObservationId:obs(pressureId),collateralObservationIds:collateralPressureIds.map(obs)};
     }),conditionalOutcome:c.conditionalOutcome,actualUse:null};
   }),actualSuccess:null};
  });
  return {completeScope:force.evidence.completeScope,profilePolicy:force.evidence.profilePolicy,profiles,relationReviews,pressures,
   metalEarthActorIds:outcome.metalEarthActorIds,visibleMetalEarthAbsence:outcome.visibleMetalEarthAbsence,views:resultViews,actualOutcome:null};
 }
 const natal=scope(transition.natal.actors,transition.natal.relations,transition.natal.views,transition.forceReview.natal,transition.outcomeReview.natal);
 let frame=null;
 if(stem.frames.length){
  const f=transition.frames[0],sf=stem.frames[0],force=transition.forceReview.frames[0],outcome=transition.outcomeReview.frames[0];
  if(!f||!force||!outcome||instant(f.target)!==instant(summary.target)||!sameSet(f.availableLayers,summary.activeLayers)||!actorMatch(f.arrivals,sf.primaryEvidence.arrivals))throw bad();
  frame={availableLayers:f.availableLayers,review:scope([...transition.natal.actors,...f.arrivals],[...transition.natal.relations,...f.relations],f.views,force,outcome.review)};
 }
 return {version:transition.version,scope:'relative-body-use-conditional-supplement',natal,frame,
  sourcePolicy:transition.outcomeReview.sourcePolicy,limitations:[...transition.limitations,...transition.forceReview.limitations,...transition.outcomeReview.limitations],
  selectionAuthority:false,actualSuccess:null,actualFailure:null,actualRecovery:null,selectedUse:null};
}
