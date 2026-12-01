import {predictOperationalTransformation} from './operational-policy.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {analyzeBranchGroups} from '../../src/core/relations.js';

export const POLICY_VERSION_V2='operational-transformation-v2';
const SHEN='https://zh.wikisource.org/zh-hant/神峰通考#從化格';
const SAN='https://www.chinese-classics.org/read/shushu/mingli/san-ming-tong-hui/006';
const REN='https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/045/';
const clean=s=>s.state==='uncontested-substantial-observation';
const empty=(reason)=>({formation:null,quality:null,reason,rules:[],refs:[]});
const proposed=(sourceId,sourceUrl,kind,rule,conditions,refs,formation,eligible)=>{
 const hit=eligible&&conditions.every(c=>c.state===true);
 return {sourceId,sourceUrl,kind,conditions, ...(hit?{formation,quality:null,reason:'operational-motif-matched',rules:[rule],refs}:{...empty(eligible?'motif-not-matched':'outside-motif-scope'),refs:eligible?refs:[]})};
};
const check=(predicate,state)=>({predicate,state});

// Source propositions, literal observations and development proxies remain
// distinct. No majority vote, default priority, or failure-as-negation.
export function reconcileOperationalReadings(readings){
 const active=readings.filter(r=>r.formation!==null);
 const fs=new Set(active.map(r=>r.formation));
 const qs=new Set(active.filter(r=>r.formation==='transformed').map(r=>r.quality).filter(q=>q!==null));
 const formation=fs.size===1?[...fs][0]:null;
 return {formation,quality:formation==='transformed'&&qs.size===1?[...qs][0]:null,formationConflict:fs.size>1,qualityConflict:qs.size>1};
}

export function predictOperationalTransformationV2({saju}={}){
 const previous=predictOperationalTransformation({saju});
 const base={version:POLICY_VERSION_V2,status:previous.status,completeHour:previous.completeHour,decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(previous.status))return {...base,issues:previous.issues,reviews:[],candidateGroups:[]};
 const r=reviewIntegratedTransformation({saju});
 if(r.status!==previous.status)throw Error('native replay mismatch');
 const env=r.stages.branchEnvironment,ret=r.stages.retentionEvidence;
 const branches=env.branches,allSlots=branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position,branch:b.branch})));
 const branchAt=p=>branches.find(b=>b.position===p);
 const principal=(p,element)=>branchAt(p)?.slots.some(s=>s.role==='principal'&&s.element===element&&s.state!=='clash-exposed')??false;
 const groups=analyzeBranchGroups(branches.map(b=>b.branch));
 const reviews=r.competition.candidates.map(c=>{
  const prior=previous.reviews.find(p=>p.candidateId===c.id);
  if(!prior||prior.target!==c.target||prior.actualTransformation!==null)throw Error('v1 parity');
  const competing=r.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  const eligible=r.completeHour&&c.adjacent&&!competing;
  const pos=stem=>c.participants[c.stems.indexOf(stem)];
  const ofStem=stem=>ret.reviews.find(x=>x.candidateId===c.id).participants.find(p=>p.stem===stem);
  const refs=allSlots.filter(s=>s.element===c.target||s.element==='metal').map(s=>({owner:'branchEnvironment',slotId:s.id,state:s.state,role:s.role,position:s.position}));
  const branchRefs=branches.map(b=>({owner:'branchEnvironment',position:b.position,branch:b.branch}));
  const dingRen=eligible&&c.includesDay&&c.target==='wood';
  const woodMonth=['인','묘'].includes(env.monthBranch);
  const renPos=pos('임');
  const metalPrincipal=allSlots.some(s=>s.element==='metal'&&s.role==='principal');
  const visibleMetal=Object.values(saju.pillars).some(p=>['경','신'].includes(p?.stem));
  const renNoSubstantial=dingRen&&ofStem('임').facts.find(f=>f.kind==='substantial-element-slot-absent').state==='supported';
  const shiShen=branches.some(b=>b.branch==='사')&&branches.some(b=>b.branch==='신');
  const metalOnShen=allSlots.filter(s=>s.branch==='신'&&s.element==='metal'&&s.role==='principal');
  const extra=[
   proposed('shenfeng-dingren-spring-root-proxy-v1',SHEN,'development-proxy-hypothesis','spring-target-root-without-substantial-ren-root',[
    check('wood-principal-month',woodMonth&&principal('month','wood')),
    check('ren-on-wood-principal',principal(renPos,'wood')),
    check('ren-substantial-water-slot-absent',renNoSubstantial),
    check('no-metal-principal',!metalPrincipal),check('no-visible-metal',!visibleMetal)
   ],[...branchRefs,...refs], 'transformed',dingRen),
   proposed('shenfeng-dingren-sishen-injury-proxy-v1',SHEN,'development-proxy-hypothesis','wood-month-sishen-metal-observation',[
    check('wood-principal-month',woodMonth),
    check('si-and-shen-observed',shiShen),
    check('ren-on-shen',branchAt(renPos)?.branch==='신'),
    check('metal-principal-on-shen',metalOnShen.length>0)
   ],[...branchRefs,...metalOnShen.map(s=>({owner:'branchEnvironment',slotId:s.id,state:s.state}))],'not-transformed',dingRen),
   // The text explicitly provides an Yi-day/Geng-Chen hour rule with a
   // complete metal group. Rootlessness is a declared structural proxy.
   proposed('shenfeng-yigeng-metal-group-v1',SHEN,'restricted-textual-reading-with-proxy','yi-day-geng-chen-complete-metal-group',[
    check('yi-day-geng-hour-chen',pos('을')==='day'&&pos('경')==='hour'&&branchAt('hour')?.branch==='진'),
    check('complete-metal-three-harmony',groups.some(g=>g.type==='branch.threeHarmony'&&g.associatedElement==='metal')),
    check('no-nonresidual-wood-slot',!allSlots.some(s=>s.element==='wood'&&s.role!=='residual')),
    check('no-branch-clash-exposed-metal-slot',!allSlots.some(s=>s.element==='metal'&&s.state==='clash-exposed'))
   ],[...branchRefs,...refs],'transformed',eligible&&c.target==='metal'&&c.includesDay),
   proposed('sanming-wugui-time-position-proxy-v1',SAN,'development-proxy-hypothesis','yin-month-participants-on-fire-principals',[
    check('yin-month',env.monthBranch==='인'),
    check('si-and-wu-participant-branches',new Set(c.participants.map(p=>branchAt(p)?.branch)).size===2&&c.participants.every(p=>['사','오'].includes(branchAt(p)?.branch))),
    check('both-fire-principal-not-clash-exposed',c.participants.every(p=>principal(p,'fire')))
   ],[...branchRefs,...refs],'transformed',eligible&&c.target==='fire'&&c.includesDay&&c.participants.includes('hour')),
   proposed('ren-yigeng-retention-injury-proxy-v1',REN,'development-proxy-hypothesis','wood-retention-and-visible-fire-control',[
    check('late-spring-chen-month',env.monthBranch==='진'),
    check('yi-own-wei-wood-middle',branchAt(pos('을'))?.branch==='미'&&branchAt(pos('을'))?.slots.some(s=>s.element==='wood'&&s.role==='middle'&&clean(s))===true),
    check('visible-fire-controller',Object.values(saju.pillars).some(p=>['병','정'].includes(p?.stem))),
    check('no-uncontested-substantial-metal',!allSlots.some(s=>s.element==='metal'&&s.role!=='residual'&&clean(s)))
   ],[...branchRefs,...refs],'not-transformed',eligible&&c.target==='metal'&&!c.includesDay&&env.dayElement==='earth')
  ];
  const readings=[...prior.readings,...extra],resolved=reconcileOperationalReadings(readings);
  return {...prior,readings,prediction:{formation:resolved.formation,quality:resolved.quality},formationConflict:resolved.formationConflict,qualityConflict:resolved.qualityConflict,actualTransformation:null,actualQuality:null};
 });
 // A connected candidate group is not a selected pairing. Never turn an
 // aggregate opinion or all-abstention into an individual prediction.
 const candidateGroups=r.competition.components.filter(c=>c.contested).map(g=>({candidateIds:[...g.candidateIds],candidatePredictions:g.candidateIds.map(id=>({candidateId:id,...reviews.find(x=>x.candidateId===id).prediction})),selectedCandidateId:null,formation:null,quality:null,reason:'shared-stem-allocation-unresolved',decisionAuthority:false}));
 return {...base,issues:[],reviews,candidateGroups,limitations:['development-proxies-not-established-classical-rules','v1-retained-no-priority','no-quality-promotion-from-formation','group-allocation-unresolved','actual-efficacy-unresolved','no-production-authority']};
}
