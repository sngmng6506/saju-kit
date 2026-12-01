import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {analyzeBranchGroups} from '../../src/core/relations.js';

const XIN='https://tianjihq.com/zh-TW/learn/books/zaohua-yuanyao/108';
const GUI='https://www.golla.tw/sm/wz/85949.html';
const YI='https://tianjihq.com/en/learn/books/zaohua-yuanyao/31';
const fact=(predicate,state,refs=[])=>({predicate,state,refs});
const reading=(id,url,axis,value,conditions,eligible)=>({id,sourceId:id,sourceUrl:url,axis,value,conditions,scope:'source-scoped-development-proxy',matched:eligible&&conditions.every(x=>x.state===true)});
const uniq=xs=>[...new Set(xs)];
// Source-specific development hypotheses from exposed Xu commentary.
// No case labels, luck-cycle assumptions, biography, or measured strength.
export function composeXuSeasonalQuality(r,{saju}={}){
 const base={version:'xu-seasonal-quality-development-v1',status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,actualQuality:null};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const env=r.stages.branchEnvironment,branches=env.branches,slots=branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position,branch:b.branch})));
 const groups=analyzeBranchGroups(branches.map(b=>b.branch));
 const at=p=>saju.pillars[p],branchAt=p=>branches.find(b=>b.position===p);
 const reviews=r.competition.candidates.map(c=>{
  const competing=r.competition.conflicts.some(e=>e.candidateIds.includes(c.id));
  const eligible=r.completeHour&&c.adjacent&&c.includesDay&&!competing;
  const external=Object.entries(saju.pillars).filter(([p,x])=>x&&!c.participants.includes(p));
  const waterVisible=external.filter(([,p])=>['임','계'].includes(p.stem));
  const west=groups.filter(g=>g.type==='branch.seasonalHarmony'&&g.associatedElement==='metal');
  const metalClash=slots.filter(s=>s.element==='metal'&&s.role!=='residual'&&s.state==='clash-exposed');
  const haiJia=slots.filter(s=>s.branch==='해'&&s.stem==='갑'&&s.state!=='clash-exposed');
  // The author describes Bing, not absence of all fire. The native
  // convention retains Ding middle qi in Xu. Keep that evidence separate.
  const exactBing=slots.filter(s=>s.stem==='병');
  const firePrincipal=slots.filter(s=>s.element==='fire'&&s.role==='principal');
  const otherFire=slots.filter(s=>s.element==='fire'&&s.stem!=='병');
  const chen=branches.filter(b=>b.branch==='진');
  const hourFire=branchAt('hour')?.slots.filter(s=>s.element==='fire'&&s.role==='principal')??[];
  const readings=[
   reading('xu-xin-xu-month-metal-water-supply-proxy-v1',XIN,'formation','transformed',[
    fact('xin-day-adjacent-bing-hour',at('day')?.stem==='신'&&at('hour')?.stem==='병'&&c.id==='day:hour'),
    fact('xu-month',env.monthBranch==='술'),
    fact('complete-western-metal-seasonal-group',west.length>0,west.flatMap(g=>g.members)),
    fact('no-clash-exposed-substantial-metal',metalClash.length===0,metalClash.map(s=>s.id)),
    fact('independent-ren-and-gui-visible',uniq(waterVisible.map(([,p])=>p.stem)).length===2,waterVisible.map(([p])=>'visible:'+p)),
    fact('hai-hidden-jia-observation',haiJia.length>0,haiJia.map(s=>s.id)),
    fact('no-literal-exact-bing-slot',exactBing.length===0,exactBing.map(s=>s.id)),
    fact('no-fire-principal-slot',firePrincipal.length===0,firePrincipal.map(s=>s.id))
   ],eligible&&c.target==='water'),
   reading('xu-gui-chen-month-bing-chen-hour-proxy-v1',GUI,'formation','transformed',[
    fact('gui-day-wu-month-pair',at('day')?.stem==='계'&&at('month')?.stem==='무'&&c.id==='month:day'),
    fact('chen-month',env.monthBranch==='진'),
    fact('bing-chen-hour',at('hour')?.stem==='병'&&at('hour')?.branch==='진',['visible:hour','branch:hour']),
    fact('no-clash-exposed-chen-principal',!slots.some(s=>s.branch==='진'&&s.role==='principal'&&s.state==='clash-exposed'))
   ],eligible&&c.target==='fire'),
   reading('xu-yi-shen-month-wu-hour-jiahua-proxy-v1',YI,'quality','jiahua',[
    fact('yi-day-geng-month-pair',at('day')?.stem==='을'&&at('month')?.stem==='경'&&c.id==='month:day'),
    fact('shen-month',env.monthBranch==='신'),
    fact('no-chen-branch',chen.length===0,chen.map(b=>b.position)),
    fact('wu-hour-principal-fire-observed',at('hour')?.branch==='오'&&hourFire.length>0,hourFire.map(s=>s.id)),
    fact('remote-zi-wu-contact-in-source-scope',at('year')?.branch==='자',['branch:year','branch:hour'])
   ],eligible&&c.target==='metal')
  ];
  const values=axis=>uniq(readings.filter(a=>a.matched&&a.axis===axis).map(a=>a.value));
  const f=values('formation'),q=values('quality');
  return {candidateId:c.id,target:c.target,readings,prediction:{formation:f.length===1?f[0]:null,quality:q.length===1?q[0]:null},formationConflict:f.length>1,qualityConflict:q.length>1,
   rootDistinction:{exactBingSlotIds:exactBing.map(s=>s.id),otherFireSlots:otherFire.map(s=>({id:s.id,stem:s.stem,role:s.role,state:s.state})),effectiveRoot:null},
   actualTransformation:null,actualQuality:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['post-v4-exposure-development','source-specific-proxies-not-universal','literal-root-absence-not-effective-rootlessness','seasonal-group-observation-not-branch-transformation','seasonal-progress-within-month-unobserved','jiahua-does-not-imply-formation','no-pattern-or-actual-effect-verdict','not-integrated-into-v4']};
}
export function reviewXuSeasonalQuality({saju}={}){
 return composeXuSeasonalQuality(reviewIntegratedTransformation({saju}),{saju});
}
