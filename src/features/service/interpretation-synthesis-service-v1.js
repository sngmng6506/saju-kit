import {projectCompoundExplanation} from './compound-explanation-v1.js';
import {SajuError} from '../../core/error.js';
import {buildChartKnowledge,projectPreparedChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {projectInterpretationUnits} from '../interpretation/interpretation-units-v1.js';
import {projectInterpretationConflict} from '../interpretation/interpretation-conflict-v1.js';
import {projectInterpretationMethods} from '../interpretation/interpretation-methods-v1.js';
import {projectInterpretationPriority} from '../interpretation/interpretation-priority-v1.js';
import {projectAuxiliaryFunction} from '../auxiliary/auxiliary-function-v1.js';
import {projectAuxiliaryTemporal} from '../auxiliary/auxiliary-temporal-v1.js';
export const INTERPRETATION_SYNTHESIS_SERVICE_VERSION='interpretation-synthesis-service-v1-preview';
export function analyzeInterpretationSynthesisService(input){return buildSynthesisService(input,false);}
// Internal preview adapter; legacy public packet remains byte-identical.
export function buildSynthesisService(input,captureCompound=false,prepared=null){
 if(!input||input.policy!==INTERPRETATION_SYNTHESIS_SERVICE_VERSION||!input.birth)throw new SajuError('interpretation-synthesis-input','종합 판단 서비스 정책과 출생 정보를 확인해 주세요.');
 const detail=input.detail??'summary';
 if(!['summary','full'].includes(detail))throw new SajuError('interpretation-synthesis-detail','종합 판단 출력 범위를 확인해 주세요.');
 const b=prepared?projectPreparedChartKnowledge(prepared,input):buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound});
 const t=input.target===undefined?null:projectAuxiliaryTemporal(b,input);
 const a=t?.natal??projectAuxiliaryFunction(b,input);
 const r=projectInterpretationPriority(projectInterpretationMethods(projectInterpretationConflict(projectInterpretationUnits(b.knowledge)),b.methodEvidence),a);
 const packet=projectSynthesisPacket(r,{detail,temporalKnowledge:b.knowledge.temporalKnowledge,auxiliaryTemporal:t,domains:b.knowledge.domainKnowledge});
 return captureCompound?{packet,compound:projectCompoundExplanation(packet,b.compoundEvidence)}:packet;
}
// Keep all native route states and raw conditions. Summary removes repeated
// projections and unused star lookup rows, not adverse or alternative evidence.
export function projectSynthesisPacket(r,{detail,temporalKnowledge,auxiliaryTemporal,domains}){
 const base={version:INTERPRETATION_SYNTHESIS_SERVICE_VERSION,detail,status:r.status,judgmentStatus:r.judgmentStatus,judgment:r.judgment,priority:r.priority,units:r.units,routes:r.routes,objectives:r.objectives,actors:r.actors,conflictReview:r.conflictReview,recoveryLinks:r.recoveryLinks,conditions:r.conditions,special:r.special,alternatives:r.alternatives,methodReview:r.methodReview,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...r.limitations,'summary-omits-unmatched-star-lookup-rules','temporal-sampled-not-event-prediction','domain-themes-not-personal-outcomes']};
 if(r.status==='restricted')return {...base,domains:null,auxiliary:null,temporal:null,full:null};
 const a=r.auxiliary,s=a.shinsal,t=auxiliaryTemporal;
 const ruleKeys=new Set([...s.observations.map(o=>o.ruleKey),...(t?.starGroups??[]).flatMap(g=>g.ruleKeys)]);
 const rules=s.rules.filter(x=>ruleKeys.has(x.key)),sourceIds=new Set(rules.flatMap(x=>[...x.sourceIds,...x.variantIds]));
 const auxiliary={...a,shinsal:{...s,rules,sources:s.sources.filter(x=>sourceIds.has(x.id)),ruleCoverage:'observed-natal-or-projected-transit'}};
 const temporal=t?{status:t.status,knowledge:temporalKnowledge,calendar:t.transit.calendar,daeun:t.transit.daeun,layers:t.layers,arrivals:t.transit.arrivals,stageCells:t.stageCells,starGroups:t.starGroups,arrivalRoles:t.arrivalRoles,actualImpact:null,limitations:[...t.limitations,...(temporalKnowledge?.limitations??[])]}:null;
 return {...base,domains,auxiliary,temporal,full:detail==='full'?{interpretation:r,auxiliaryTemporal:t,temporalKnowledge,domains}:null};
}

// Separate preview policy; legacy synthesis is returned unchanged alongside
// request-local compound evidence. No selection or effective-force promotion.
export const COMPOUND_EXPLANATION_VERSION='compound-explanation-v1-preview';
export function analyzeCompoundExplanation(input){
 if(!input||input.policy!==COMPOUND_EXPLANATION_VERSION)throw new SajuError('compound-explanation-policy','복합 해설 정책을 명시해야 합니다.');
 const {packet,compound}=buildSynthesisService({...input,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION},true);
 return {version:COMPOUND_EXPLANATION_VERSION,packet,compound};
}
