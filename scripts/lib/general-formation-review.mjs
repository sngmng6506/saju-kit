// Join original occurrence evidence. No source labels, chart IDs or overlays.
import {reviewJointTransformation} from './joint-transformation.mjs';
import {reviewTransformationRouteReadiness} from './transformation-route-readiness.mjs';
import {evaluateFormationContext,GENERAL_FORMATION_VERSION,FORMATION_RESEARCH_CLAUSES} from './general-formation-context.mjs';
const ref=(owner,id,field)=>({owner,id,field});
const has=(s,sign)=>s===(sign==='for'?'supported':'opposed')||s==='conflicting';
export function reviewGeneralFormation(saju){
 const joint=reviewJointTransformation(saju),routes=reviewTransformationRouteReadiness(saju);
 const byRoute=new Map(routes.candidates.map(c=>[c.candidateId,c]));
 const candidates=joint.localReviews.stem.candidates.filter(c=>c.scope==='day-master').map(c=>{
  const o=c.observations,r=byRoute.get(c.id);if(!r||r.target!==c.target)throw Error('candidate route mismatch');
  const action=o.action['action-relevance'].state;
  const roots=o.substantialTargetRoots;
  const hiddenRef=h=>ref('original-hidden',JSON.stringify([h.position,h.stem,h.role]),'element');
  const groups=joint.nodes.filter(n=>n.layer==='branch'&&['three-harmony','seasonal-harmony'].includes(n.family)&&n.target===c.target&&n.allocationEligible);
  // Anchored-local route contact is a screened exposure, NOT an
  // effective attack. Preserve counter-pressure rather than cancel it.
  const screened=p=>r.routes.filter(q=>q.purposes.includes(p)&&q.features.allActorsAnchored&&q.features.allEdgesLocal&&!q.features.participantDependency).map(q=>ref('route-readiness',q.id,'features'));
  const witnesses={
   'action-for':has(action,'for')?[ref('stem-action',c.id,'action-relevance')]:[],
   'action-against':has(action,'against')?[ref('stem-action',c.id,'action-relevance')]:[],
   'month-support':o.monthSupports?[ref('stem-transformation',c.id,'monthRelation')]:[],
   'target-root':roots.map(hiddenRef),
   'matching-complete-group':groups.map(g=>ref('joint-occurrence',g.id,'allocationEligible')),
   'external-rooted-target':o.targetVisible.filter(v=>!v.participating&&v.roots.some(h=>h.role!=='residual')).map(v=>ref('stem-transformation',c.id,'targetVisible:'+v.position)),
   'original-substantial-root':o.dayRoots.filter(h=>h.role!=='residual').map(hiddenRef),
   'original-visible-support':o.dayPeers.map(v=>ref('stem-transformation',c.id,'dayPeers:'+v.position)),
   'competing-partner':o.competition.map(v=>ref('stem-action',v.id,'sharedPositions')),
   'anchored-local-target-pressure':screened('target-damage'),
   'anchored-local-generator-pressure':screened('generator-pressure'),
   'limited-target-context':joint.completeHour&&!o.monthSupports&&!roots.length?[ref('stem-transformation',c.id,'monthSupports/substantialTargetRoots')]:[]
  };
  return {candidateId:c.id,target:c.target,scope:c.scope,witnesses,...evaluateFormationContext({candidateId:c.id,completeHour:joint.completeHour,witnesses})};
 });
 return {version:GENERAL_FORMATION_VERSION,status:joint.status,completeHour:joint.completeHour,candidates,clauses:FORMATION_RESEARCH_CLAUSES,
  selectedScenario:null,selectionAuthority:false,limitations:['day-master-stem-only','structural-conditional-reading','no-negative-sufficiency','no-true-false-decision','no-force-cancellation','development-exposed']};
}
