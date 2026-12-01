import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/features/pattern/outcome-review-v10.js';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
// Labels are never input to the engine. Projection is limited to the
// existing output contract; a route, premise, or evidence order is not
// a confirmed degree of control. No proxy scoring.
export function observeRoleContrastBaseline(pillars){
 const saju=chartFromReference(pillars);
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const e=r.efficacyReview,m=e?.mechanismReview,d=r.decisionReview;
 if(!m||!d||e.status!=='diagnostic'||d.status!=='abstained'||r.selectionAuthority!==false||m.selectionAuthority!==false||d.selectionAuthority!==false||m.effective!==null||e.effective!==null)throw Error('baseline-contract');
 const roles=m.roleCapacity,output=m.outputSupplyContext;
 if(roles.status!=='diagnostic'||output.status!=='diagnostic'||roles.effectiveForce!==null||output.excessConfirmed!==null||output.deficiencyConfirmed!==null)throw Error('role-capacity-contract');
 if(roles.occurrences.some(a=>a.excessConfirmed!==null||a.deficiencyConfirmed!==null||a.effectiveForce!==null)||roles.tenGods.some(a=>a.excessConfirmed!==null||a.deficiencyConfirmed!==null))throw Error('role-authority');
 const reviews=new Map(r.reviews.map(q=>[q.candidateId,q]));
 const killing=[];
 for(const c of m.candidates){
  const q=reviews.get(c.candidateId);
  if(!q)throw Error('candidate-binding');
  if(q.family!=='killing')continue;
  const p=c.rolePriority,ks=p.killingStrategies,conditions=c.roleConditions;
  if(ks.effectConfirmed!==null||ks.preferredStrategy!==null||conditions.excessConfirmed!==null||conditions.deficiencyConfirmed!==null||p.demandReview.actualDemand!==null)throw Error('killing-authority');
  killing.push({candidateId:c.candidateId,status:ks.status,foodRoutes:ks.food.map(f=>({foodId:f.foodId,killingId:f.killingId,status:f.conditionalStatus,missing:[...f.unresolvedRequirements]})),mediationRoutes:ks.mediation.length,
   comparisons:conditions.routes.flatMap(x=>(x.interpretations??[]).filter(i=>['killing-heavy-output-light','output-heavy-killing-light'].includes(i.id)).map(i=>({id:i.id,evidence:i.evidence,excessConfirmed:i.excessConfirmed,deficiencyConfirmed:i.deficiencyConfirmed}))),
   actualControlDegree:null});
 }
 const visible=roles.occurrences.filter(o=>o.layer==='visible'&&!o.dayReference);
 const outputs=output.outputs.map(o=>({id:o.id,layer:o.layer,tenGod:o.tenGod,drainObservation:o.drainObservation,officerControlCount:o.officerControl.length,excessConfirmed:o.excessConfirmed}));
 const direct=m.roleCapacity.occurrences.filter(o=>!o.dayReference&&['식신','상관'].includes(o.tenGod));
 return {policy:r.version,decisionStatus:d.status,dayDirection:r.regulationStrength?.direction??null,dayPolicy:r.regulationStrength?.policy??null,
  candidateFamilies:[...new Set(r.reviews.map(q=>q.family))].sort(),
  visibleFood:visible.filter(o=>o.tenGod==='식신').length,visibleKilling:visible.filter(o=>o.tenGod==='편관').length,
  outputOccurrences:direct.length,outputs,killing,actualOutputExcess:output.excessConfirmed,actualControlDegree:null,decisionAuthority:false};
}
export function classifyRoleLabel(label,observation){
 if(label.axis==='day-master-direction'){
  const direction=observation.dayDirection;
  return {status:direction===null?'abstained':direction===label.value?'aligned-direction-hypothesis':'opposed-direction-hypothesis',value:direction,actualAgreement:null};
 }
 if(label.axis==='day-master-not-strong')return {status:'not-comparable',value:null,reason:'not-strong-not-equivalent-to-weak',actualAgreement:null};
 if(label.axis==='food-control-context')return {status:'unsupported-axis',value:null,reason:'route-structure-not-configuration-compatibility',actualAgreement:null};
 if(label.axis==='killing-control-degree')return {status:'abstained',value:observation.actualControlDegree,reason:'no-validated-control-degree-policy',actualAgreement:null};
 if(label.axis==='output-role-excess')return {status:'abstained',value:observation.actualOutputExcess,reason:'output-excess-explicitly-unresolved',actualAgreement:null};
 throw Error('unknown-label-axis');
}
