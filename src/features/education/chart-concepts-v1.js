import {getSaju} from '../../core/calendar.js';
import {analyzeNatalStructure} from '../../core/natal.js';
import {analyzeNatalContext} from '../../core/natal-context.js';
import {analyzeNatalRelations} from '../../core/natal-relations.js';
import {SajuError} from '../../core/error.js';
import {listConcepts} from './concept-catalog-v1.js';
import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';

export const CHART_CONCEPTS_VERSION='chart-concepts-v1-preview';
const positions=['year','month','day','hour'];
const copy=structuredClone;
const item=(data,basis,kind='observation')=>({kind,basis,data:copy(data)});
const conditional=(data,basis)=>item(data,basis,'conditional-judgment');
const available=(data,basis)=>data==null?[]:[conditional(data,basis)];
// The examples and their observations are chart-local, not universal definitions.
export function projectChartConcepts(saju,k){
 const s=analyzeNatalStructure({saju}),c=analyzeNatalContext({saju}),r=analyzeNatalRelations({saju});
 const complete=s.metadata.completeHour,p=saju.pillars;
 const stemRows=positions.filter(pos=>p[pos]).map(position=>({position,stem:p[position].stem,branch:p[position].branch,...s.pillars[position].stem}));
 const hiddenRows=positions.filter(pos=>p[pos]).flatMap(position=>s.pillars[position].branch.hiddenStems.map(h=>({position,branch:p[position].branch,...h})));
 const byId={
  pillars:[item(Object.fromEntries(positions.map(pos=>[pos,p[pos]?.text??null])),'calendar')],
  'stem-branch':stemRows.map(a=>item({position:a.position,stem:a.stem,branch:a.branch},'calendar')),
  'yin-yang':stemRows.map(a=>item({position:a.position,stem:a.stem,yinYang:a.yinYang},'natal-structure')),
  'five-elements':[item({counts:s.elementCounts,basis:s.metadata.basis,completeHour:complete},'natal-structure')],
  'generation-control':r.pairs.map(a=>item({left:a.left,right:a.right,stems:a.stems,relation:a.stemElementRelation},'natal-relations')),
  'day-master':[item(s.dayMaster,'natal-structure')],
  'hidden-stems':hiddenRows.map(a=>item(a,'natal-structure')),
  'month-command':[item(c.month,'natal-context')],
  'ten-gods':[...stemRows.filter(a=>a.position!=='day').map(a=>item({position:a.position,layer:'visible',stem:a.stem,tenGod:a.tenGod},'natal-structure')),...hiddenRows.map(a=>item({...a,layer:'hidden'},'natal-structure'))],
  rooting:c.rootEvidence.flatMap(v=>v.matches.map(h=>item({visible:{position:v.position,stem:v.stem},hidden:h,effectiveStrength:null},'natal-context'))),
  projection:c.projectionEvidence.flatMap(h=>h.matches.filter(v=>v.match==='exact-stem').map(v=>item({hidden:{position:h.position,branch:h.branch,stem:h.stem,role:h.role},visible:v},'natal-context'))),
  combination:r.pairs.flatMap(a=>[...a.stemSignals,...a.branchSignals.filter(b=>/harmony|combine|combination/i.test(b.type))].map(signal=>item({left:a.left,right:a.right,signal,transformationConfirmed:null},'natal-relations'))),
  clash:r.pairs.flatMap(a=>a.branchSignals.filter(b=>/clash/i.test(b.type)).map(signal=>item({left:a.left,right:a.right,signal},'natal-relations'))),
  transformation:k.judgment.huaqiAlternatives.map(a=>conditional(a,'judgment.huaqiAlternatives')),
  strength:available(k.judgment.strength,'judgment.strength'),
  pattern:k.patternKnowledge.primary?[conditional({primary:k.patternKnowledge.primary,subtype:k.patternKnowledge.subtype,selection:k.patternKnowledge.selection,anchors:k.patternKnowledge.ordinaryEvidence.map(e=>({candidateId:e.candidateId,anchors:e.anchors})),specialEvidence:k.patternKnowledge.specialEvidence},'patternKnowledge')]:[],
  mechanism:k.mechanismKnowledge.witnesses.map(w=>conditional(w,'mechanismKnowledge.witnesses')),
  'formation-rescue':k.mechanismKnowledge.witnesses.filter(w=>['support','damage','rescue'].includes(w.kind)).map(w=>conditional(w,'mechanismKnowledge.witnesses')),
  'special-pattern':k.judgment.formation.candidates.map(a=>conditional(a,'judgment.formation.candidates')),
  'balance-useful':k.judgment.useful?.method==='balance'?available(k.usefulRoleKnowledge.useful,'usefulRoleKnowledge.useful'):[],
  'climate-useful':k.judgment.useful?.method==='climate'?available(k.usefulRoleKnowledge.useful,'usefulRoleKnowledge.useful'):[],
  'useful-god':available(k.usefulRoleKnowledge.useful,'usefulRoleKnowledge.useful'),
  'assistant-god':k.usefulRoleKnowledge.assistant?.candidates.length?available(k.usefulRoleKnowledge.assistant,'usefulRoleKnowledge.assistant'):[],
  'favorable-adverse':k.usefulRoleKnowledge.elements.filter(e=>e.directions.some(d=>['favorable','adverse','mixed'].includes(d))).map(e=>conditional(e,'usefulRoleKnowledge.elements')),
  transit:k.temporalKnowledge?.layers.map(l=>conditional({layer:l.layer,pillar:l.pillar,arrivals:l.arrivals},'temporalKnowledge.layers'))??[]
 };
 const restricted=['partial','unavailable','provisional'].includes(k.status);
 const concepts=listConcepts().map(concept=>{
  let examples=byId[concept.id]??[];
  if(restricted)examples=examples.filter(e=>e.kind==='observation');
  return {...concept,exampleStatus:examples.length?'available':restricted?'restricted':'not-projected',examples};
 });
 return {version:CHART_CONCEPTS_VERSION,completeHour:complete,judgmentStatus:k.status,concepts,empiricallyValidated:false,limitations:['literal-observation-not-effective-strength','conditional-judgments-not-confirmed-outcomes','not-projected-not-absence','no-personality-or-birth-time-inference']};
}
export function analyzeChartConcepts(input){
 if(!input||input.policy!==CHART_CONCEPTS_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('concept-input','개념 정책과 출생 정보를 확인해 주세요.');
 const b=input.birth;
 const birth={y:b.y,m:b.m,d:b.d,hh:b.hh,mm:b.mm,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options};
 const k=analyzeChartKnowledge({birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:CHART_KNOWLEDGE_VERSION});
 return projectChartConcepts(getSaju(birth),k);
}
