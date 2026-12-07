import {projectDomainJudgments} from './traditional-judgment-v11-5.js';
import {domainMechanismForRule} from './domain-mechanisms-v1.js';
export const DOMAIN_KNOWLEDGE_VERSION='domain-knowledge-v1-preview';
// Domain-specific questions are editorial interpretive topics, not predictions.
const labels={wealth:'재물·자원',career:'직업·역할',social:'사회활동',relationships:'인간관계',disposition:'성향',learning:'학습'};
const themes={
 wealth:{
 'resource-management':['자원 관리와 운용','재성을 유지하고 활용할 수 있는 구조인가'],
 'production-and-exchange':['생산과 교환','식상의 활동이 재성으로 연결되는가'],
 'sharing-and-competition':['공유와 경쟁','동류 세력과 재성 사이에 조절 경로가 있는가']},
 career:{
 'responsibility-and-constraints':['책임과 제약','관성의 제어와 보호가 어떻게 연결되는가'],
 'production-and-expression':['생산과 표현','식상의 발산이 자원 또는 제어 기능에 연결되는가'],
 'knowledge-and-support':['지식과 지원','인성이 활동을 지원하는가 또는 발산을 제한하는가'],
 'resource-management':['자원 운용','재성이 관성 또는 식상과 연결되는가']},
 social:{
 'responsibility-and-constraints':['사회적 책임과 규범','관성과 표현 사이에 지원 또는 충돌 경로가 있는가'],
 'coordination-and-competition':['협력과 경쟁','동류 세력의 조절 경로가 있는가'],
 'contribution-and-expression':['기여와 표현','식상이 다른 구성 요소와 어떻게 연결되는가']},
 relationships:{
 'reciprocity-and-boundaries':['상호성 및 경계','동류 역할의 공유와 경쟁을 어떻게 조절하는가'],
 'expectations-and-obligations':['기대와 책임','관성의 제약 및 보호 관계는 무엇인가'],
 'care-and-support':['돌봄과 지원','인성의 생조와 기능 제한을 어떻게 구분하는가'],
 communication:['의사 표현','식상의 표현과 조절이 어떤 구조를 갖는가']},
 disposition:{
 'autonomy-and-coordination':['자율성과 조율','동류 역할의 활용과 조절을 어떻게 구분하는가'],
 expression:['표현과 발산','식상의 기능을 지지하거나 제한하는 요소는 무엇인가'],
 'practical-exchange':['실용적 교환','재성의 활용과 부담을 어떻게 구분하는가'],
 'structure-and-responsibility':['구조와 책임','관성이 지원되거나 제어되는 경로는 무엇인가'],
 'reflection-and-learning':['성찰과 학습','인성의 생조와 과부족은 어떻게 연결되는가']},
 learning:{
 'knowledge-and-support':['지식 수용과 지원','인성의 생조가 필요한 조건과 제한은 무엇인가'],
 'application-and-expression':['적용과 표현','식상의 활용과 인성의 조절 관계는 무엇인가']}
};
const states={
 'support-roles':'지원 역할 후보가 관찰됨',
 'pressure-roles':'방해 역할 후보가 관찰됨',
 'mixed-roles':'지원과 방해를 함께 검토해야 함',
 'observed-unresolved':'구성 요소는 관찰되나 기능 방향은 미정',
 'not-observed':'해당 주제에 연결된 구성 요소가 관찰되지 않음'
};
const directions={preferred:'support',support:'support',adverse:'pressure',mixed:'tradeoff',tradeoff:'tradeoff'};
export function projectDomainKnowledge(result,roles,mechanismKnowledge){
 const domains=projectDomainJudgments(result,roles);
 const actorById=new Map(roles.map(a=>[a.id,a]));
 const out={};
 for(const [id,d] of Object.entries(domains)){
  const topics=d.themes.map(t=>{
   const description=themes[id]?.[t.theme];
   const actors=d.actors.filter(a=>t.actorIds.includes(a.actorId)).map(a=>{
    const original=actorById.get(a.actorId);
    return {...structuredClone(a),position:original?.position??null,layer:original?.layer??null,stem:original?.stem??null,direction:directions[a.stance]??'unresolved'};
   });
   return {...structuredClone(t),label:description?.[0]??null,interpretiveQuestion:description?.[1]??null,meaning:states[t.status]??null,actors};
  });
  // Exact references into mechanismKnowledge; opposed witnesses are retained
  // in a separate bucket, never presented as live support or harm.
  const witnesses=mechanismKnowledge.witnesses.filter(w=>domainMechanismForRule(w.ruleId)?.domains.includes(id)).map(w=>({
   candidateId:w.candidateId,ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,structuralState:w.structuralState,knowledge:structuredClone(w.knowledge),conditions:[...w.conditions],threat:structuredClone(w.threat)
  }));
  const objectives=mechanismKnowledge.objectives.filter(o=>o.domains.includes(id)).map(o=>({
   candidateId:o.candidateId,reference:o.reference,mechanism:o.mechanism,priority:o.priority,knowledge:structuredClone(o.knowledge),requirements:structuredClone(o.requirements),actorIds:[...o.actorIds]
  }));
  out[id]={label:labels[id],scope:d.scope,status:d.status,meaning:states[d.status]??null,topics,
   support:witnesses.filter(w=>w.structuralState!=='opposed'&&w.kind==='support'),
   pressure:witnesses.filter(w=>w.structuralState!=='opposed'&&w.kind==='damage'),
   recovery:witnesses.filter(w=>w.structuralState!=='opposed'&&w.kind==='rescue'),
   other:witnesses.filter(w=>w.structuralState!=='opposed'&&!['support','damage','rescue'].includes(w.kind)),
   opposed:witnesses.filter(w=>w.structuralState==='opposed'),objectives,actualOutcome:null};
 }
 return {version:DOMAIN_KNOWLEDGE_VERSION,domains:out,scope:Object.keys(out).length?'conditional-symbolic-topics':'restricted',empiricallyValidated:false,limitations:['no-real-world-outcome-or-personality-classification','domain-topics-not-scores','no-new-role-or-mechanism-inference','unobserved-not-absent']};
}
