import {reviewMechanismObligations} from './mechanism-obligations.mjs';
import {transformationObservation} from './request-observation.mjs';

// Natal force profiles describe original occurrences, never a hypothetical transformed stem.
export function reviewTransformationMechanismScreens({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const base=reviewMechanismObligations({saju,request:observation});
 const force=observation.stemForce();
 const relative=observation.relativeForce();
 const visible=force.occurrences.filter(o=>o.layer==='visible');
 const byPosition=new Map(visible.map(o=>[o.position,o]));
 const profile=position=>{
  const o=byPosition.get(position);
  if(!o||!relative.profiles[o.id])throw Error('missing visible occurrence: '+position);
  return {occurrenceId:o.id,element:o.element,...relative.profiles[o.id]};
 };
 const reviews=base.reviews.map(r=>{
  const c=base.base.context.candidates.find(x=>x.candidateId===r.candidateId);
  const participants=c.candidateId.split(':');
  const projections=c.targetVisible.map(v=>({...profile(v.position),participating:participants.includes(v.position)}));
  const targetIds=new Set(projections.map(v=>v.occurrenceId));
  const routes=relative.edges.filter(e=>targetIds.has(e.to)&&['generate','control'].includes(e.kind)).map(e=>({
   ...e, targetParticipates:projections.find(v=>v.occurrenceId===e.to).participating,
   scope:'original-visible-target-occurrence', transformationEffect:null
  }));
  const originalRetention=participants.map(position=>({...profile(position),retentionConfirmed:null}));
  const obligations=r.obligations.map(o=>{
   const kind=o.id.slice(o.id.lastIndexOf('/')+1);
   const diagnosticRefs=kind==='original-retention'?originalRetention.map(p=>p.occurrenceId):
    kind==='target-establishment'?[...targetIds,...routes.filter(e=>e.kind==='generate').map(e=>e.id)]:
    kind==='target-control'?routes.filter(e=>e.kind==='control').map(e=>e.id):[];
   return {...o,diagnosticRefs, status:'unresolved'};
  });
  return {candidateId:r.candidateId,originalRetention,targetProjections:projections,routes,obligations,
   completeHour:force.completeHour,limitations:['natal-force-only','hypothetical-target-force-unmodeled','source-sufficiency-unresolved'],
   formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'transformation-mechanism-screens-v1',base,context:base.base.context,force,relative,reviews,decisionAuthority:false};
}
