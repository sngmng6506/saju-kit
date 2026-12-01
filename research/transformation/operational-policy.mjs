import {reviewIntegratedTransformation} from './integrated-review.mjs';

export const POLICY_VERSION='operational-transformation-v1';
const ORIGINAL='ditiansui-chanwei-original-note-literal-v2';
const REN='ren-guan-sha-summer-wugui-local-proxy-v1';
const originalUrl='https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/047/';
const renUrl='https://www.guoxuemeng.com/guoxue/548932.html';
const clean=s=>s.state==='uncontested-substantial-observation';
const row=(xs,id)=>xs.find(x=>x.candidateId===id);
const unjudged=(reason)=>({formation:null,quality:null,reason,rules:[],refs:[]});

// Frozen operational readings. This entry consumes ONLY the chart, not
// reference labels, annotations, candidate selectors or caller assumptions.
// Separate predictions from the unasserted diagnostic engine's authority.
export function predictOperationalTransformation({saju}={}){
 const r=reviewIntegratedTransformation({saju});
 const base={version:POLICY_VERSION,status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const env=r.stages.branchEnvironment,ret=r.stages.retentionEvidence;
 const reviews=r.competition.candidates.map(c=>{
  let literal=unjudged('outside-restricted-day-reading'),local=unjudged('outside-summer-nonday-wugui-scope');
  const f=row(r.stages.formationScenarios.reviews,c.id);
  if(f.reading){
   literal=unjudged(!r.completeHour?'partial-hour':f.reading.conjunction==='opposed'?'literal-condition-failed':'literal-condition-unresolved');
   if(r.completeHour&&f.reading.conjunction==='supported')literal={formation:'transformed',quality:'genuine',reason:'restricted-original-note-positive-reading',rules:[f.reading.readingId],refs:f.reading.predicates.map(p=>p.ref)};
  }
  // Development hypothesis, derived from the exposed Guan Sha contrast.
  // Limit to adjacent, uncontested non-day Wu-Gui in fire-principal summer.
  // No assumption that all same-element roots are equivalent. The local
  // proxy ignores actual access/capacity and cannot override other readings.
  const competing=r.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  if(!c.includesDay&&c.target==='fire'&&c.stems.includes('계')&&c.stems.includes('무')&&c.adjacent&&!competing&&env.season==='summer'&&['사','오'].includes(env.monthBranch)){
   local=unjudged('partial-hour');
   if(r.completeHour){
    const gui=row(ret.reviews,c.id).participants.find(p=>p.stem==='계');
    const own=env.branches.find(b=>'visible:'+b.position===gui.occurrenceId);
    const localWater=own.slots.filter(s=>s.element==='water'),localMetal=own.slots.filter(s=>s.element==='metal'&&clean(s)),principal=own.slots.find(s=>s.role==='principal');
    const retainedWater=principal?.element==='water'&&clean(principal);
    const moistRetention=own.earthMoistureClass==='wet-earth'&&localWater.length>0&&localMetal.length>0;
    const fireExposure=principal?.element==='fire'&&clean(principal)&&localWater.length===0;
    // These are proxies, not conclusions about real metal/water efficacy.
    const obs={branch:own.branch,position:own.position,monthBranch:env.monthBranch,waterSlotIds:localWater.map(s=>s.id),metalSlotIds:localMetal.map(s=>s.id),principalSlotId:principal?.id??null,retainedWater,moistRetention,fireExposure};
    const ref=[{owner:'branchEnvironment',...obs}];
    const positive=fireExposure,negative=retainedWater||moistRetention;
    if(positive&&!negative)local={formation:'transformed',quality:null,reason:'fire-principal-local-proxy',rules:['fire-principal-without-local-water'],refs:ref};
    else if(negative&&!positive)local={formation:'not-transformed',quality:null,reason:'original-water-retention-local-proxy',rules:[...(retainedWater?['principal-water']:[]),...(moistRetention?['moist-earth-water-and-substantial-metal']:[])],refs:ref};
    else local={...unjudged(positive&&negative?'conflicting-proxies':'no-matched-local-proxy'),refs:ref};
   }
  }
  const readings=[{sourceId:ORIGINAL,sourceUrl:originalUrl,kind:'restricted-textual-reading',...literal},{sourceId:REN,sourceUrl:renUrl,kind:'development-proxy-hypothesis',...local}];
  const active=readings.filter(x=>x.formation!==null);
  const states=new Set(active.map(x=>x.formation));
  const formation=states.size===1?active[0].formation:null;
  const qualities=new Set(active.map(x=>x.quality).filter(Boolean));
  const quality=formation==='transformed'&&qualities.size===1?[...qualities][0]:null;
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,readings,prediction:{formation,quality},actualTransformation:null,actualQuality:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['source-specific-operational-prediction-not-actual-efficacy','non-day-proxy-derived-from-exposed-cases','literal-mismatch-is-abstention','no-jiahua-rule-yet','no-cross-source-priority','partial-hour-abstention','no-production-authority']};
}

// Axis- and scope-specific evaluation. Abstentions are NOT agreements.
// Group labels and contextual/ambiguous readings are excluded.
export function evaluateOperationalCorpus(dataset,chartFromReference){
 const rows=[];
 for(const entry of dataset.cases){
  const p=predictOperationalTransformation({saju:chartFromReference(entry.pillars)});
  if(p.status!=='diagnostic')throw Error('blocked chart '+entry.id);
  const source=entry.sourceReading;
  const eligible=source.certainty==='explicit'&&source.scope==='candidate'&&entry.candidateIds.length===1;
  const prediction=eligible?p.reviews.find(x=>x.candidateId===entry.candidateIds[0]):null;
  if(eligible&&(!prediction||prediction.target!==entry.target))throw Error('candidate mismatch '+entry.id);
  rows.push({id:entry.id,eligible,reference:{formation:source.formation,quality:source.quality},prediction:prediction?.prediction??null,sourceIds:prediction?.readings.filter(x=>x.formation!==null).map(x=>x.sourceId)??[]});
 }
 const metric=axis=>{
  const eligible=rows.filter(r=>r.eligible&&r.reference[axis]!==null);
  const covered=eligible.filter(r=>r.prediction?.[axis]!=null);
  const agreed=covered.filter(r=>r.reference[axis]===r.prediction[axis]).length;
  return {eligible:eligible.length,predicted:covered.length,abstained:eligible.length-covered.length,agreed,disagreed:covered.length-agreed,coverage:eligible.length?covered.length/eligible.length:null,agreementGivenPrediction:covered.length?agreed/covered.length:null};
 };
 return {version:POLICY_VERSION,scope:'exposed-development-replay-not-held-out',formation:metric('formation'),quality:metric('quality'),rows,empiricalAccuracy:null};
}
