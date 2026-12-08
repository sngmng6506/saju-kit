import {projectFunctionalObjectives} from './domain-functional-objectives-v1.js';

// Editorial descriptions of native rule IDs. Do not infer a complete classical
// formation from a local witness. Different witnesses remain separate.
const profiles={
 "officer-wealth-resource-support-loss":["재인합에 따른 정관 지원 손실 검토","재성과 인성의 합으로 정관의 생조 및 보호 경로가 제한될 가능성; 정관 자체의 직접 손상이나 합의 효력은 미확정"],
 "officer-branch-output-damage":["지지 식상 집합의 정관 손상 검토","일간이 생하는 지지 집합 오행이 정관을 극하는 경로; 합화 및 집합 작용력은 미확정이며 식신·상관의 음양 구분은 부여하지 않음"],
 "officer-branch-resource-rescue":["인성의 지지 식상 집합 조절 검토","인성이 정관을 극하는 지지 집합 오행을 제어하는 구응 후보; 집합 작용 및 실제 정관 보존은 미확정"],
 "blade-hidden-controller-combine-output":["양인격 지장간 관살의 합에 의한 보호 검토","인성이 관살을 극하는 식상과 합하여 지장간 관살의 제어 기능을 보존하는 후보; 합의 효력과 지장간 접근은 미확정"],
 "blade-hidden-controller-resource-control":["양인격 지장간 관살의 인성 보호 검토","인성이 관살을 극하는 식상을 제어하여 지장간 관살을 보호하는 후보; 인성 작용력과 지장간 접근은 미확정"],
 'officer-wealth':['재생관','재성이 정관을 생하여 책임 구조를 지원하는 경로'],
 'wealth-officer':['재생관','재성이 정관으로 이어지는 활용 경로'],
 'officer-resource':['관인상생 검토','정관에서 인성으로 이어지는 보호 경로'],
 'resource-officer':['관인상생 검토','정관이 인성을 생하는 경로'],
 'resource-killing':['살인상생 검토','칠살이 인성을 생하는 경로'],
 'officer-hurting':['상관견관','상관이 정관을 극하는 경로'],
 'officer-killing-mix':['관살혼잡 검토','정관과 칠살의 공존 및 역할 충돌 검토'],
 'officer-resource-rescue':['인성제상호관','인성이 상관을 제어하여 정관을 보호하는 구응 후보'],
 'officer-combine-killing':['합살유관 검토','칠살과의 합을 통한 정관 보존 후보'],
 'wealth-food':['식신생재','식신의 발산이 재성으로 이어지는 경로'],
 'food-wealth':['식신생재','식신의 생산 기능이 재성으로 이어지는 경로'],
 'wealth-peer':['비겁쟁재','비겁이 재성을 극하는 경로'],
 'wealth-killing':['재생살','재성이 칠살의 작용을 지원하는 경로'],
 'killing-wealth':['재생살','재성이 제어되지 않은 칠살을 지원할 가능성'],
 'wealth-food-mediation':['식상통관','비겁에서 식상을 거쳐 재성으로 이어지는 구응 후보'],
 'wealth-officer-rescue':['관제비겁호재','정관이 비겁을 제어하여 재성을 보호하는 후보'],
 'wealth-food-controls-killing':['식신제살·생재 검토','식신이 칠살을 제어하면서 재성을 생하는 구응 후보'],
 'wealth-combine-killing':['합살호재 검토','칠살과의 합을 통한 재성 보존 후보'],
 'resource-wealth':['재극인','재성이 인성을 극하는 경로; 인성의 필요 여부에 따라 의미가 달라짐'],
 'resource-peer-rescue':['비겁호인','겁재가 재성을 제어하여 인성을 보호하는 후보'],
 'resource-combine-wealth':['합재호인 검토','재성과의 합을 통한 인성 보존 후보'],
 'food-owl':['편인극식','편인이 식신을 극하는 경로; 실제 탈식 여부는 미확정'],
 'food-wealth-rescue':['재제편인호식','재성이 편인을 제어하고 식신의 기능을 보호하는 후보'],
 'killing-food':['식신제살','식신이 칠살을 제어하는 경로; 일간의 감당 조건을 함께 검토'],
 'killing-resource-blocks-food':['인성의 제살 방해','인성이 식상을 극하여 칠살 제어를 방해하는 후보'],
 'killing-wealth-removes-resource':['재제인·제살 회복','재성이 인성을 제어하여 식상의 제살 기능을 보존하는 후보'],
 'hurting-wealth':['상관생재','상관의 발산이 재성으로 이어지는 경로'],
 'hurting-resource':['상관패인 검토','인성이 상관의 발산을 조절하는 경로'],
 'hurting-officer-conflict':['상관견관','상관이 정관을 극하는 경로; 계절적 예외 검토'],
 'hurting-winter-metal-water-officer-exception':['금수상관 견관 예외 검토','겨울 금 일간의 월지 수 상관과 투출 정관의 조건부 예외 검토; 상관 투출 여부, 재성·인성의 실제 기능, 정관 통근 및 조후 적절성을 함께 검토하며 예외 성립은 미확정'],
 'hurting-wealth-killing':['상관생재·재생살','상관에서 재성을 거쳐 칠살로 이어지는 압력 경로'],
 'hurting-combine-killing':['합살호재 검토','칠살과의 합을 통한 재성 보존 후보'],
 'blade-controller':['관살제인 검토','관살이 양인 명식의 일간을 제어하는 경로'],
 'blade-controller-damage':['제인 역할 손상','식상이 양인을 제어하는 관살을 극하는 경로'],
 'blade-resource-rescue':['인성호관살','인성이 식상을 제어하여 관살의 제어 기능을 보호하는 후보'],
 'peer-officer':['관성조절비겁 검토','정관이 건록·월겁 명식의 일간을 제어하는 경로'],
 'peer-wealth-output':['식상생재','일간에서 식상을 거쳐 재성으로 이어지는 활용 경로'],
 'peer-officer-hurting':['상관극관','상관이 일간을 제어하는 정관을 극하는 경로'],
 'peer-wealth-killing':['재생살','재성이 칠살을 생하고 칠살이 일간을 극하는 경로'],
 'peer-combine-hurting':['합상호관 검토','상관과의 합을 통한 정관 보존 후보'],
 'peer-combine-killing':['합살호재 검토','칠살과의 합을 통한 재성 보존 후보'],
 "resource-secondary-officer-damage":["인격의 부차적 정관 손상 검토","식상이 인성에 연결된 부차적 정관을 극하는 경로; 정관의 관련성과 지장간 접근 조건은 별도 검토"],
 "wealth-secondary-officer-damage":["재격의 부차적 정관 손상 검토","식상이 재성에 연결된 부차적 정관을 극하는 경로; 실제 손상 여부는 미확정"],
 "resource-secondary-officer-resource-rescue":["인격의 부차적 정관 보호 검토","인성이 식상을 극하여 인격과 관련된 부차적 정관을 보호하는 후보"],
 "wealth-secondary-officer-resource-rescue":["재격의 부차적 정관 보호 검토","인성이 식상을 극하여 재격과 관련된 부차적 정관을 보호하는 후보"],
 "resource-output-regulation":["인성 생조 이후 식상 발산 검토","인성이 일간을 생하고 일간이 식상을 생하는 경로; 신강 및 인성 과잉 조건 검토"],
 "resource-wealth-regulation":["과중한 인성의 재성 조절 검토","재성이 일간을 생하는 인성을 극하는 경로; 필요한 인성의 보존과 과잉 조절을 구분"],
 "killing-food-regulation":["칠살의 식신 조절 검토","식신이 일간을 극하는 칠살을 제어하는 경로; 필요한 제어 기능의 보존 여부 검토"],
 "blade-food-regulation":["양인격의 칠살 조절 검토","식신이 양인 명식의 칠살을 제어하는 경로; 필요한 제인 기능을 제거하지 않는 조건 검토"],
 "blade-hidden-controller-damage":["양인격 지장간 관살 손상 검토","식상이 일간을 제어하는 지장간 관살을 극하는 경로; 지장간 접근과 실제 제어력은 미확정"]
};
const objectiveProfiles={
 'killing-resource-functional-transition':['식신에서 살인으로의 기능 전환','식신 활용보다 칠살을 인성으로 연결하는 대안의 검토'],
 'positioned-food-wealth-killing':['식신·재성·칠살의 배치 예외','배치에 따른 식신 제어와 재생살 압력의 동시 검토'],
 'excess-resource-moderation':['과중한 인성의 조절','필요한 인성의 손상과 과잉 인성의 조절을 구분']
};
export const MECHANISM_KNOWLEDGE_VERSION='mechanism-knowledge-v1-preview';
function describe(table,key){
 if(!Object.hasOwn(table,key))return null;
 const [label,meaning]=table[key];return {label,meaning,scope:'traditional-structural-description'};
}
export function listMechanismRules(){return Object.keys(profiles).map(ruleId=>({ruleId,...describeMechanismRule(ruleId)}));}
export function describeMechanismRule(ruleId){return describe(profiles,ruleId);}
export function listFunctionalObjectiveDescriptions(){return Object.keys(objectiveProfiles).map(objectiveId=>({objectiveId,...describe(objectiveProfiles,objectiveId)}));}
export function projectMechanismKnowledge(packet,routes,readings,roles,status){
 const restricted=['partial','unavailable','provisional'].includes(status)||packet.formation.ordinaryApplicability==='unavailable';
 const ids=new Set(packet.pattern?.candidateIds??[]);
 const active=!restricted&&!packet.specialInterpretation&&ids.size>0;
 const witnesses=[];
 if(active)for(const c of routes.filter(r=>ids.has(r.candidateId)&&r.family===packet.pattern.family)){
  const add=(r,kind,threat=null)=>witnesses.push({candidateId:c.candidateId,kind,ruleId:r.ruleId,witnessId:r.witnessId,knowledge:describeMechanismRule(r.ruleId),
   structuralState:r.structuralState,conditions:structuredClone(r.conditions),participants:structuredClone(r.roles),source:r.source,threat:structuredClone(threat),effective:null});
  for(const r of c.support)add(r,'support');
  for(const r of c.damage)add(r,'damage');
  for(const t of c.rescue)for(const r of t.alternatives)add(r,'rescue',t.threat);
  for(const r of c.regulation)add(r,'regulation');
  for(const r of c.exceptions)add(r,'exception');
 }
 const objectives=active?projectFunctionalObjectives(packet,readings,roles).map(o=>({...o,knowledge:describe(objectiveProfiles,o.mechanism)})):[];
 return {version:MECHANISM_KNOWLEDGE_VERSION,scope:restricted?'restricted':packet.specialInterpretation?'special-formation-excluded':active?'selected-ordinary-hypothesis':'ordinary-family-unresolved',
  witnesses,objectives,unmappedRuleIds:[...new Set(witnesses.filter(w=>!w.knowledge).map(w=>w.ruleId))],
  empiricallyValidated:false,limitations:['local-witness-not-confirmed-classical-formation','opposed-routes-retained-not-endorsed','no-new-priority-or-efficacy']};
}
