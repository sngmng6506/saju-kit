import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {elementRelation} from '../../src/core/elements.js';

const version='formation-comparison-hypothesis-v1';
const clean=s=>s.state==='uncontested-substantial-observation';
const substantial=s=>s.role!=='residual';
const relation=(a,b,kind)=>{const r=elementRelation(a,b);return r.type===kind&&r.direction==='left-to-right';};
const observe=(xs,complete)=>xs.length?true:complete?false:null;
const not=x=>x===null?null:!x;
const all=xs=>xs.includes(false)?false:xs.includes(null)?null:true;
const any=xs=>xs.includes(true)?true:xs.includes(null)?null:false;
const keys=['targetMonthPrincipal','bothOwnTargetPrincipals','targetSubstantialSlot','targetPressure','originalRetentionAnchor','allOriginalsWithoutSubstantialSlot','originalIndependentSupply'];
const value=(refs,complete)=>({state:observe(refs,complete),refs});
const sorted=xs=>[...new Set(xs)].sort();

// Explicit structural hypotheses, not claims of classical necessity/sufficiency.
// No inference from failed positive rule to negative. No point scoring.
export function compareFormationHypotheses(observations,{completeHour,competing}={}){
 if(typeof completeHour!=='boolean'||typeof competing!=='boolean'||!observations||keys.some(k=>![true,false,null].includes(observations[k])))throw TypeError('comparison scope');
 const o=observations;
 const targetAnchor=any([o.targetMonthPrincipal,o.bothOwnTargetPrincipals]);
 const weakOriginals=all([o.allOriginalsWithoutSubstantialSlot,not(o.originalIndependentSupply)]);
 const support=all([targetAnchor,weakOriginals,not(o.targetPressure)]);
 const opposition=all([o.originalRetentionAnchor,any([not(o.targetSubstantialSlot),o.targetPressure])]);
 const raw=support===true&&opposition===true?'conflicting':support===true?'supported':opposition===true?'opposed':'unresolved';
 // A proved opposing motif is not silently ignored. Missing data or a
 // still-open opposite argument must not become a categorical prediction.
 const prediction=!completeHour||competing?null:support===true&&opposition===false?'transformed':opposition===true&&support===false?'not-transformed':null;
 return {targetAnchor,weakOriginals,support,opposition,raw,prediction,blocked:[...(!completeHour?['partial-hour']:[]),...(competing?['allocation-unresolved']:[])],quality:null,actualTransformation:null,decisionAuthority:false};
}

export function reviewFormationComparison({saju}={}){
 return composeFormationComparison(reviewIntegratedTransformation({saju}));
}

// Internal composition from the same native review used by downstream research.
export function composeFormationComparison(r){
 const base={version,status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const complete=r.completeHour,env=r.stages.branchEnvironment,ret=r.stages.retentionEvidence,natal=r.stages.natalActions;
 const actors=natal.context.shared.occurrences,slots=env.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position})));
 const groundedVisible=actors.filter(a=>a.layer==='visible'&&a.uncontestedRootIds.length>0);
 const actorRefs=as=>sorted(as.flatMap(a=>[a.occurrenceId,...a.uncontestedRootIds]));
 const slotRefs=ss=>sorted(ss.map(s=>s.id));
 const reviews=r.competition.candidates.map(c=>{
  const original=ret.reviews.find(x=>x.candidateId===c.id),target=natal.context.target.reviews.find(x=>x.candidateId===c.id);
  const formation=r.stages.formationScenarios.reviews.find(x=>x.candidateId===c.id);
  if(!original||!target||!formation||original.target!==c.target||target.target!==c.target)throw Error('candidate binding');
  const participantIds=new Set(c.participants.map(p=>'visible:'+p));
  const independent=groundedVisible.filter(a=>!participantIds.has(a.occurrenceId));
  const targetSlots=slots.filter(s=>s.element===c.target);
  const monthPrincipal=targetSlots.filter(s=>s.position==='month'&&s.role==='principal'&&clean(s));
  const ownTarget=c.participants.map(pos=>targetSlots.filter(s=>s.position===pos&&s.role==='principal'&&clean(s)));
  const controllers=independent.filter(a=>relation(a.element,c.target,'control'));
  const generators=independent.filter(a=>relation(a.element,c.target,'generate'));
  const exposed=targetSlots.filter(s=>substantial(s)&&s.state==='clash-exposed');
  const competingOriginals=original.participants.filter(p=>p.element!==c.target);
  if(!competingOriginals.length)throw Error('no non-target original participant');
  const participants=original.participants.map(p=>{
   const position=p.occurrenceId.split(':')[1];
   const originalSlots=slots.filter(s=>s.element===p.element);
   const ownPrincipal=originalSlots.filter(s=>s.position===position&&s.role==='principal'&&clean(s));
   const supply=independent.filter(a=>relation(a.element,p.element,'generate'));
   return {occurrenceId:p.occurrenceId,element:p.element,sharesTargetElement:p.element===c.target,
    ownPrincipal:value(slotRefs(ownPrincipal),complete),substantialSlot:value(slotRefs(originalSlots.filter(substantial)),complete),
    independentSupply:value(actorRefs(supply),complete),nativeFactRefs:p.facts.map(f=>f.id),actualRetention:null};
  });
  const distinct=participants.filter(p=>!p.sharesTargetElement);
  const observations={
   targetMonthPrincipal:value(slotRefs(monthPrincipal),complete),
   bothOwnTargetPrincipals:{state:all(ownTarget.map(ss=>observe(ss,complete))),refs:slotRefs(ownTarget.flat())},
   targetSubstantialSlot:value(slotRefs(targetSlots.filter(substantial)),complete),
   targetPressure:value(sorted([...actorRefs(controllers),...slotRefs(exposed)]),complete),
   originalRetentionAnchor:{state:any(distinct.map(p=>p.ownPrincipal.state)),refs:sorted(distinct.flatMap(p=>p.ownPrincipal.refs))},
   allOriginalsWithoutSubstantialSlot:{state:all(distinct.map(p=>not(p.substantialSlot.state))),refs:sorted(distinct.flatMap(p=>[p.occurrenceId,...p.nativeFactRefs]))},
   originalIndependentSupply:{state:any(distinct.map(p=>p.independentSupply.state)),refs:sorted(distinct.flatMap(p=>p.independentSupply.refs))}
  };
  const competing=r.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  const comparison=compareFormationHypotheses(Object.fromEntries(Object.entries(observations).map(([k,v])=>[k,v.state])),{completeHour:complete,competing});
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,observations,participants,
   targetEnvironment:{monthBranch:env.monthBranch,season:env.season,monthClauses:formation.monthClauses,slotIds:slotRefs(targetSlots),
    independentGroundedGeneratorRefs:actorRefs(generators),independentGroundedControllerRefs:actorRefs(controllers),
    clashExposedSubstantialSlotRefs:slotRefs(exposed),sharedOriginalRootIds:target.sharedOriginalRootIds,
    natalRouteRefs:target.routes.map(a=>a.edgeId),actualTargetEffect:null},
   comparison,actualTransformation:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['explicit-unvalidated-structural-hypotheses','grounded-observation-not-effective-supply','clash-exposure-not-actual-injury','same-target-participant-not-an-opposing-element','no-competition-resolution','no-quality-promotion','not-integrated-into-frozen-policy']};
}
