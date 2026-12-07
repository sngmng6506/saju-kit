import {enumerateHourCandidates,HOUR_CANDIDATES_VERSION} from './hour-candidates-v1.js';
import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
export const HOUR_COMPARISON_VERSION='hour-comparison-v1-preview';
const sorted=xs=>[...new Set(xs)].sort();
const setValue=xs=>xs.length?sorted(xs):null;
function features(c,k){
 const p=k.profile,u=k.usefulRoleKnowledge;
 const f={};
 const add=(id,value,kind,basis)=>{f[id]={value:value??null,kind,basis};};
 add('hour.tenGod',tenGodForStem(c.pillars.day.stem,c.pillars.hour.stem),'literal','hour stem');
 add('hour.hiddenTenGods',sorted(getHiddenStems(c.hourBranch).map(h=>tenGodForStem(c.pillars.day.stem,h.stem))),'literal','hour branch hidden stems');
 add('pattern.family',p.structure?.family,'conditional','profile.structure');
 add('pattern.label',p.structure?.label,'conditional','profile.structure');
 add('pattern.reading',p.structure?.reading,'conditional','profile.structure');
 add('strength',p.structure?.strength,'conditional','profile.structure');
 add('useful.element',u.useful?.element,'conditional','usefulRoleKnowledge.useful');
 add('useful.method',u.useful?.method,'conditional','usefulRoleKnowledge.useful');
 add('assistant.tenGod',u.assistant?.preferredActor?.tenGod,'conditional','usefulRoleKnowledge.assistant');
 for(const e of u.elements)add('element.'+e.element,e.directions.includes('unassigned')?null:sorted(e.directions),'conditional','usefulRoleKnowledge.elements');
 for(const [id,d] of Object.entries(k.domainKnowledge.domains)){
  for(const t of d.topics)add('topic.'+id+'.'+t.theme,['support-roles','pressure-roles','mixed-roles'].includes(t.status)?t.status:null,'symbolic-topic','domainKnowledge.domains.'+id+'.'+t.theme);
 }
 for(const kind of ['support','pressure','recovery','other','conflicting','opposed'])add('mechanisms.'+kind,setValue(p.mechanisms?.[kind].map(g=>g.ruleId)??[]),'conditional','profile.mechanisms.'+kind);
 return f;
}
// Missing or unresolved evidence is never a negative vote. Compare only
// explicit values; never interpret chart differences as personality facts.
export function compareCandidateFeatures(rows){
 const ids=sorted(rows.flatMap(r=>Object.keys(r.features)));
 const common=[],contrasts=[],insufficient=[];
 for(const id of ids){
  const groups=new Map(),unknownCandidateIds=[];
  const meta=rows.find(r=>r.features[id]).features[id];
  for(const r of rows){
   const v=r.features[id]?.value;
   if(v==null){unknownCandidateIds.push(r.id);continue;}
   const key=JSON.stringify(v);
   if(!groups.has(key))groups.set(key,{value:structuredClone(v),candidateIds:[]});
   groups.get(key).candidateIds.push(r.id);
  }
  const values=[...groups.values()],known=rows.length-unknownCandidateIds.length;
  // Number of distinguishable unordered pairs under equal candidate weighting.
  const pairs=known*(known-1)/2;
  const separated=pairs-values.reduce((n,g)=>n+g.candidateIds.length*(g.candidateIds.length-1)/2,0);
  const row={id,kind:meta.kind,basis:meta.basis,values,unknownCandidateIds,knownCandidates:known,distinguishablePairs:separated,totalCandidatePairs:rows.length*(rows.length-1)/2,
   questionnaireTopicEligible:meta.kind==='symbolic-topic'&&values.length>=2};
  if(values.length>1)contrasts.push(row);
  else if(values.length===1&&!unknownCandidateIds.length)common.push(row);
  else insufficient.push(row);
 }
 contrasts.sort((a,b)=>b.distinguishablePairs-a.distinguishablePairs||a.id.localeCompare(b.id));
 return {common,contrasts,insufficient};
}
export function analyzeHourComparison(input){
 if(!input||input.policy!==HOUR_COMPARISON_VERSION)throw new SajuError('hour-comparison-policy','시주 비교 정책을 명시해야 합니다.');
 const enumeration=enumerateHourCandidates({birth:input.birth,policy:HOUR_CANDIDATES_VERSION});
 const candidates=enumeration.candidates.map(c=>{
  // Verified here means the supplied hypothetical chart is fully specified
  // for calculation; it does not establish the user's true birth hour.
  const k=analyzeChartKnowledge({birth:{...input.birth,...c.representative},birthBasis:'verified-chart',policy:CHART_KNOWLEDGE_VERSION});
  return {...c,judgmentStatus:k.status,profile:k.profile,features:features(c,k),birthTimeVerified:false};
 });
 const comparison=compareCandidateFeatures(candidates);
 return {...enumeration,version:HOUR_COMPARISON_VERSION,candidates,...comparison,
  questionnaireTopics:comparison.contrasts.filter(r=>r.questionnaireTopicEligible).map(r=>r.id),
  birthTimeVerified:false,limitations:[...enumeration.limitations,'candidate-equal-weight-not-probability','unknown-not-negative','symbolic-topic-not-measured-personality','no-survey-fit-or-birth-time-inference']};
}
