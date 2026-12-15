import {SajuError} from '../../core/error.js';
import {elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {compareForceProfiles} from '../../core/relative-force.js';

const bad=()=>new SajuError('body-use-force-evidence','체용 전환의 세력 근거가 명식 또는 분석 범위와 일치하지 않습니다.');
const unique=xs=>[...new Set(xs)].sort();
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const supporting=r=>r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';
const slot=a=>a.position??a.transitLayer;
const contactIds=(pairs,id)=>pairs.filter(p=>p.participantIds.includes(id)&&p.combination!==null).map(p=>p.id);
const pairKey=(a,b)=>JSON.stringify([a,b].sort());
// Native occurrence and edge evidence are keyed by the existing physical
// identity, not by a newly assigned ten god or by the chosen body.
function natalEvidence(transition,force,relative){
 const actors=transition.natal.actors,occ=new Map(force.occurrences.filter(o=>o.layer==='visible').map(o=>[o.id,o]));
 if(force.completeHour!==transition.completeHour||relative.completeHour!==transition.completeHour||occ.size!==actors.length||
 actors.some(a=>{const o=occ.get(a.id);return !o||o.stem!==a.stem||o.element!==a.element||relative.profiles[a.id]?.occurrenceId!==a.id;}))throw bad();
 const profiles=Object.fromEntries(actors.map(a=>{
  const o=occ.get(a.id),p=relative.profiles[a.id];
  return [a.id,{...p,seasonal:o.seasonal,rootBasis:o.rootBasis,rootEvidenceKind:o.rootEvidenceKind,diagnostics:o.diagnostics,
   rootObservations:o.roots,nativeEffectiveForce:null}];
 }));
 const edges=new Map(relative.edges.filter(e=>occ.has(e.from)&&occ.has(e.to)).map(e=>[pairKey(e.from,e.to),e]));
 const relations=transition.natal.relations.filter(r=>r.relation.kind!=='same').map(r=>{
  const e=edges.get(r.id);
  if(!e||e.from!==r.relation.from||e.to!==r.relation.to||e.kind!==r.relation.kind)throw bad();
  return {relationId:r.id,nativeEdgeId:e.id,source:e.from,target:e.to,kind:e.kind,screen:e.screen,blockers:e.blockers,
   relative:e.relative,sourceLocalControlNodes:e.sourceLocalControlNodes,possibleLocalProtection:e.possibleLocalProtection,actualEffect:null};
 });
 return {profiles,relations,completeScope:force.completeHour,profilePolicy:relative.version,scope:'native-natal-force-observations'};
}
// On sampled transits do NOT reuse the natal locality screen. Rebuild
// literal root/clash observations for each visible occurrence, then compare
// the same six structural axes and two visible-donor axes within this frame.
// A donor must have its own unclashed non-residual root and no stem-combine
// contact. No recursive supply, independent budgets or effective force.
function sampledEvidence(transition,frame,sourceFrame,native,season){
 const actors=[...transition.natal.actors,...frame.arrivals],pairs=[...transition.natal.relations,...frame.relations];
 const complete=transition.completeHour&&!frame.missingLayers.length&&frame.status==='diagnostic';
 const pillars=sourceFrame.primaryEvidence.pillars;
 const profiles=Object.fromEntries(actors.map(a=>{
  const natalRoots=native.profiles[a.id]?.rootObservations??sourceFrame.structuralEvidence.arrivalRootContext.find(r=>r.actorId===a.id)?.roots?.filter(r=>r.scope==='natal').flatMap(r=>r.matches.map(m=>({...m,position:r.slotId,branch:r.branch})));
  if(!natalRoots)throw bad();
  const roots=[...natalRoots.map(r=>({position:r.position,branch:r.branch,stem:r.stem,role:r.role,match:r.match})),
   ...pillars.flatMap(p=>getHiddenStems(p.pillar.branch).filter(h=>h.element===a.element).map(h=>({position:p.id,branch:p.pillar.branch,stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element'})))];
  const rootObservations=roots.map(r=>({...r,clashRelationIds:pairs.filter(p=>p.slots.includes(r.position)&&p.branchSignals.some(s=>s.type==='branch.clash')).map(p=>p.id)}));
  const unexposed=rootObservations.filter(r=>r.role!=='residual'&&!r.clashRelationIds.length);
  const rootPositions=unique(unexposed.map(r=>r.position));
  return [a.id,{occurrenceId:a.id,rootObservations,rootPositions,contacts:contactIds(pairs,a.id),
   axes:{exactSubstantial:observed(unexposed.filter(r=>r.match==='exact-stem'),complete),anySubstantial:observed(unexposed,complete),
    ownPillarSubstantial:observed(unexposed.filter(r=>r.position===slot(a)),complete),monthSubstantial:observed(unexposed.filter(r=>r.position==='month'),complete),
    principalSupport:supporting(elementRelation(season.monthPrincipalElement,a.element)),seasonSupport:supporting(elementRelation(season.seasonElement,a.element))},
   rootClashExposed:unique(rootObservations.filter(r=>r.clashRelationIds.length).map(r=>r.position)),localGenerationNodes:[],localPeerNodes:[],effectiveForce:null}];
 }));
 for(const a of actors){
  const p=profiles[a.id],donors=actors.filter(b=>b.id!==a.id).flatMap(b=>{
   const r=elementRelation(b.element,a.element),q=profiles[b.id];
   if(!supporting(r))return [];
   return [{actorId:b.id,kind:r.type==='same'?'peer':'generation',rootPositions:q.rootPositions,combinationRelationIds:q.contacts,
    sharedRootPositions:p.rootPositions.filter(x=>q.rootPositions.includes(x)),rootedUncombined:q.rootPositions.length>0&&!q.contacts.length,actualSupply:null}];
  });
  p.donors=donors;
  // compareForceProfiles reuses these fields for overlap only. They hold
  // visible occurrence IDs in this frame, not natal graph locality nodes.
  p.localGenerationNodes=donors.filter(d=>d.kind==='generation'&&d.rootedUncombined).map(d=>d.actorId);
  p.localPeerNodes=donors.filter(d=>d.kind==='peer'&&d.rootedUncombined).map(d=>d.actorId);
  p.axes.rootedVisibleGeneration=observed(p.localGenerationNodes,complete);
  p.axes.rootedVisiblePeer=observed(p.localPeerNodes,complete);
 }
 const relations=pairs.filter(r=>r.relation.kind!=='same').map(r=>{
  const a=profiles[r.relation.from],b=profiles[r.relation.to],blockers=[];
  if(!complete)blockers.push('scope-incomplete');
  if(a.contacts.length||b.contacts.length)blockers.push('participant-combination-contact');
  if(a.rootClashExposed.length||b.rootClashExposed.length)blockers.push('root-clash-exposure');
  if(a.axes.anySubstantial!==true)blockers.push('source-substantial-root-not-established');
  if(b.axes.anySubstantial!==true)blockers.push('target-substantial-root-not-established');
  return {relationId:r.id,nativeEdgeId:null,source:r.relation.from,target:r.relation.to,kind:r.relation.kind,
   screen:!complete?'unresolved':blockers.length?'requires-review':'literal-root-contact-screen-met',
   blockers,relative:compareForceProfiles(a,b,{completeHour:complete}),actualEffect:null};
 });
 return {profiles,relations,completeScope:complete,profilePolicy:'sampled-visible-root-donor-observations-v1',scope:'sampled-frame-not-native-locality-screen'};
}
function forViews(views,evidence){
 const edges=new Map(evidence.relations.map(r=>[r.relationId,r]));
 const profiles=evidence.profiles;
 const candidate=(body,c)=>{
  const u=profiles[c.actorId],b=profiles[body];if(!u||!b)throw bad();
  const r=edges.get(c.relationId);
  return {actorId:c.actorId,relationId:c.relationId,role:c.role,comparison:compareForceProfiles(b,u,{completeHour:evidence.completeScope}),
   bodyRootObserved:b.axes.anySubstantial,useRootObserved:u.axes.anySubstantial,
   screen:r?.screen??'peer-supply-not-assessed',blockers:r?.blockers??[],requirements:c.requirements,
   actualSufficiency:null,actualSuitability:null,actualUse:null};
 };
 return views.map(v=>{
  if(!v.available)return {position:v.position,available:false,bodyActorId:null,capacity:null,scenarios:[],protectionReviews:[],actualStrength:null,actualSuccess:null};
  const id=v.body.actorId,b=profiles[id];if(!b)throw bad();
  const protectionReviews=v.pressureReviews.map(t=>{
   const pressure=edges.get(t.pressureRelationId);if(!pressure)throw bad();
   return {threatActorId:t.threatActorId,pressureRelationId:t.pressureRelationId,pressureScreen:pressure.screen,
    paths:t.paths.map(p=>{
     // The threat edge is evidence of the condition to resolve, not a
     // protective action. Keep it separate from the remedy action edges.
     const actionIds=p.relationIds.filter(id=>id!==t.pressureRelationId);
     const actions=actionIds.map(id=>edges.get(id));if(!actions.length||actions.some(e=>!e))throw bad();
     const helper=profiles[p.helperActorId];if(!helper)throw bad();
     // Body output used against a threat may also consume the body's
     // capacity. Determine the role from the actual body/helper relation,
     // never from the native day-reference ten god.
     const helperCandidate=v.useScenarios.flatMap(s=>s.candidates).find(c=>c.actorId===p.helperActorId);
     const helperRole=helperCandidate?.role??null;
     return {pathId:p.id,kind:p.kind,helperActorId:p.helperActorId,helperRole,actionRelationIds:actionIds,
      requiredTransitLayers:p.requiredTransitLayers,
      actionScreens:actions.map(e=>({relationId:e.relationId,screen:e.screen,blockers:e.blockers})),
      helperRootObserved:helper.axes.anySubstantial,
      requirements:['threat-actually-effective','helper-action-effective-and-sufficient','body-preserved','no-decisive-collateral-injury',...(helperRole==='output'||helperRole==='wealth'?['body-can-sustain-helper-role']:[])].map(id=>({id,satisfied:null})),
      actualRecovery:null,actualSufficiency:null};
    }),actualRecovery:null};
  });
  return {position:v.position,available:true,bodyActorId:id,capacity:{profileId:id,substantialRootObserved:b.axes.anySubstantial,
   seasonSupport:b.axes.seasonSupport,principalSupport:b.axes.principalSupport,actualCapacity:null},
   scenarios:v.useScenarios.map(s=>({id:s.id,assumption:s.assumption,candidates:s.candidates.map(c=>candidate(id,c)),assumptionSatisfied:null,actualSuccess:null})),
   protectionReviews,actualStrength:null,actualSuccess:null};
 });
}
export function attachBodyUseForceReview(transition,reading,force,relative){
 if(transition.status==='restricted')return {...transition,forceReview:null};
 const natal=natalEvidence(transition,force,relative);
 const views=forViews(transition.natal.views,natal);
 const frames=transition.frames.map((f,i)=>{
  if(!reading.frames[i].primaryEvidence)return {index:i,status:f.status,evidence:null,views:[],actualSuccess:null};
  const evidence=sampledEvidence(transition,f,reading.frames[i],natal,reading.structuralEvidence.season);
  return {index:i,status:f.status,evidence,views:forViews(f.views,evidence),actualSuccess:null};
 });
 return structuredClone({...transition,forceReview:{natal:{evidence:natal,views},frames,actualSufficiency:null,actualSuccess:null,
  limitations:['native-natal-profile-not-rebased-strength','sampled-frame-axes-differ-from-native-locality','shared-root-not-additive','screen-not-effective-sufficiency','no-actual-body-use-selection']}});
}
