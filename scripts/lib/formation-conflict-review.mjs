import {reviewGeneralFormation} from './general-formation-review.mjs';
import {reviewJointTransformation} from './joint-transformation.mjs';
import {reviewTransformationRouteReadiness} from './transformation-route-readiness.mjs';
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {analyzeInteractionContext} from '../../src/core/interaction-context.js';
import {elementRelation} from '../../src/core/elements.js';
import {analyzeConflictTopology,CONFLICT_TOPOLOGY_VERSION} from './formation-conflict-topology.mjs';
export function reviewFormationConflicts(saju){
 const baseline=reviewGeneralFormation(saju),joint=reviewJointTransformation(saju),rr=reviewTransformationRouteReadiness(saju),d=analyzeRootDynamics({saju}),ctx=analyzeInteractionContext({saju});
 const rows=new Map(joint.localReviews.stem.candidates.map(c=>[c.id,c])),routes=new Map(rr.candidates.map(c=>[c.candidateId,c]));
 const candidates=baseline.candidates.map(c=>{
  const local=rows.get(c.candidateId),r=routes.get(c.candidateId),occupied=new Set(local.positions.map(p=>'stem:'+p));
  const external=n=>!occupied.has(n.layer+':'+n.position);
  const pressureNodes=d.nodes.filter(n=>{const rel=elementRelation(n.element,c.target);return external(n)&&rel.type==='control'&&rel.direction==='left-to-right';});
  const result=analyzeConflictTopology({candidateId:c.candidateId,target:c.target,completeHour:baseline.completeHour,formationState:c.formationState,
   monthSupports:local.observations.monthSupports,dayRoots:local.observations.dayRoots,daySeatStage:d.roots.find(r=>r.position==='day').positions.find(p=>p.position==='day').stage,
   pressureNodes,targetNodes:d.nodes.filter(n=>n.element===c.target),routes:r.routes,disruptions:ctx.disruptions});
  return {...result,baselineConditionalFormation:c.conditionalFormation,completenessCaveatState:c.completenessCaveatState,
   policyDisagreement:c.conditionalFormation==='formed'&&result.oppositionPrototype.status==='matched',sourceConditionalConclusion:null};
 });
 return {version:CONFLICT_TOPOLOGY_VERSION,status:baseline.status,completeHour:baseline.completeHour,candidates,selectedScenario:null,selectionAuthority:false,
  limitations:['development-exposed-prototype','no-validated-negative-sufficiency','direct-contact-not-effective-root-loss','no-source-policy-override']};
}
