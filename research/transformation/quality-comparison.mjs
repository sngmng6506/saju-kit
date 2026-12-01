import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {elementRelation} from '../../src/core/elements.js';

const ORIGINAL='ditiansui-chanwei-original-note-literal-v2';
const XU='xu-jiahua-external-controller-proxy-v1';
const REN='ren-jiahua-retained-day-proxy-v1';
const XU_URL='https://dao.time.actor/ziping-zhenquan-pingzhu/juan-2';
const REN_URL='https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/049/';
const ORIGINAL_URL='https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/';
const clean=s=>s.state==='uncontested-substantial-observation';
const relation=(a,b,kind)=>{const r=elementRelation(a,b);return r.type===kind&&r.direction==='left-to-right';};
const unique=xs=>[...new Set(xs)].sort();
const fact=(predicate,state,refs=[])=>({predicate,state,refs:unique(refs)});
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const conjunction=xs=>xs.some(x=>x.state===false)?false:xs.some(x=>x.state===null)?null:true;
const tri=x=>[true,false,null].includes(x);

// This is textual quality prediction, independent of formation prediction.
// Conditional motifs are reported, never converted into categorical evidence.
export function reconcileQualityReadings(readings,{completeHour,competing}={}){
 if(typeof completeHour!=='boolean'||typeof competing!=='boolean'||!Array.isArray(readings)||new Set(readings.map(x=>x?.sourceId)).size!==readings.length||readings.some(x=>!x||typeof x.sourceId!=='string'||!x.sourceId||!['genuine','jiahua'].includes(x.axis)||!tri(x.condition)||!['categorical','conditional','out-of-scope'].includes(x.scope)))throw TypeError('quality evidence scope');
 const active=readings.filter(x=>x.condition===true&&x.scope==='categorical');
 const conditional=readings.filter(x=>x.condition===true&&x.scope==='conditional');
 const axes=unique(active.map(x=>x.axis));
 const potentialAxes=unique([...active,...conditional].map(x=>x.axis));
 const conflict=axes.length>1;
 return {quality:completeHour&&!competing&&!conflict&&axes.length===1?axes[0]:null,
  conflict,conditionalTension:potentialAxes.length>1,activeSourceIds:active.map(x=>x.sourceId),conditionalSourceIds:conditional.map(x=>x.sourceId),
  formation:null,actualQuality:null,actualTransformation:null,decisionAuthority:false};
}

export function composeQualityComparison(r){
 const base={version:'quality-comparison-hypothesis-v1',status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualQuality:null,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const complete=r.completeHour,env=r.stages.branchEnvironment,natal=r.stages.natalActions.context.shared,ret=r.stages.retentionEvidence;
 const slots=env.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position})));
 const actors=natal.occurrences.filter(a=>a.layer==='visible');
 const refs=xs=>xs.map(x=>x.id);
 const actorRefs=xs=>unique(xs.flatMap(x=>[x.occurrenceId,...x.uncontestedRootIds]));
 const reviews=r.competition.candidates.map(c=>{
  const formation=r.stages.formationScenarios.reviews.find(x=>x.candidateId===c.id),original=ret.reviews.find(x=>x.candidateId===c.id);
  if(!formation||!original||formation.target!==c.target||original.target!==c.target)throw Error('candidate binding');
  const competing=r.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  const participants=new Set(c.participants.map(p=>'visible:'+p));
  const external=actors.filter(a=>!participants.has(a.occurrenceId));
  const targetSlots=slots.filter(s=>s.element===c.target);
  const month=targetSlots.filter(s=>s.position==='month'&&s.role==='principal'&&clean(s));
  const substantial=targetSlots.filter(s=>s.role!=='residual'&&clean(s));
  const projection=external.filter(a=>a.element===c.target&&a.uncontestedRootIds.length);
  const controllers=external.filter(a=>relation(a.element,c.target,'control'));
  // Literal same-element slot absence, not a claim about effective rootlessness.
  const rootless=controllers.filter(a=>!slots.some(s=>s.element===a.element));
  const day=original.participants.find(p=>p.occurrenceId==='visible:day');
  const dayRoots=day&&day.element!==c.target?slots.filter(s=>s.element===day.element&&clean(s)&&s.role!=='residual'):[];
  const dayPeers=day&&day.element!==c.target?external.filter(a=>a.element===day.element&&a.uncontestedRootIds.length):[];
  const literal=formation.reading;
  const literalMatch=literal?.conjunction==='supported'?true:literal?.conjunction==='opposed'?false:null;
  const literalFacts=[fact('restricted-original-note-match',literalMatch,literal?[literal.clauseId]:[])];
  const xuFacts=[
   fact('target-principal-month-observed',observed(month,complete),refs(month)),
   fact('independent-grounded-target-visible-observed',observed(projection,complete),actorRefs(projection)),
   fact('external-visible-controller-with-no-literal-element-slot',complete?rootless.length>0:null,actorRefs(rootless))
  ];
  const renFacts=[
   fact('target-principal-month-observed',observed(month,complete),refs(month)),
   fact('target-substantial-slots-in-distinct-branches',new Set(substantial.map(s=>s.position)).size>=2?true:complete?false:null,refs(substantial)),
   fact('non-target-day-substantial-root-observed',observed(dayRoots,complete),refs(dayRoots)),
   fact('independent-grounded-day-peer-observed',observed(dayPeers,complete),actorRefs(dayPeers))
  ];
  const make=(sourceId,url,axis,conditions,scope,kind)=>({sourceId,url,axis,conditions,condition:scope==='out-of-scope'?null:conjunction(conditions),scope,kind,actualQuality:null});
  const readings=[
   make(ORIGINAL,ORIGINAL_URL,'genuine',literalFacts,literal?'categorical':'out-of-scope','restricted-textual-reading'),
   // Source describes injury after formation. Require independent literal
   // formation support for categorical proxy; otherwise keep conditional.
   make(XU,XU_URL,'jiahua',xuFacts,!c.includesDay?'out-of-scope':literalMatch===true?'categorical':'conditional','development-structural-proxy'),
   // This motif describes a retained day-root context, not actual retention.
   // Preserve it even when allocation/formation is still open.
   make(REN,REN_URL,'jiahua',renFacts,!day||day.element===c.target?'out-of-scope':'conditional','development-structural-proxy')
  ];
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,competing,readings,
   prediction:reconcileQualityReadings(readings,{completeHour:complete,competing}),
   actualQuality:null,actualTransformation:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['source-scoped-quality-not-formation','jiahua-not-measured-fraction','root-slot-absence-not-effective-rootlessness','visible-controller-not-proven-injury','retained-root-not-effective-retention','conditional-motifs-not-categorical','no-cross-source-priority','not-v3']};
}
export function reviewQualityComparison({saju}={}){
 return composeQualityComparison(reviewIntegratedTransformation({saju}));
}
