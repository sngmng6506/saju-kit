import {SajuError} from '../../core/error.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {analyzeInteractionContext} from '../../core/interaction-context.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const BODY_USE_VERSION='body-use-v1-preview';
export const BODY_USE_CONVENTION='ditiansui-eight-contexts-v1';
const source={work:'滴天髓',section:'體用',edition:'Wikisource electronic transcription chapter 10',url:'https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93/10'};
const commentary={work:'滴天髓闡微',section:'體用 任氏曰',edition:'electronic transcription',url:'https://asklingxi.com/zh-tw/books/ditiansui-chanwei/01-tongshen-lun/13-tiyong'};
const defs=[
 ['day-month','일간','월령','일간의 상태에 따라 월령의 산출·재·관 또는 생조·제어 기능을 검토','day-capacity','month-use-effect'],
 ['month-favorable','월령','희신','월령의 편중을 조절하는 다른 주의 역할 검토','month-excess','corrective-effect'],
 ['chart-hidden','사주 전체','암신','명식 내부에 활용할 기운이 없을 때 암충·암합을 검토','no-usable-natal-role','hidden-combination-policy'],
 ['chart-transformation','사주 전체','화신','일반적인 활용 기운을 찾지 못한 경우 합화 가능성 검토','no-usable-natal-role','genuine-transformation'],
 ['transformation-chart','화신','사주 구성','참된 합화가 전제된 경우 화신과 구성 오행의 생극 검토','genuine-transformation','transformed-configuration-effect'],
 ['chart-transit','사주 전체','세운·대운','원국의 과부족과 운의 조절 가능성 검토','natal-excess-or-deficit','temporal-correction-effect'],
 ['favorable-helper','희신','보조 기운','희신이 스스로 기능하기 어려운 경우 생조 등 보조 기운 검토','favorable-role-established','helper-needed','helper-effect'],
 ['pattern-day','격상','일간','전체 기국과 일간의 관계 및 일간이 이어주는 기능 검토','configuration-established','configuration-day-disconnection-or-excess','day-mediated-use-effect']
].map(([id,body,use,summary,...requirements])=>({id,body,use,summary,requirements,source,interpretationScope:'editorial-context-screen-not-source-complete-rule',actualSelection:null}));
export function listBodyUseContexts(){return structuredClone(defs);}
export function getBodyUseContext(id){return structuredClone(defs.find(d=>d.id===id)??null);}
const bad=()=>new SajuError('body-use-input','체용론 정책과 문헌 관례, 출생 근거를 확인해 주세요.');
function validate(input){
 if(!input||input.policy!==BODY_USE_VERSION||input.convention!==BODY_USE_CONVENTION||input.target!==undefined||input.targets!==undefined||
 (input.contextIds!==undefined&&(!Array.isArray(input.contextIds)||!input.contextIds.length||new Set(input.contextIds).size!==input.contextIds.length||input.contextIds.some(id=>!defs.some(d=>d.id===id)))))throw bad();
}
export function analyzeBodyUse(input){
 validate(input);if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return projectBodyUse(analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION}),input);
}
const support=['비견','겁재','편인','정인'],burden=['식신','상관','편재','정재','편관','정관'];
const select=(actors,roles)=>actors.filter(a=>roles.includes(a.tenGod));
const ids=xs=>xs.map(x=>x.id);
function monthUseSource({id,tenGod}){
 if(tenGod==='상관')return {actorId:id,tenGod,basis:'commentary-expansion',term:'食傷',source:commentary};
 if(tenGod==='편관')return {actorId:id,tenGod,basis:'editorial-officer-group',term:'官',source};
 const term=tenGod==='식신'?'食神':tenGod==='정관'?'官':'財';
 return {actorId:id,tenGod,basis:'original-category',term,source};
}
export function projectBodyUse(result,input){
 validate(input);
 if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 const u=result.modules.unified,p=u.natal.packet,j=p.judgment,chart={pillars:u.chart.pillars};
 const selected=input.contextIds??defs.map(d=>d.id);
 const restricted=result.birthBasis==='provisional-chart';
 const base={version:BODY_USE_VERSION,convention:BODY_USE_CONVENTION,status:restricted?'restricted':result.completeHour?'diagnostic':'partial',completeHour:result.completeHour,selectedContextIds:[...selected],canonicalJudgmentStatus:p.status,
 sourcePolicy:{source,commentary,originalUseDistinction:'body-use-role-distinct-from-final-useful-element',commentaryUseDistinction:'ren-identifies-use-with-useful-element',editionCollationComplete:false},
 selectionAuthority:false,selectedContextId:null,selectedBody:null,selectedUse:null,empiricallyValidated:false,actualOutcome:null,
 limitations:['eight-context-source-scoped-not-exhaustive','context-screen-not-applicability-confirmation','month-principal-not-effective-command','no-strength-from-counts','no-hidden-spirit-from-hidden-stem','stem-combination-not-transformation','native-useful-preference-not-body-use-selection','no-implicit-temporal-target','no-event-prediction']};
 if(restricted)return {...base,actors:[],edges:[],formationContacts:[],native:null,contexts:[]};
 const f=analyzeStemForceEvidence({saju:chart}),r=observeRelativeForce(f),interaction=analyzeInteractionContext({saju:chart});
 const actors=f.occurrences.map(a=>({id:a.id,position:a.position,layer:a.layer,hiddenRole:a.hiddenRole,stem:a.stem,element:stemInfo(a.stem).element,tenGod:a.tenGod}));
 const day=actors.find(a=>a.id==='visible:day'),month=actors.filter(a=>a.position==='month'&&a.layer==='hidden'),principal=month.find(a=>a.hiddenRole==='principal');
 const other=actors.filter(a=>a.layer==='visible'&&a.id!==day.id),all=actors.filter(a=>a.id!==day.id);
 const native={judgment:structuredClone(j),routes:structuredClone(p.routes),objectives:structuredClone(p.objectives),conditions:structuredClone(p.conditions),alternatives:structuredClone(p.alternatives),methodReview:structuredClone(p.methodReview)};
 const nativeFavorable=j.favorableElements??[];
 // Favorable elements are existing conditional hints, not selected xi-shen.
 const favorable=all.filter(a=>nativeFavorable.includes(a.element));
 const monthUseCandidates=select(month,burden);
 const branches=[
  {assumption:'day-has-capacity',actorIds:ids(monthUseCandidates),requirement:'day-capacity',conditionSatisfied:null},
  {assumption:'day-needs-support',actorIds:ids(select(month,support)),requirement:'day-support-needed',conditionSatisfied:null}
 ];
 const corrections=[
  {assumption:'month-output-wealth-officer-excess',actorIds:ids(select(other,support)),conditionSatisfied:null},
  {assumption:'month-resource-peer-excess',actorIds:ids(select(other,burden)),conditionSatisfied:null}
 ];
 const combos=interaction.formations.filter(x=>x.type==='stem.combine');
 const transformationCandidates=combos.map(c=>{
  const target=c.associatedElement,participantIds=c.positions.map(pos=>'visible:'+pos);
  const rows=actors.filter(a=>!participantIds.includes(a.id)).map(a=>({actorId:a.id,relation:elementRelation(target,a.element)}));
  const hypothesis=j.huaqiAlternatives?.find(h=>h.formationId===c.id)??null;
  return {formationId:c.id,participantIds,targetElement:target,relations:rows,nativeHypothesis:hypothesis,actualTransformation:null};
 });
 const helperEdges=r.edges.filter(e=>e.kind==='generate'&&favorable.some(a=>a.id===e.to));
 const helpers=favorable.map(a=>({bodyActorId:a.id,helperEdgeIds:helperEdges.filter(e=>e.to===a.id).map(e=>e.id),helperActorIds:helperEdges.filter(e=>e.to===a.id).map(e=>e.from),pressureEdgeIds:r.edges.filter(e=>e.to===a.id&&e.kind==='control').map(e=>e.id),helperNeeded:null,effective:null}));
 const byContext={
  'day-month':{status:'context-available',bodyActorIds:[day.id],useActorIds:ids(month),details:{principalActorId:principal.id,monthRelation:elementRelation(day.element,principal.element),nativeStrength:j.strength,branches,dayForce:r.profiles[day.id],monthUseSources:monthUseCandidates.map(monthUseSource)}},
  'month-favorable':{status:'context-available',bodyActorIds:ids(month),useActorIds:ids(other.filter(a=>nativeFavorable.includes(a.element))),details:{principalActorId:principal.id,principalTenGod:principal.tenGod,nativeFavorableElements:nativeFavorable,corrections,correctionScope:'year-month-hour-visible-stems',monthExcess:null}},
  'chart-hidden':{status:'not-assessed',bodyActorIds:ids(actors),useActorIds:[],details:{reason:'hidden-clash-combination-policy-not-implemented',hiddenStemIsHiddenSpirit:false,noUsableNatalRole:null}},
  'chart-transformation':{status:combos.length?'conditional-candidate':result.completeHour?'not-observed':'undetermined',bodyActorIds:ids(actors),useActorIds:[],details:{transformationCandidates,noUsableNatalRole:null}},
  'transformation-chart':{status:combos.length?'conditional-candidate':result.completeHour?'not-observed':'undetermined',bodyActorIds:[],useActorIds:ids(actors),details:{transformationCandidates,trueTransformation:null}},
  'chart-transit':{status:'target-required',bodyActorIds:ids(actors),useActorIds:[],details:{nativeStrength:j.strength,nativeUseful:j.useful,temporalSelection:null}},
  'favorable-helper':{status:favorable.length?'conditional-candidate':'undetermined',bodyActorIds:ids(favorable),useActorIds:[...new Set(helperEdges.map(e=>e.from))],details:{nativeFavorableElements:nativeFavorable,helpers,actualFavorableRole:null}},
  'pattern-day':{status:j.pattern||j.formation?.family?'conditional-candidate':'undetermined',bodyActorIds:[],useActorIds:[day.id],details:{nativePattern:j.pattern,nativeFormation:j.formation,dayForce:r.profiles[day.id],dayEdgeIds:r.edges.filter(e=>e.from===day.id||e.to===day.id).map(e=>e.id),configurationDayDisconnection:null}}
 };
 const contexts=defs.filter(d=>selected.includes(d.id)).map(d=>{
  const row=byContext[d.id];
  return {...d,...row,obligations:d.requirements.map(id=>({id,state:'unresolved',satisfied:null})),actualApplicability:null,actualUse:null};
 });
 return structuredClone({...base,actors,edges:r.edges,formationContacts:interaction.formations,native,contexts});
}
