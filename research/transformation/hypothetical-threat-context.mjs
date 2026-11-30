import {transformationObservation} from './request-observation.mjs';
import {observeHypotheticalTargets} from './hypothetical-target.mjs';
import {observeSharedActionContext} from './shared-action-context.mjs';

export function reviewHypotheticalThreats({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const base=observeHypotheticalTargets({saju,request:observation});
 const shared=observeSharedActionContext({saju,request:observation});
 const empty=reason=>({version:'hypothetical-threat-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(shared.status!==base.status)return empty('scope');
 const actors=new Map(shared.occurrences.map(a=>[a.occurrenceId,a]));
 if(actors.size!==shared.occurrences.length||new Set(shared.actions.map(a=>a.edgeId)).size!==shared.actions.length||new Set(shared.rootSlots.map(r=>r.id)).size!==shared.rootSlots.length)return empty('inventory');
 const reviews=[];
 for(const c of base.reviews){
  const external=new Set(c.externalRelations.map(e=>e.occurrenceId));
  if(external.size!==c.externalRelations.length||c.externalRelations.some(e=>actors.get(e.occurrenceId)?.element!==e.element))return empty('actor-binding');
  const incoming=kind=>c.externalRelations.filter(e=>e.relation.type===kind&&e.relation.direction==='left-to-right');
  const threats=[];
  const add=(kind,refs,facts)=>threats.push({id:JSON.stringify([c.candidateId,kind,...refs]),kind,candidateId:c.candidateId,assumptionId:c.assumption.id,targetId:c.target.id,refs,facts,effective:null,injuryStatus:'unresolved',evidenceForFormation:false});
  for(const e of incoming('control'))add('direct-control',[e.occurrenceId],{controllerId:e.occurrenceId,relation:e.relation});
  for(const e of incoming('generate'))for(const a of shared.actions.filter(a=>a.kind==='control'&&a.to===e.occurrenceId&&external.has(a.from)))
   add('supply-interruption',[a.edgeId,e.occurrenceId],{controllerId:a.from,donorId:e.occurrenceId,natalEdgeId:a.edgeId});
  const rootCandidates=shared.rootSlots.filter(r=>r.element===c.target.element);
  // A contested slot is only exposure; its availability to the virtual target is not known.
  for(const r of rootCandidates){
   const users=shared.occurrences.filter(o=>o.contestedRootIds.includes(r.id));
   if(users.length)add('contested-target-root',[r.id],{rootId:r.id,position:r.position,natalUserIds:users.map(o=>o.occurrenceId),hypotheticalAccess:null});
  }
  if(new Set(threats.map(t=>t.id)).size!==threats.length)return empty('duplicate-threat');
  reviews.push({candidateId:c.candidateId,assumptionId:c.assumption.id,targetId:c.target.id,threats,
   supplyCandidates:incoming('generate').map(e=>e.occurrenceId),rootCandidateIds:rootCandidates.map(r=>r.id),
   coverageComplete:false,maintenanceStatus:'unresolved',decisionAuthority:false});
 }
 return {version:'hypothetical-threat-context-v1',status:base.status,base,shared,reviews,
  limitations:['counterfactual-target-only','natal-control-is-not-effective-interruption','contested-root-not-confirmed-damage','target-location-and-capacity-unmodeled'],decisionAuthority:false};
}
