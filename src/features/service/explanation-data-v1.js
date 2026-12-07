import {domainMechanismForRule} from '../interpretation/domain-mechanisms-v1.js';
import {SajuError} from '../../core/error.js';
export const EXPLANATION_DATA_VERSION='explanation-data-v1-preview';
const domains=['wealth','career','social','relationships','disposition','learning'];
export const explanationTopics=['overview','pattern','useful','temporal',...domains];
const clone=structuredClone;
const reference=w=>JSON.stringify([w.candidateId,w.ruleId,w.witnessId,w.threat??null]);
export function projectExplanationData(k,saju,{topic='overview'}={}){
 if(!explanationTopics.includes(topic))throw new SajuError('explanation-topic','해설 주제를 확인해 주세요.');
 const p=k.profile,domain=domains.includes(topic)?topic:null;
 const restricted=p.status==='restricted';
 const base={version:EXPLANATION_DATA_VERSION,topic,judgmentStatus:k.status,scope:restricted?'restricted':'conditional-symbolic-description',pillars:clone(saju.pillars),empiricallyValidated:false,independentlyValidated:false,actualOutcome:null,limitations:[...new Set([...k.limitations,...p.limitations,'topic-selection-not-new-inference','unmapped-mechanisms-not-assumed-absent','not-a-prompt'])]};
 if(restricted)return {...base,common:null,topicData:null,temporal:null};
 const common={headline:p.headline,structure:clone(p.structure),useful:clone(p.useful),formation:clone(k.judgment.formation),specialInterpretation:clone(k.judgment.specialInterpretation),followingQuality:clone(k.judgment.followingQuality),huaqiAlternatives:clone(k.judgment.huaqiAlternatives)};
 const all=k.mechanismKnowledge.witnesses;
 const selected=domain?all.filter(w=>domainMechanismForRule(w.ruleId)?.domains.includes(domain)):all;
 // Preserve the exact threat for every selected rescue, not just matching domain labels.
 const threats=selected.filter(w=>w.threat).flatMap(w=>all.filter(t=>t.candidateId===w.candidateId&&t.ruleId===w.threat.ruleId&&t.witnessId===w.threat.witnessId));
 const witnesses=[...new Map([...selected,...threats].map(w=>[reference(w),w])).values()];
 const actorIds=new Set(witnesses.flatMap(w=>Object.values(w.participants??{}).map(a=>a.id)));
 const d=domain?k.domainKnowledge.domains[domain]??null:null;
 for(const t of d?.topics??[])for(const id of t.actorIds)actorIds.add(id);
 const objectives=k.mechanismKnowledge.objectives.filter(o=>!domain||o.domains.includes(domain));
 for(const o of objectives)for(const id of o.actorIds)actorIds.add(id);
 const tenGods=k.tenGodKnowledge.tenGods.map(g=>({...g,occurrences:domain?g.occurrences.filter(a=>actorIds.has(a.actorId)):g.occurrences})).filter(g=>g.occurrences.length).map(g=>({...g,stances:[...new Set(g.occurrences.map(a=>a.stance))]}));
 const t=k.temporalKnowledge;
 const temporal=t?{scope:t.scope,status:t.status,daeun:clone(t.daeun),layers:t.layers.map(l=>({...clone(l),existingChanges:l.existingChanges.filter(c=>!domain||c.domains.includes(domain)).map(x=>clone(x)),newRoutes:l.newRoutes.filter(r=>!domain||domainMechanismForRule(r.ruleId)?.domains.includes(domain)).map(x=>clone(x))})),jointRoutes:t.jointRoutes.filter(r=>!domain||domainMechanismForRule(r.ruleId)?.domains.includes(domain)).map(x=>clone(x)),domains:domain?Object.fromEntries(Object.entries(t.domains).filter(([id])=>id===domain)):clone(t.domains),actualImpact:null}:null;
 return {...base,common,topicData:{domain:clone(d),domainSummaries:topic==='overview'?clone(p.domains):[],pattern:topic==='pattern'||topic==='overview'?clone(k.patternKnowledge):null,useful:topic==='useful'?clone(k.usefulRoleKnowledge):null,tenGods:clone(tenGods),witnesses:clone(witnesses),objectives:clone(objectives),unmappedRuleIds:clone(k.mechanismKnowledge.unmappedRuleIds)},temporal};
}
