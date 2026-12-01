import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {elementRelation} from '../../src/core/elements.js';
import {analyzeBranchGroups} from '../../src/core/relations.js';

const sourceId='wei-qianli-formation-development-v1';
const sourceUrl='https://www.cnddy.com/1607.html';
const months={earth:['진','술','축','미'],metal:['사','유','축','신'],water:['신','자','진','해'],wood:['해','묘','미','인'],fire:['인','오','술','사']};
const clean=s=>s.state==='uncontested-substantial-observation';
const controls=(a,b)=>{const r=elementRelation(a,b);return r.type==='control'&&r.direction==='left-to-right';};
const fact=(predicate,state,refs=[])=>({predicate,state,refs});
const motif=(id,axis,conditions,eligible)=>({id,axis,conditions,matched:eligible&&conditions.every(c=>c.state===true),kind:'source-scoped-development-proxy'});

// The Wei text distinguishes transformation from pattern destruction.
// These are deliberately restricted development proxies, not universal
// sufficient conditions or a claim of actual metaphysical effects.
export function reviewWeiFormation({saju}={}){
 return composeWeiFormation(reviewIntegratedTransformation({saju}));
}

export function composeWeiFormation(r){
 const base={version:sourceId,sourceId,sourceUrl,status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,actualPattern:null};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const env=r.stages.branchEnvironment,shared=r.stages.natalActions.context.shared;
 const branches=env.branches,slots=branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position,branch:b.branch,earthMoistureClass:b.earthMoistureClass})));
 const groups=analyzeBranchGroups(branches.map(b=>b.branch));
 const reviews=r.competition.candidates.map(c=>{
  const complete=r.completeHour,external=shared.occurrences.filter(a=>a.layer==='visible'&&!c.participants.includes(a.position));
  const competition=r.competition.conflicts.filter(x=>x.candidateIds.includes(c.id));
  const original= c.participants.map(position=>shared.occurrences.find(a=>a.occurrenceId==='visible:'+position));
  if(original.some(a=>!a))throw Error('participant binding');
  // Wei explicitly declines branch transformation; preserve literal month qi
  // under branch combination, but not under clash. Do not alter native root state.
  const targetMonth=slots.filter(s=>s.position==='month'&&s.element===c.target&&s.role==='principal'&&s.state!=='clash-exposed');
  const targetGroup=groups.filter(g=>g.type==='branch.threeHarmony'&&g.associatedElement===c.target);
  const clashedTarget=slots.filter(s=>s.element===c.target&&s.role!=='residual'&&s.state==='clash-exposed');
  const retained=original.filter(a=>a.element!==c.target).flatMap(a=>slots.filter(s=>s.position===a.position&&s.element===a.element&&s.role==='principal'&&clean(s)));
  const visiblePressure=external.filter(a=>controls(a.element,c.target));
  const branchPressure=slots.filter(s=>s.role==='principal'&&controls(s.element,c.target));
  const wetException=branchPressure.filter(s=>c.target==='water'&&s.element==='earth'&&s.earthMoistureClass==='wet-earth');
  const patternPressure=[...visiblePressure.map(a=>a.occurrenceId),...branchPressure.filter(s=>!wetException.includes(s)).map(s=>s.id)];
  const eligible=complete&&c.includesDay&&competition.length===0;
  const monthMatch=months[c.target].includes(env.monthBranch);
  const anchor=targetMonth.length>0||targetGroup.length>0&&clashedTarget.length===0;
  const readings=[
   motif('seasonal-anchor-uncontested-adjacent','transformed',[
    fact('adjacent-day-pair',c.adjacent),fact('wei-month-clause',monthMatch,[env.monthBranch]),
    fact('wei-literal-principal-month-or-complete-unclashed-target-group',anchor,[...targetMonth.map(s=>s.id),...targetGroup.map(g=>g.type)]),
    fact('no-clean-own-principal-of-nontarget-original',retained.length===0,retained.map(s=>s.id))
   ],eligible),
   motif('remote-day-pair','not-transformed',[
    fact('day-pair-separated-by-at-least-one-visible-slot',!c.adjacent,c.participants)
   ],eligible)
  ];
  const states=[...new Set(readings.filter(x=>x.matched).map(x=>x.axis))];
  const formation=states.length===1?states[0]:null;
  return {candidateId:c.id,target:c.target,readings,prediction:{formation,quality:null},formationConflict:states.length>1,
   monthAnchorObservations:targetMonth.map(s=>({slotId:s.id,nativeState:s.state,sourceReading:'literal-month-qi-no-branch-rewrite',actualAccess:null})),
   patternReview:{scope:'structural-pressure-not-pattern-verdict',visiblePressureIds:visiblePressure.map(a=>a.occurrenceId),branchPressureIds:branchPressure.map(s=>s.id),wetEarthExceptionIds:wetException.map(s=>s.id),pressureIds:patternPressure,actualPattern:null},
   actualTransformation:null,actualPattern:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['development-after-v3-label-exposure','day-participating-only','no-competition-resolution','restricted-seasonal-proxy-not-equivalent-to-source-pattern-rule','pattern-pressure-not-formation-veto','no-pattern-or-quality-classification','not-integrated-into-frozen-v3']};
}
