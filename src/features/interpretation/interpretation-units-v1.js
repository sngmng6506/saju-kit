import {SajuError} from '../../core/error.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from './chart-knowledge-v12.js';
import {projectDeepReading} from '../service/deep-reading-v1.js';
export const INTERPRETATION_UNITS_VERSION='interpretation-units-v1-preview';
const copy=structuredClone;
const unique=xs=>[...new Set(xs)];
export function analyzeInterpretationUnits(input){
 if(!input||input.policy!==INTERPRETATION_UNITS_VERSION||input.target!==undefined)throw new SajuError('interpretation-units-input','원국 종합 해석 정책을 확인해 주세요.');
 return projectInterpretationUnits(buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION}).knowledge);
}
// Trusted request-local projection. Explicit native references are not inferred
// from a shared actor, symbolic meaning or the internal format of an opaque ID.
export function projectInterpretationUnits(k){
 const d=projectDeepReading(k),p=k.patternKnowledge,j=k.judgment;
 const base={version:INTERPRETATION_UNITS_VERSION,judgmentStatus:k.status,judgment:copy(j),selectionAuthority:false,empiricallyValidated:false,limitations:['native-preference-not-global-ranking','actor-overlap-not-objective-support','opaque-objective-reference-not-route-id','no-new-efficacy']};
 const empty={units:[],routes:[],objectives:[],actors:[],recoveryLinks:[],conditions:[],special:null,alternatives:[]};
 if(d.status==='restricted')return {...base,...empty,status:'restricted'};
 const actors=k.tenGodKnowledge.tenGods.flatMap(t=>t.occurrences);
 if(j.formation.family)return {...base,...empty,status:'special',actors:copy(actors),special:{family:j.formation.family,evidence:copy(p.specialEvidence),interpretation:copy(j.specialInterpretation)},alternatives:copy(d.alternatives)};
 const routes=d.routes,ids=unique(p.selection.candidateIds??[]);
 const objectives=d.objectives.map((o,i)=>{
  const local=routes.filter(r=>r.candidateId===o.candidateId);
  const exact=o.route?local.filter(r=>r.ruleId===o.route.ruleId&&r.witnessId===o.route.witnessId&&r.state===o.route.structuralState):[];
  const overlap=local.filter(r=>Object.values(r.participants??{}).some(a=>o.actorIds.includes(a?.id)));
  return {...copy(o),id:JSON.stringify([o.candidateId,o.mechanism,o.reference,i]),routeBinding:{status:exact.length===1?'linked':exact.length>1?'ambiguous':o.route?'unresolved':'reference-not-exposed',routeId:exact.length===1?exact[0].id:null},contextRouteIds:overlap.map(r=>r.id),effective:null};
 });
 const units=ids.map(candidateId=>{
  const local=routes.filter(r=>r.candidateId===candidateId),os=objectives.filter(o=>o.candidateId===candidateId);
  const evidence=p.ordinaryEvidence.find(e=>e.candidateId===candidateId);
  const routeIds=local.map(r=>r.id);
  return {id:JSON.stringify(['candidate',candidateId]),candidateId,family:p.selection.family,anchors:copy(evidence?.anchors??[]),routeIds,objectiveIds:os.map(o=>o.id),preferredObjectiveIds:os.filter(o=>o.priority==='preferred-interpretation').map(o=>o.id),candidateLocalObjectiveIds:os.filter(o=>o.priority==='candidate-local-preference').map(o=>o.id),alternativeObjectiveIds:os.filter(o=>o.priority==='conditional-alternative').map(o=>o.id),groups:Object.fromEntries(Object.entries(d.groups).map(([g,rs])=>[g,rs.filter(id=>routeIds.includes(id))])),effective:null};
 });
 return {...base,status:ids.length?'ordinary':'family-unresolved',units,routes,objectives,actors:copy(actors),recoveryLinks:d.recoveryLinks,conditions:d.conditions,special:null,alternatives:copy(d.alternatives)};
}
