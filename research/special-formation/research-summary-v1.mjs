import {getSaju} from '../../src/core/calendar.js';
import {buildUsefulElementObjectivesBundle} from './useful-element-objectives-v1.mjs';
import {analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';

const VERSION='research-summary-v1';
const elements=['wood','fire','earth','metal','water'];
const need=(ok,msg)=>{if(!ok)throw Error('research summary: '+msg);};
const clone=x=>JSON.parse(JSON.stringify(x));
const observed=(n,complete)=>n>0?true:complete?false:null;
const tally=xs=>Object.fromEntries([...new Set(xs)].map(k=>[k,xs.filter(x=>x===k).length]));
// Opt-in lossy projection, not an alternative inference policy. No
// caller-provided evidence or persistent cache. Detail refs are local
// to the companion result of this same request, not global IDs.
export function analyzeResearchSummary(input){
 return buildResearchSummaryBundle(input).summary;
}
export function buildResearchSummaryBundle({birth,birthBasis,target,gender}={}){
 let detail;
 if(target!==undefined){
  detail=analyzeTemporalWitnesses({birth,birthBasis,target,gender});
 }else{
  need(gender===undefined,'gender requires a temporal target');
  const saju=getSaju(birth);
  const normalized={...saju.solar,hh:birth.hh??null,mm:birth.mm??null,calendar:'solar',timezone:birth.timezone??'Asia/Seoul'};
  const {result:natal}=buildUsefulElementObjectivesBundle({saju,birth:normalized,birthBasis});
  detail={natal,temporal:null,review:null,witnessReview:null};
 }
 return {summary:project(detail,birthBasis),detail};
}
function project({natal,temporal:t,review:r,witnessReview:w},birthBasis){
 const {synthesis:s,formation:f,objectiveReview:o}=natal;
 need(s.selectionAuthority===false&&o.decisionAuthority===false&&f.decisionAuthority===false&&s.usefulElement===null&&s.favorableElements===null&&s.unfavorableElements===null,'authority boundary');
 const usable=['diagnostic','partial'].includes(s.status),complete=s.completeHour;
 const out={version:VERSION,projection:'lossy-summary',detailScope:'same-request-companion-only',
  policies:{synthesis:s.version,formation:f.version,objectives:o.version,balance:s.balance?.policy??null,patternStrength:s.balance?.patternStrengthPolicy??null,pattern:s.pattern?.policy??null,climate:s.climate?.policy??null,temporal:t?.version??null,witness:w?.version??null},
  status:s.status,birthBasis,completeHour:complete,decisionAuthority:false,confirmedDirection:null,selectedPattern:null,selectedFamily:null,usefulElement:null,favorableElements:null,unfavorableElements:null,actualOutcome:null,score:null,
  reasons:[...s.reasons],blockers:[...s.selectionReview.blockers],
  strength:null,formation:null,pattern:null,methods:null,scenarios:null,temporal:null,
  limitations:['lossy-not-reconstructible','counts-not-strength-or-votes','candidate-not-favorable','zero-observed-not-absence-in-partial-scope','no-empirical-prediction']};
 if(usable){
  need(o.status===s.status&&f.status===s.status,'natal scope mismatch');
  out.strength={status:s.balance.status,scope:'ordinary-chart-assumption',directionHypothesis:s.balance.direction,patternDirectionHypothesis:s.balance.patternDirection,comparison:s.balance.directionComparison,
   branches:s.balance.branches.map(b=>({assumedDirection:b.assumedDirection,candidates:b.candidates.map(c=>({element:c.element,category:c.category,presence:c.presence,objectiveId:JSON.stringify(['balance',b.assumedDirection,c.element])}))})),
   confirmedDirection:null};
  out.formation={ordinaryConfirmed:null,specialConfirmed:null,hypotheses:f.hypotheses.map(h=>({family:h.family,status:h.formationStatus,unresolvedConditionIds:h.obligations.filter(x=>x.status==='unresolved').map(x=>x.id)})),
   roles:f.roleInventory.map(a=>({role:a.role,visibleCount:a.visibleIds.length,hiddenCount:a.hiddenIds.length,observed:a.observed,effectiveDominance:null}))};
  out.pattern={familyHypothesis:s.pattern.familyHypothesis,candidates:s.candidates.map(c=>({candidateId:c.candidateId,family:c.family,status:c.status,
   anchorIds:c.anchors.map(a=>a.id),participantCount:c.participants.length,possibleSupplyContactCount:c.routeContacts.length,jointPlanStatus:c.jointPlanStatus??null,selected:null}))};
  const climate=o.objectives.filter(x=>x.method==='climate');
  const supplementary=method=>{
   const source=s.supplementaryMethods[method],rows=o.objectives.filter(x=>x.method===method);
   return {policy:source.policy,status:source.status,observedObjectiveCount:rows.length,byElement:elements.map(element=>{
    const group=rows.filter(x=>(method==='mediation'?x.sourceRef.via:x.observations.remedyElement)===element);
    const n=group.length,observedRouteOrRemedyRefCount=group.reduce((a,x)=>a+(method==='mediation'?x.observations.routeCount:x.observations.remedyNodeIds.length),0);
    return {element,observedObjectiveCount:n,observed:observed(n,complete),observedRouteOrRemedyRefCount,effective:null};
   }),detailSelector:{owner:'natal.objectiveReview.objectives',method},effective:null};
  };
  out.methods={
   balance:{status:s.balance.status,detailSelector:{owner:'natal.objectiveReview.objectives',method:'balance'}},
   pattern:{policy:s.pattern.policy,detailSelector:{owner:'natal.objectiveReview.objectives',method:'pattern'}},
   climate:{status:s.climate.status,groups:climate.map(x=>({objectiveId:x.id,groupId:x.sourceRef.groupId,alternative:x.sourceRef.alternative,condition:x.observations.condition,
    requiredStems:x.observations.requiredStems.map(q=>({stem:q.stem,status:q.status,exactVisibleIds:q.exactVisibleIds})),adequacyConfirmed:null})),adequacyConfirmed:null},
   mediation:supplementary('mediation'),remedy:supplementary('remedy')};
  out.scenarios=o.scenarios.map(q=>({id:q.id,candidateId:q.candidateId,assumedDirection:q.assumedDirection,ordinaryConditionId:q.ordinaryConditionId,possibleContactCount:q.contactIds.length,
   reviewObligations:[...new Set([...q.existingReviewObligations,...q.additionalReviewObligations])],selectedElement:null}));
 }
 if(t){
  need(t.selectionAuthority===false&&r.decisionAuthority===false&&w.decisionAuthority===false,'temporal authority');
  const v={status:t.status,reason:t.reason,completeHour:t.completeHour,decadeStatus:t.daeun.status,decadeReason:t.daeun.reason,exactDecadeTransitionResolved:false,
   target:t.calendar.target,layers:null,groups:null,witnesses:null,actualOutcome:null};
  if(t.observations){
   v.layers=r.layers.map(l=>{
    const arrivals=r.arrivals.filter(a=>a.layerId===l.id);
    const pairs=t.observations.pairs.filter(p=>p.left===l.layer);
    return {layerId:l.id,layer:l.layer,interval:l.interval,pillar:l.pillar,
     observedArrivalCount:arrivals.length,tenGodCounts:tally(arrivals.map(a=>a.tenGod)),
     observedBranchContactCount:pairs.filter(p=>p.branchSignals.length).length,
     observedStemCombinationCount:pairs.filter(p=>p.stemCombination).length,effective:null};
   });
   v.groups=t.observations.groups.combined.map(g=>({type:g.type,members:g.members,newMembership:g.newMembership,requiredTransitLayers:g.requiredTransitLayers,transformationConfirmed:null}));
   v.witnesses=w.witnesses.map(x=>({id:x.id,candidateId:x.candidateId,ruleId:x.ruleId,kind:x.kind,mandatoryActorIds:x.mandatoryActorIds,
    alternativeIds:x.alternatives.map(a=>a.id),threatId:x.threatId,exceptionAuxiliary:x.exceptionContext?{visibleHurtingActorIds:x.exceptionContext.visibleHurtingActorIds,wealthActorIds:x.exceptionContext.wealthActorIds,resourceActorIds:x.exceptionContext.resourceActorIds,exceptionApplied:null}:null,effective:null}));
  }
  out.temporal=v;
 }
 return clone(out);
}
