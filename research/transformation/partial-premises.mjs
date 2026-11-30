import {reviewTransformationMechanismScreens} from './mechanism-screens.mjs';
import {evaluateRenPartialConditions} from './ren-partial-policy.mjs';

// Only literal root presence/absence is currently derivable. No inferred efficacy.
export function reviewPartialPremises({saju}={}){
 const base=reviewTransformationMechanismScreens({saju});
 const day=base.force.occurrences.find(o=>o.id==='visible:day');
 if(!day||!Array.isArray(day.roots))throw Error('missing day root observation');
 const hasRoot=day.roots.length>0?true:base.force.completeHour?false:null;
 const reviews=base.reviews.filter(r=>r.candidateId.split(':').includes('day')).map(r=>{
  const ref=JSON.stringify([r.candidateId,day.id,'literal-natal-roots',day.roots,base.force.completeHour]);
  const premises={dayRooted:{value:hasRoot,ref},dayRootless:{value:hasRoot===null?null:!hasRoot,ref}};
  const policy=evaluateRenPartialConditions({candidateId:r.candidateId,premises});
  return {candidateId:r.candidateId,premises,policy,
   rootScope:'literal-natal-root-presence-including-residual',effectiveRetention:null,
   unresolvedPremises:[...new Set(policy.motifs.flatMap(m=>m.conditions.filter(p=>p.value===null).map(p=>p.key)))],
   decisionAuthority:false};
 });
 return {version:'partial-premises-v1',base,reviews,decisionAuthority:false};
}
