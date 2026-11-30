import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';
import {observeGroundedSupply} from '../../src/features/pattern/outcome-grounded-supply.js';

// Research adapter only. The production owners remain unchanged.
// No ordinary-pattern selection, strength hypothesis or role demand is imported.
export function observeSharedActionContext({saju}={}){
 const stemForce=analyzeStemForceEvidence({saju});
 const prior={completeHour:stemForce.completeHour,stemForce,relativeForce:observeRelativeForce(stemForce)};
 const formation=analyzeFormationEvidence({saju});
 const root=observeRootContext(prior,formation);
 const supply=observeGroundedSupply(prior,root);
 const expected=prior.completeHour?'diagnostic':'partial';
 if(root.status!==expected||supply.status!==expected)
  return {version:'shared-action-context-v1',status:'invalid-evidence',rootStatus:root.status,supplyStatus:supply.status,occurrences:[],actions:[],decisionAuthority:false};
 const occurrences=root.occurrences.map(r=>({
  occurrenceId:r.id,rootAxes:r.rootAxes,uncontestedRootIds:r.uncontestedRootIds,contestedRootIds:r.contestedRootIds,
  seasonal:r.seasonal,rootEffect:null
 }));
 const actions=supply.actions.map(a=>({
  edgeId:a.edgeId,from:a.from,to:a.to,kind:a.kind,sourceBasis:a.sourceBasis,
  sourceGroundedPathIds:a.sourceGroundedPathIds,sourceScreenedPathIds:a.sourceScreenedPathIds,
  targetDirectRootState:a.targetDirectRootState,targetAccess:a.targetAccess,
  sourcePressure:a.sourcePressure,targetPressure:a.targetPressure,contextBlockers:a.contextBlockers,
  generationScreen:a.generationScreen,controlComparison:a.controlComparison,effective:null
 }));
 return {version:'shared-action-context-v1',status:expected,completeHour:prior.completeHour,occurrences,actions,decisionAuthority:false};
}
