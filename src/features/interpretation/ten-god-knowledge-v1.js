// General symbolic vocabulary; no personality classification or new role inference.
const profiles={
 '비견':['동류','자기 기준과 동등한 관계','독립적 활동, 협력','자원 경쟁, 자기 기준의 충돌'],
 '겁재':['동류','공유와 경쟁 및 자원 배분','협력, 재성 손상에 대한 조절','쟁재, 경쟁 관계'],
 '식신':['식상','생산과 지속적 표현','생재, 제살','극식, 감당 조건'],
 '상관':['식상','표현과 기존 제약에 대한 반응','생재, 패인, 조건부 제살','극관, 발산과 책임의 충돌'],
 '정재':['재성','정해진 교환과 자원 관리','자원 유지, 생관','쟁재, 과중한 재성'],
 '편재':['재성','다양한 교환과 자원 운용','자원 활용, 생관','쟁재, 무제어 생살'],
 '정관':['관성','질서와 책임 및 규범','책임 구조, 생인','극관, 관살 혼잡'],
 '편관':['관성','압력과 통제 및 대응','제살, 살인상생','무제어 압력, 제살 방해'],
 '정인':['인성','수용과 보호 및 지식','생조, 관인상생','필요한 인성의 손상, 과중한 생조'],
 '편인':['인성','선택적 수용과 탐구','생조, 살인상생','극식, 과중한 인성']
};
const purposeText={
 'monthly-pattern-origin':'격국의 월령 근거',
 'pattern-support-or-rescue':'격국 유지 또는 구응에 참여하는 후보',
 'pattern-damage':'격국을 방해할 수 있는 작용',
 'regulation-candidate':'과부족 또는 작용 조절 후보',
 'killing-resource-mediation':'칠살을 인성으로 연결하는 역할 후보',
 'killing-resource-mediation-source':'살인상생 경로의 칠살 참여 근거',
 'positioned-food-control':'배치 조건을 충족한 식신 제어 후보',
 'food-control':'식신의 제어 작용 후보',
 'wealth-killing-pressure':'재성에서 칠살로 이어지는 압력 후보',
 'killing-pressure':'칠살의 압력 후보',
 'moderate-excess-resource':'과중한 인성을 조절하는 역할 후보',
 'pattern-assistant':'격국의 우선 보조 역할 후보'
};
const stanceText={
 preferred:'현재 선택된 판단의 우선 역할 후보',support:'현재 판단을 지원하는 역할 후보',
 adverse:'현재 판단을 방해할 수 있는 역할 후보',mixed:'동일 위치에서 지지와 방해가 함께 검토됨',
 tradeoff:'한 기능의 손상과 다른 기능의 활용을 함께 검토',conditional:'조건을 충족할 때 검토할 역할',
 'pattern-anchor':'격국의 근거',unassigned:'관찰되었으나 기능 방향 미정',
 'alternative-only':'대안 명식에서만 검토',partial:'출생 정보 부족으로 역할 미정'
};
const specialStances={useful:'preferred',favorable:'support',adverse:'adverse',conditional:'conditional'};
export const TEN_GOD_KNOWLEDGE_VERSION='ten-god-knowledge-v1-preview';
export function describeTenGod(god){
 if(typeof god!=='string'||!Object.hasOwn(profiles,god))return null;
 const [group,meaning,constructiveThemes,pressureThemes]=profiles[god];
 return {tenGod:god,group,meaning,constructiveThemes,pressureThemes,scope:'general-symbolic-context'};
}
export function projectTenGodKnowledge(packet,roles=[],status){
 const restricted=['partial','unavailable','provisional'].includes(status)||packet.formation.ordinaryApplicability==='unavailable';
 const ids=new Set(packet.pattern?.candidateIds??[]);
 const special=packet.specialInterpretation;
 const specialById=new Map(special?.roles.flatMap(r=>r.actorIds.map(id=>[id,r]))??[]);
 const rows=restricted?[]:roles.map(a=>{
  const sr=specialById.get(a.id);
  const evidence=special?[]:a.evidence.filter(e=>ids.has(e.candidateId)).map(e=>({...structuredClone(e),meaning:purposeText[e.purpose]??null}));
  const stance=special?(specialStances[sr?.stance]??'unassigned'):ids.size?a.stance:'alternative-only';
  return {actorId:a.id,tenGod:a.tenGod,stem:a.stem,element:a.element,position:a.position,layer:a.layer,stance,meaning:stanceText[stance]??null,
   evidence,specialRole:sr?{role:sr.role,stance:sr.stance,purpose:'preserve-selected-formation'}:null,
   effectiveConfirmed:false};
 });
 return {version:TEN_GOD_KNOWLEDGE_VERSION,scope:restricted?'restricted':special?'special-formation-hypothesis':ids.size?'ordinary-pattern-hypothesis':'ordinary-family-unresolved',
  tenGods:Object.keys(profiles).map(god=>{const occurrences=rows.filter(a=>a.tenGod===god);return {knowledge:describeTenGod(god),observed:restricted?null:occurrences.length?true:null,occurrences,stances:[...new Set(occurrences.map(a=>a.stance))]};}),
  empiricallyValidated:false,limitations:['symbolic-context-not-personality','occurrence-count-not-effective-strength','unobserved-not-absent','no-new-role-selection']};
}
