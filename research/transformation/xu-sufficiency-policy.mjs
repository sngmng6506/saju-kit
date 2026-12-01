import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {elementRelation} from '../../src/core/elements.js';

const QUALITY='xu-ziping-usegod-dingren-genuine-proxy-v1';
const NEGATIVE='xu-zaohua-ji-mao-month-ji-jia-nonformation-proxy-v1';
const URL_Q='https://www.golla.tw/sm/wz/84653.html';
const URL_N='https://www.golla.tw/sm/wz/85946.html';
const fact=(predicate,state,refs=[])=>({predicate,state,refs});
const relation=(a,b,k)=>{const r=elementRelation(a,b);return r.type===k&&r.direction==='left-to-right';};
const motif=(sourceId,sourceUrl,axis,value,conditions,eligible)=>({id:sourceId,sourceId,sourceUrl,axis,value,conditions,scope:'categorical',kind:'source-scoped-development-proxy',matched:eligible&&conditions.every(f=>f.state===true)});

// Quality and formation hypotheses do not consume pattern labels,
// useful-god selections, luck-cycle data or any earlier prediction.
export function composeXuSufficiency(r,{saju}={}){
 const base={version:'xu-sufficiency-development-v1',status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,actualQuality:null};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const env=r.stages.branchEnvironment,slots=env.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position})));
 const actors=r.stages.natalActions.context.shared.occurrences.filter(a=>a.layer==='visible');
 const reviews=r.competition.candidates.map(c=>{
  const competing=r.competition.conflicts.some(e=>e.candidateIds.includes(c.id));
  const eligible=r.completeHour&&c.includesDay&&c.adjacent&&!competing;
  const external=actors.filter(a=>!c.participants.includes(a.position));
  const clean=s=>s.state==='uncontested-substantial-observation';
  const principalAt=(p,e)=>slots.filter(s=>s.position===p&&s.element===e&&s.role==='principal'&&clean(s));
  const targetVisible=external.filter(a=>a.element===c.target&&a.uncontestedRootIds.length);
  const controller=external.filter(a=>relation(a.element,c.target,'control'));
  const principalController=slots.filter(s=>s.role==='principal'&&relation(s.element,c.target,'control'));
  const originalParticipants=c.participants.map(p=>actors.find(a=>a.position===p)).filter(a=>a.element!==c.target);
  const originalPrincipal=originalParticipants.flatMap(a=>slots.filter(s=>s.element===a.element&&s.role==='principal'));
  const originalExact=originalParticipants.flatMap(a=>slots.filter(s=>s.stem===saju.pillars[a.position].stem&&s.role!=='residual'));
  const monthWood=principalAt('month','wood'),hourWood=principalAt('hour','wood');
  const readings=[
   motif(QUALITY,URL_Q,'quality','genuine',[
    fact('ding-day-ren-hour',saju.pillars.day?.stem==='정'&&saju.pillars.hour?.stem==='임'&&c.id==='day:hour'),
    fact('mao-month-yin-hour',env.monthBranch==='묘'&&saju.pillars.hour?.branch==='인'),
    fact('uncontested-month-and-hour-wood-principals',monthWood.length>0&&hourWood.length>0,[...monthWood,...hourWood].map(s=>s.id)),
    fact('independent-rooted-target-projection',targetVisible.length>0,targetVisible.map(a=>a.occurrenceId)),
    fact('no-external-visible-controller-or-principal-controller',!controller.length&&!principalController.length,[...controller.map(a=>a.occurrenceId),...principalController.map(s=>s.id)]),
    fact('no-original-principal-or-nonresidual-exact-stem',!originalPrincipal.length&&!originalExact.length,[...originalPrincipal,...originalExact].map(s=>s.id))
   ],eligible&&c.target==='wood'),
   motif(NEGATIVE,URL_N,'formation','not-transformed',[
    fact('ji-day-jia-partner',saju.pillars.day?.stem==='기'&&c.stems.includes('갑')),
    fact('mao-month-wood-command',env.monthBranch==='묘'&&monthWood.length>0,monthWood.map(s=>s.id))
   ],eligible&&c.target==='earth')
  ];
  const vals=axis=>[...new Set(readings.filter(x=>x.axis===axis&&x.matched).map(x=>x.value))];
  const f=vals('formation'),q=vals('quality');
  return {candidateId:c.id,target:c.target,readings,prediction:{formation:f.length===1?f[0]:null,quality:q.length===1?q[0]:null},
   originalPrincipalRefs:originalPrincipal.map(s=>s.id),originalExactRefs:originalExact.map(s=>s.id),
   actualTransformation:null,actualQuality:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['development-proxies-not-universal','genuine-hypothesis-requires-later-formation-consistency','quality-not-formation','mao-month-negative-source-scoped','no-circular-pattern-or-useful-god-input','m01-remains-unresolved','no-actual-effect-or-v5-integration']};
}
export function reviewXuSufficiency({saju}={}){
 return composeXuSufficiency(reviewIntegratedTransformation({saju}),{saju});
}
