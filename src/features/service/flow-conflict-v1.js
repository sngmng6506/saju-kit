import {analyzeFlowBottleneck,FLOW_BOTTLENECK_VERSION} from './flow-bottleneck-v1.js';
import {FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {SajuError} from '../../core/error.js';

export const FLOW_CONFLICT_VERSION='flow-conflict-v1-preview';
const unique=xs=>[...new Set(xs)];
const key=JSON.stringify;
// Structural pressure on an exact occurrence, not inferred loss of force.
export function projectFlowConflicts(base){
 const evidence=base.base.base;
 const graph=new Map(evidence.flow.edges.map(e=>[e.id,e]));
 const control=evidence.edgeEvidence.filter(e=>graph.get(e.edgeId).type==='control').flatMap(e=>e.alternatives.map(a=>({...a,graphEdgeId:e.edgeId})));
 const witnesses=base.paths.flatMap(p=>p.witnesses);
 const byTarget=new Map();
 for(const e of control){
 if(!byTarget.has(e.to))byTarget.set(e.to,[]);
 byTarget.get(e.to).push(e);
 }
 const contacts=witnesses.flatMap(w=>w.actorIds.flatMap((actorId,i)=>(byTarget.get(actorId)??[]).map(e=>({
 id:key([w.id,e.id]),witnessId:w.id,pressureId:e.id,targetActorId:actorId,sourceActorId:e.from,
 targetRole:i===0?'source':i===w.actorIds.length-1?'sink':'intermediate',
 sourceOnPath:w.actorIds.includes(e.from),sourceIndex:w.actorIds.includes(e.from)?w.actorIds.indexOf(e.from):null,
 targetIndex:i,pressureScreen:e.screen,pressureBlockers:e.blockers,actualObstruction:null
 }))));
 const byWitness=new Map();
 for(const c of contacts){if(!byWitness.has(c.witnessId))byWitness.set(c.witnessId,[]);byWitness.get(c.witnessId).push(c);}
 const pressures=control.map(e=>{
 const affected=contacts.filter(c=>c.pressureId===e.id),affectedIds=new Set(affected.map(c=>c.witnessId));
 return {id:e.id,graphEdgeId:e.graphEdgeId,sourceActorId:e.from,targetActorId:e.to,screen:e.screen,blockers:e.blockers,contactIds:affected.map(c=>c.id),affectedWitnessIds:[...affectedIds],internalWitnessIds:unique(affected.filter(c=>c.sourceOnPath).map(c=>c.witnessId)),endpointReviews:base.endpoints.filter(g=>g.witnessIds.some(id=>affectedIds.has(id))).map(g=>({
 endpointId:g.id,exposedWitnessIds:g.witnessIds.filter(id=>affectedIds.has(id)),unexposedWitnessIds:g.witnessIds.filter(id=>!affectedIds.has(id)),allObservedWitnessesExposed:g.witnessIds.every(id=>affectedIds.has(id)),mandatoryInteriorTarget:g.mandatoryInteriorActorIds.includes(e.to),actualObstruction:null
 })),actualObstruction:null};
 });
 const endpoints=base.endpoints.map(g=>{
 const ws=g.witnessIds.map(id=>({id,contacts:byWitness.get(id)??[]}));
 const pressureIds=unique(ws.flatMap(w=>w.contacts.map(c=>c.pressureId)));
 const exposedWitnessIds=ws.filter(w=>w.contacts.length).map(w=>w.id);
 const unexposedWitnessIds=ws.filter(w=>!w.contacts.length).map(w=>w.id);
 return {endpointId:g.id,pressureIds,exposedWitnessIds,unexposedWitnessIds,
 allObservedWitnessesExposed:unexposedWitnessIds.length===0,
 commonPressureIds:pressureIds.filter(id=>ws.every(w=>w.contacts.some(c=>c.pressureId===id))),
 pressuredMandatoryActorIds:g.mandatoryInteriorActorIds.filter(id=>byTarget.has(id)),
 actualObstruction:null};
 });
 return {contacts,pressures,endpoints};
}
export function analyzeFlowConflict(input){
 if(!input||input.policy!==FLOW_CONFLICT_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION)throw new SajuError('flow-conflict-input','유통 상충 정책을 확인해 주세요.');
 const base=analyzeFlowBottleneck({...input,policy:FLOW_BOTTLENECK_VERSION});
 return {version:FLOW_CONFLICT_VERSION,convention:base.convention,status:base.status,base,...projectFlowConflicts(base),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['exact-occurrence-control-contact-not-blockage','unexposed-not-protected','all-observed-paths-not-all-possible-paths','partial-absence-not-negative-evidence','internal-control-not-classical-reverse-pattern','no-force-or-formation-judgment']};
}
