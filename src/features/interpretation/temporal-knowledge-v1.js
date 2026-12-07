import {describeTenGod} from './ten-god-knowledge-v1.js';
import {describeMechanismRule} from './mechanism-knowledge-v1.js';
export const TEMPORAL_KNOWLEDGE_VERSION='temporal-knowledge-v1-preview';
const layerLabels={daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'};
const arrivalMeanings={
 'preferred-element-match':'원국의 우선 용신 후보와 같은 오행의 유입',
 'favorable-element-match':'원국의 지지 오행 후보와 같은 오행의 유입',
 'adverse-element-match':'원국의 방해 오행 후보와 같은 오행의 유입',
 mixed:'원국에서 지지와 방해가 혼재하는 오행의 유입',
 'useful-candidate-match':'아직 단일 선택되지 않은 용신 후보와 같은 오행의 유입',
 'conditional-role-match':'특수격의 조건부 역할에 해당하는 오행의 유입',
 unassigned:'원국에서 기능 방향이 정해지지 않은 오행의 유입'
};
const directions={
 'maintenance-candidate':'기존 필요 역할을 유지하거나 지원할 가능성',
 'injury-candidate':'기존 필요 역할이 제한될 가능성',
 'pressure-increase-candidate':'기존 방해 또는 부담 역할을 지원할 가능성',
 'recovery-candidate':'기존 방해 요소가 제어될 가능성',
 'pressure-relief-candidate':'기존 부담 요소가 제어될 가능성',
 'opposition-candidate':'특수격 유지 방향과 반대되는 역할의 유입',
 'conditional-review':'조건에 따라 의미가 달라지는 역할',
 'context-review':'직접적인 기능 방향을 결정하지 못함'
};
const reviewMeanings={'mixed-review':'지원과 방해가 동시에 검토됨','support-review':'지원 또는 회복 방향의 후보','pressure-review':'손상 또는 부담 증가 방향의 후보','context-review':'기능 방향 미정','maintenance-review':'특수격 유지 방향의 후보','opposition-review':'특수격 반대 방향의 후보','conditional-review':'조건부 역할 검토'};
const routeKnowledge=r=>({...structuredClone(r),knowledge:describeMechanismRule(r.ruleId),noveltyMeaning:r.novelty==='new-rule-type'?'원국의 동일 규칙이 관찰되지 않은 신규 구조 후보':'원국과 같은 규칙에 새로운 참여자가 결합한 후보'});
export function projectTemporalKnowledge(result){
 const t=result.temporal;
 const base={version:TEMPORAL_KNOWLEDGE_VERSION,status:result.status,temporalStatus:t.status,daeun:structuredClone(t.daeun),actualImpact:null,empiricallyValidated:false,limitations:['arrival-match-not-effective-impact','new-binding-not-confirmed-formation','no-layer-weight-or-event-prediction','no-exact-transition-claim']};
 if(result.status!=='diagnostic'||t.status!=='diagnostic')return {...base,scope:'restricted',layers:[],jointRoutes:[],domains:{}};
 const layers=t.arrivals.map(l=>{
  const changes=(t.mechanismChanges.find(c=>c.layer===l.layer)?.changes??[]).map(c=>({...structuredClone(c),knowledge:describeMechanismRule(c.ruleId),meaning:reviewMeanings[c.status]??null,signals:c.signals.map(s=>({...structuredClone(s),meaning:directions[s.direction]??null}))}));
  const special=t.specialFormation.find(s=>s.layer===l.layer);
  return {layer:l.layer,label:layerLabels[l.layer]??l.layer,pillar:l.pillar,arrivals:l.arrivals.map(a=>({...structuredClone(a),knowledge:describeTenGod(a.tenGod),meaning:arrivalMeanings[a.stance]??null})),existingChanges:changes,newRoutes:t.newRoutes.filter(r=>r.requiredTransitLayers.length===1&&r.requiredTransitLayers[0]===l.layer).map(routeKnowledge),specialFormation:special?{...structuredClone(special),meaning:reviewMeanings[special.status]??null,signals:special.signals.map(s=>({...structuredClone(s),meaning:directions[s.direction]??null}))}:null,actualImpact:null};
 });
 const domains=Object.fromEntries(Object.entries(t.domains).map(([id,d])=>[id,{...structuredClone(d),layers:d.layers.map(l=>({...structuredClone(l),meaning:reviewMeanings[l.status]??null}))}]));
 return {...base,scope:'conditional-temporal-knowledge',layers,jointRoutes:t.newRoutes.filter(r=>r.requiredTransitLayers.length>1).map(routeKnowledge),domains};
}
