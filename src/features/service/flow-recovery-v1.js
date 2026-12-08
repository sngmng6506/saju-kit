import {analyzeFlowConflict,FLOW_CONFLICT_VERSION} from './flow-conflict-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {projectWholeChartFlowRemedies} from './whole-chart-flow-remedies-v1.js';
import {SajuError} from '../../core/error.js';

export const FLOW_RECOVERY_VERSION='flow-recovery-v1-preview';
const unique=xs=>[...new Set(xs)];
const key=JSON.stringify;
export function projectFlowRecovery(base){
 const native=projectWholeChartFlowRemedies(base.base.base.base);
 const relevant=base.pressures.filter(p=>p.affectedWitnessIds.length);
 const byPressure=new Map();
 for(const p of native.pressureReviews)for(const a of p.alternatives){
 if(!byPressure.has(a.threatId))byPressure.set(a.threatId,[]);
 byPressure.get(a.threatId).push(a);
 }
 const alternatives=relevant.flatMap(p=>(byPressure.get(p.id)??[]).map(a=>({...a,id:key([a.threatId,a.kind,a.helperId,a.edgeIds]),actualRecovery:null})));
 const pressureReviews=relevant.map(p=>{
 const rows=alternatives.filter(a=>a.threatId===p.id);
 return {pressureId:p.id,alternativeIds:rows.map(a=>a.id),helperIds:unique(rows.map(a=>a.helperId)),candidateObserved:rows.length?true:base.status==='partial'?null:false,screenMet:base.status==='partial'?null:rows.some(a=>a.screenMet===true),actualRecovery:null};
 });
 const helpers=unique(alternatives.map(a=>a.helperId)).map(helperId=>{
 const rows=alternatives.filter(a=>a.helperId===helperId);
 return {helperId,alternativeIds:rows.map(a=>a.id),pressureIds:unique(rows.map(a=>a.threatId)),kinds:unique(rows.map(a=>a.kind)),actualRecovery:null};
 });
 const reviews=new Map(pressureReviews.map(p=>[p.pressureId,p]));
 const endpoints=base.endpoints.map(g=>{
 const missing=g.pressureIds.filter(id=>reviews.get(id)?.candidateObserved===false),unknown=g.pressureIds.filter(id=>reviews.get(id)?.candidateObserved===null);
 const withCandidate=g.pressureIds.filter(id=>reviews.get(id)?.candidateObserved===true);
 const commonHelperIds=helpers.filter(h=>g.pressureIds.length&&g.pressureIds.every(id=>h.pressureIds.includes(id))).map(h=>h.helperId);
 const perWitness=base.base.endpoints.find(e=>e.id===g.endpointId).witnessIds.map(witnessId=>{
 const pressureIds=unique(base.contacts.filter(c=>c.witnessId===witnessId).map(c=>c.pressureId));
 return {witnessId,pressureIds,withCandidateIds:pressureIds.filter(id=>reviews.get(id)?.candidateObserved===true),allHaveCandidate:!pressureIds.length?null:pressureIds.every(id=>reviews.get(id)?.candidateObserved===true)?true:pressureIds.some(id=>reviews.get(id)?.candidateObserved===false)?false:null,actualRecovery:null};
 });
 return {endpointId:g.endpointId,pressureIds:g.pressureIds,withCandidateIds:withCandidate,withoutCandidateIds:missing,unknownCandidateIds:unknown,commonHelperIds,perWitness,allHaveCandidate:!g.pressureIds.length?null:missing.length?false:unknown.length?null:true,actualRecovery:null};
 });
 return {alternatives,pressureReviews,helpers,endpoints};
}
export function analyzeFlowRecovery(input){
 if(!input||input.policy!==FLOW_RECOVERY_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION)throw new SajuError('flow-recovery-input','유통 회복 관찰 정책을 확인해 주세요.');
 const base=analyzeFlowConflict({...input,policy:FLOW_CONFLICT_VERSION});
 return {version:FLOW_RECOVERY_VERSION,convention:base.convention,status:base.status,base,...projectFlowRecovery(base),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['existing-native-remedy-candidates-only','same-helper-not-joint-feasibility','candidate-coverage-not-effective-recovery','no-pressure-cancellation','partial-absence-unknown','no-new-useful-element-judgment']};
}
