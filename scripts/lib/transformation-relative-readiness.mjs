import {reviewTransformationRouteReadiness} from './transformation-route-readiness.mjs';
import {reviewTransformationSourcePolicy} from './transformation-source-policy.mjs';
import {reviewJointTransformation} from './joint-transformation.mjs';
import {compareRouteEvidence,ROUTE_ORDER_VERSION} from './route-evidence-order.mjs';
export function reviewTransformationRelativeReadiness(saju){
 const readiness=reviewTransformationRouteReadiness(saju),source=reviewTransformationSourcePolicy(saju),joint=reviewJointTransformation(saju);
 const sourceRows=new Map(source.candidates.map(c=>[c.candidateId,c])),nodes=new Map(joint.nodes.map(n=>[n.id,n]));
 if(sourceRows.size!==readiness.candidates.length||nodes.size!==readiness.candidates.length)throw Error('candidate parity');
 const candidates=readiness.candidates.map(c=>{
  const s=sourceRows.get(c.candidateId),n=nodes.get(c.candidateId);
  if(!s||!n||s.target!==c.target||n.target!==c.target)throw Error('candidate identity mismatch');
  const comparison=compareRouteEvidence(c,{completeHour:readiness.completeHour,participantSlots:n.slots});
  return {...comparison,target:c.target,scope:s.scope,sourceReview:s,
   // Original source classification remains distinct; no route majority,
   // frontier size or disjoint-footprint count becomes a vote.
   sourceConditionalConclusion:s.sourceConditionalConclusion,
   blockers:[...s.blockers,'relative-efficacy-unvalidated','retention-and-force-unvalidated','independent-source-review-pending'],
   finalConclusion:null,transformation:null,selectionAuthority:false};
 });
 return {version:'transformation-relative-readiness-v1',orderVersion:ROUTE_ORDER_VERSION,status:readiness.status,completeHour:readiness.completeHour,
 candidates,routeReview:readiness,sourceRegistry:source.sourceRegistry,
 selectedScenario:null,selectionAuthority:false,limitations:['observed-feature-partial-order-only','footprint-disjointness-not-effective-independence','counter-contacts-not-defeat','no-final-transformation']};
}
