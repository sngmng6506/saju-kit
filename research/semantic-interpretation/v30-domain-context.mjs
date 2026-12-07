// Editorial explanation of native route state; never a new judgment.
import {domainMechanismForRule} from '../../src/features/interpretation/domain-mechanisms-v1.js';
import {describeMechanismRule} from '../../src/features/interpretation/mechanism-knowledge-v1.js';
import {proposedDomainLink} from './v30-domain-proposals.mjs';
const stateMeaning={
 supported:'구조적 지지 근거가 관측됨; 실제 효력은 미확정',
 opposed:'반대 근거가 관측됨; 해당 경로를 성립한 것으로 해설하지 않음',
 conflicting:'지지와 반대 근거가 함께 존재함; 한쪽으로 확정하지 않음',
 unresolved:'판단에 필요한 조건이 미확정됨'
};
const kindMeaning={
 support:'기능 지원 후보',damage:'기능 손상 후보',rescue:'특정 손상에 대한 구응 후보',
 regulation:'과부족 조절 후보; 보호 또는 손상과 구분',exception:'일반 규칙의 조건부 예외; 예외 성립 미확정'
};
export function interpretDomainRoute(r){
 const link=domainMechanismForRule(r.ruleId)??proposedDomainLink(r.ruleId);
 const knowledge=describeMechanismRule(r.ruleId);
 if(!link||!knowledge)return null;
 if(!Object.hasOwn(stateMeaning,r.state)||!Object.hasOwn(kindMeaning,r.kind))throw Error('unknown native route state or kind');
 return {routeId:r.id,candidateId:r.candidateId,ruleId:r.ruleId,domains:[...link.domains],mechanism:link.mechanism,label:knowledge.label,meaning:knowledge.meaning,kind:r.kind,state:r.state,stateMeaning:stateMeaning[r.state],functionMeaning:kindMeaning[r.kind],conditions:structuredClone(r.conditions),threat:structuredClone(r.threat),source:structuredClone(r.source),mappingAuthority:'editorial-topic-association',effective:null,actualOutcome:null};
}
