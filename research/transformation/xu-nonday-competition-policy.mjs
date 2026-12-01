import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewPairAllocation} from './pair-allocation.mjs';

const SOURCE='xu-bing-wei-month-nonday-dingren-competition-proxy-v1';
const URL='https://tianjihq.com/zh-TW/learn/books/zaohua-yuanyao/44';
const order=['year','month','day','hour'];
const fact=(predicate,state,refs=[])=>({predicate,state,refs});
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));

// Xu's sixth-month Bing example is a group-level textual reading, not
// a global exception to jealousy or an assertion of actual wood efficacy.
export function composeXuNonDayCompetition(r,{saju}={}){
 const base={version:SOURCE,status:r.status,completeHour:r.completeHour,sourceId:SOURCE,sourceUrl:URL,actualTransformation:null,decisionAuthority:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[],groups:[]};
 const env=r.stages.branchEnvironment;
 const allocation=reviewPairAllocation(order.map(p=>saju.pillars[p]?.stem??null));
 if(allocation.completeHour!==r.completeHour||!same(allocation.competition.candidates.map(c=>c.id),r.competition.candidates.map(c=>c.id)))throw Error('allocation parity');
 const cs=r.competition.candidates;
 const groups=allocation.groups.filter(g=>g.candidateIds.length>1).map(g=>{
  const members=g.candidateIds.map(id=>cs.find(c=>c.id===id));
  if(members.some(c=>!c||c.target!==g.target))throw Error('group binding');
  const positions=[...new Set(members.flatMap(c=>c.participants))];
  const stems=positions.map(p=>saju.pillars[p].stem);
  const common=positions.filter(p=>members.every(c=>c.participants.includes(p)));
  const topology=g.contests[0];
  const wood=env.branches.filter(b=>positions.includes(b.position)).flatMap(b=>b.slots.filter(s=>s.element==='wood'&&s.role!=='residual').map(s=>({...s,position:b.position})));
  const openWood=wood.filter(s=>s.state!=='clash-exposed');
  const fireBlade=env.branches.filter(b=>b.branch==='오');
  const conditions=[
   fact('two-nonday-ding-ren-edges',g.target==='wood'&&members.length===2&&members.every(c=>!c.includesDay&&c.stems.includes('정')&&c.stems.includes('임')),g.candidateIds),
   fact('one-ren-two-ding-common-ren',positions.length===3&&stems.filter(s=>s==='임').length===1&&stems.filter(s=>s==='정').length===2&&common.length===1&&saju.pillars[common[0]]?.stem==='임',positions),
   fact('same-side-one-adjacent-one-separated-rival',topology?.topology==='same-side'&&members.filter(c=>c.adjacent).length===1&&g.candidates.some(c=>c.adjacent&&c.allRivalsRemoteSeparated),g.contests),
   fact('bing-day-wei-month',saju.pillars.day?.stem==='병'&&env.monthBranch==='미',['visible:day','branch:month']),
   fact('no-wu-branch-as-in-source',fireBlade.length===0,fireBlade.map(b=>b.position)),
   fact('nonresidual-wood-in-participant-branch-not-clash-exposed',openWood.length>0,openWood.map(s=>s.id))
  ];
  const matched=r.completeHour&&conditions.every(x=>x.state===true);
  const claim={id:SOURCE,sourceId:SOURCE,sourceUrl:URL,scope:'pair-group-existential',candidateIds:[...g.candidateIds],axis:'formation',value:matched?'transformed':null,matched,conditions,kind:'source-scoped-development-proxy'};
  return {candidateIds:[...g.candidateIds],target:g.target,formation:claim.value,quality:null,claims:[claim],woodObservations:wood.map(s=>({slotId:s.id,state:s.state,actualAccess:null})),
   selectedAllocation:null,selectedCandidateId:null,actualTransformation:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews:cs.map(c=>({candidateId:c.id,target:c.target,prediction:{formation:null,quality:null},actualTransformation:null,decisionAuthority:false})),groups,
  limitations:['post-v4-exposure-development','group-existential-not-all-edges','source-specific-day-and-season-context','wood-observation-not-effective-root','no-wu-clause-is-context-not-universal-veto','no-allocation-or-quality-promotion','not-v5']};
}
export function reviewXuNonDayCompetition({saju}={}){
 return composeXuNonDayCompetition(reviewIntegratedTransformation({saju}),{saju});
}
