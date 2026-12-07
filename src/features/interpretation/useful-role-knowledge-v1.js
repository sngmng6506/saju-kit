import {elementRelation,stemInfo} from '../../core/elements.js';

const elements=['wood','fire','earth','metal','water'];
const methods={
 pattern:'격국의 성립·유지·구응에 필요한 역할',
 balance:'일간의 생조 또는 발산을 통한 균형 조절',
 climate:'계절에 따른 한난조습 조절',
 'pattern-functional':'특정 작용의 전환 또는 과중한 기능의 조절',
 'special-formation':'선택된 특수격 후보의 구조 유지'
};
const reasons={
 'unique-shared-pattern-role':'선택된 격국 후보들이 공유하는 우선 작용 오행이 하나임',
 'pattern-balance-intersection':'격국 역할과 억부 후보의 교집합이 하나임',
 'pattern-climate-intersection':'격국 역할과 기본 조후 후보의 교집합이 하나임',
 'competing-pattern-roles':'격국 역할 후보가 경합하여 단일 용신을 선택하지 않음',
 'balance-climate-intersection':'억부 후보와 기본 조후 후보의 교집합이 하나임',
 'single-nonadverse-balance-candidate':'방해 근거에 포함되지 않는 억부 후보가 하나임',
 'ordinary-output-first':'일반격의 신강 가정에서 발산을 우선하는 정책',
 'ordinary-resource-first':'일반격의 신약 가정에서 생조를 우선하는 정책',
 'competing-balance-candidates':'억부 후보가 경합함',
 'single-baseline-climate-element':'기본 조후 후보가 하나이며 다른 우선 판단이 정해지지 않음',
 'purpose-specific-alternative':'기능 전환 또는 조절 목적의 대안 역할',
 'preserve-selected-formation':'특수격 후보의 구조를 유지하는 목적',
 'no-discriminating-preference':'후보를 구분할 근거가 부족함'
};
export function listUsefulRoleMethodDescriptions(){return Object.entries(methods).map(([id,meaning])=>({id,meaning}));}
export function listUsefulRoleReasonDescriptions(){return Object.entries(reasons).map(([id,meaning])=>({id,meaning}));}
function roleFor(day,e){
 const r=elementRelation(day,e);
 return r.type==='same'?'동류':r.type==='generate'?(r.direction==='left-to-right'?'식상':'인성'):(r.direction==='left-to-right'?'재성':'관성');
}
export const USEFUL_ROLE_KNOWLEDGE_VERSION='useful-role-knowledge-v1-preview';
export function projectUsefulRoleKnowledge(packet,roles,routes,status,dayStem){
 const restricted=['partial','unavailable','provisional'].includes(status)||packet.formation.ordinaryApplicability==='unavailable';
 const base={version:USEFUL_ROLE_KNOWLEDGE_VERSION,empiricallyValidated:false,effectiveConfirmed:false,
 limitations:['element-direction-not-universal-benefit','pattern-anchor-distinct-from-useful-role','no-new-selection','no-event-prediction']};
 if(restricted)return {...base,scope:'restricted',useful:null,assistant:null,elements:[],patternAnchors:[]};
 const u=packet.useful,special=packet.specialInterpretation,ids=new Set(packet.pattern?.candidateIds??[]);
 const selected=special?[]:routes.filter(r=>ids.has(r.candidateId));
 const anchors=selected.flatMap(r=>r.patternAnchors.map(a=>({...structuredClone(a),candidateId:r.candidateId})));
 const actorById=new Map(roles.map(a=>[a.id,a]));
 const positives=selected.flatMap(r=>r.elementReading.positive.map(e=>({...structuredClone(e),candidateId:r.candidateId})));
 const negatives=selected.flatMap(r=>r.elementReading.negative.map(e=>({...structuredClone(e),candidateId:r.candidateId})));
 const day=stemInfo(dayStem).element;
 const rows=elements.map(element=>{
  const directions=[];
  if(u?.element===element)directions.push('preferred-useful');
  if(u?.candidateElements?.includes(element))directions.push('useful-candidate');
  if(packet.favorableElements.includes(element))directions.push('favorable');
  if(packet.unfavorableElements.includes(element))directions.push('adverse');
  if(packet.mixedElements.includes(element))directions.push('mixed');
  if(special?.conditionalElements.includes(element))directions.push('conditional');
  const specialRole=special?.roles.find(r=>r.element===element)??null;
  return {element,dayRelation:roleFor(day,element),directions:directions.length?directions:['unassigned'],
   actorIds:roles.filter(a=>a.element===element).map(a=>a.id),
   positiveRouteEvidence:positives.filter(e=>e.element===element),negativeRouteEvidence:negatives.filter(e=>e.element===element),
   specialRole:structuredClone(specialRole),effectiveConfirmed:false};
 });
 const a=packet.assistant;
 return {...base,scope:special?'special-formation-hypothesis':ids.size?'ordinary-pattern-hypothesis':'ordinary-family-unresolved',
 useful:u?{...structuredClone(u),methodMeaning:methods[u.method]??null,reasonMeaning:reasons[u.reason]??null,
  purposeEvidence:special?[]:roles.flatMap(a=>a.evidence.filter(e=>e.stance==='preferred'&&ids.has(e.candidateId)&&u.candidateElements.includes(a.element)).map(e=>({...structuredClone(e),element:a.element,tenGod:a.tenGod}))) }:null,
 assistant:a?{preferredActorId:a.preferredActorId,preferredActor:a.preferredActorId?structuredClone(actorById.get(a.preferredActorId)??null):null,candidates:structuredClone(a.candidates),meaning:'격국을 유지하거나 구응하는 보조 역할 후보'}:null,
 elements:rows,patternAnchors:anchors};
}
