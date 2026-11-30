import {reviewGeneralFormation} from './general-formation-review.mjs';
import {reviewJointTransformation} from './joint-transformation.mjs';
import {reviewTransformationRouteReadiness} from './transformation-route-readiness.mjs';
import {evaluateFormationQuality,FORMATION_QUALITY_VERSION} from './formation-quality-context.mjs';
export function reviewFormationQuality(saju){
 const baseline=reviewGeneralFormation(saju),joint=reviewJointTransformation(saju),rr=reviewTransformationRouteReadiness(saju);
 const nodes=new Map(joint.nodes.map(n=>[n.id,n])),local=new Map(joint.localReviews.stem.candidates.map(c=>[c.id,c])),routes=new Map(rr.candidates.map(c=>[c.candidateId,c]));
 const candidates=baseline.candidates.map(c=>{
  const n=nodes.get(c.candidateId),l=local.get(c.candidateId),r=routes.get(c.candidateId);
  if(!n||!l||!r||r.target!==c.target)throw Error('candidate parity');
  return evaluateFormationQuality({baseline:c,candidate:n,routes:r.routes,joint,competitors:l.observations.competition,completeHour:baseline.completeHour});
 });
 return {version:FORMATION_QUALITY_VERSION,status:baseline.status,completeHour:baseline.completeHour,candidates,selectedScenario:null,selectionAuthority:false,
  limitations:['original-contacts-not-effects','other-combinations-conditional','no-cancellation','no-intact-damaged-rescued-classification','no-independent-validation']};
}
