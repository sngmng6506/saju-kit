import {reviewTransformationMechanismScreens} from './mechanism-screens.mjs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

// Exposure candidates only. An observed natal route is not actual injury to a transformed element.
export function reviewTransformationThreats({saju}={}){
 const base=reviewTransformationMechanismScreens({saju});
 const force=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(force);
 const reviews=base.reviews.map(r=>{
  const threats=[];
  const add=(kind,scope,refs,facts)=>{
   const id=JSON.stringify([r.candidateId,kind,...refs]);
   if(threats.some(t=>t.id===id))throw Error('duplicate threat');
   threats.push({id,candidateId:r.candidateId,kind,scope,refs,facts,injuryStatus:'unresolved',effective:null});
  };
  for(const e of r.routes.filter(e=>e.kind==='control'))
   add('direct-control','natal-target-projection',[e.id],{edge:e});
  for(const g of r.routes.filter(e=>e.kind==='generate'))
   for(const e of relative.edges.filter(e=>e.kind==='control'&&e.to===g.from&&e.from!==g.to))
    add('supply-interruption','natal-generation-route',[e.id,g.id],{controller:e,supply:g});
  for(const p of r.targetProjections)
   for(const position of p.rootClashExposed)
    add('root-clash','natal-target-root',[p.occurrenceId,position],{occurrenceId:p.occurrenceId,position});
  for(const p of r.originalRetention)
   if(p.axes.anySubstantial===true)
    add('original-retention','formation-prerequisite',[p.occurrenceId],{profile:p});
  const context=base.base.base.context.candidates.find(c=>c.candidateId===r.candidateId);
  for(const pair of context.competitionRefs)
   add('competition','formation-prerequisite',pair,{candidateIds:pair});
  for(const root of context.targetRoots.filter(x=>x.clashExposed))
   add('element-root-clash','natal-target-element-root',[root.position],{root});
  // Multiple views of a shared root or edge are not independent damage budgets.
  return {candidateId:r.candidateId,threats,coverage:{complete:false,
   enumeratedKinds:['direct-control','supply-interruption','root-clash','original-retention','competition','element-root-clash'],
   limitations:['hypothetical-transformed-target-unmodeled','effective-injury-unresolved','shared-root-and-route-allocation-unresolved',...(!force.completeHour?['missing-hour']:[])]},
   maintenanceStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'transformation-threat-context-v1',base,reviews,decisionAuthority:false};
}
