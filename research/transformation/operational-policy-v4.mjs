import {predictOperationalTransformationV3,reconcileIntegratedPredictions,reconcileIntegratedGroup} from './operational-policy-v3.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeWeiFormation} from './wei-formation-policy.mjs';
import {composeWeiCompetition} from './wei-competition-policy.mjs';
import {composeWeiPattern} from './wei-pattern-policy.mjs';
import {reviewPairAllocation,projectExistentialGroup} from './pair-allocation.mjs';

export const POLICY_VERSION_V4='operational-transformation-v4';
const positions=['year','month','day','hour'];
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
const index=(xs,k)=>{if(!Array.isArray(xs)||xs.some(x=>!x||typeof x[k]!=='string'||!x[k])||new Set(xs.map(x=>x[k])).size!==xs.length)throw TypeError('inventory');return new Map(xs.map(x=>[x[k],x]));};
const values=xs=>[...new Set(xs)];
const FORM=['transformed','not-transformed',null];
const positive='transformed',negative='not-transformed';

// Group assertions describe existential formation over the exact component.
// They are independent claims, not individual edge labels. Projection from
// candidates is derived evidence, not a second source or vote.
export function reconcileV4Group(group,rows,groupClaims=[],{completeHour}={}){
 if(typeof completeHour!=='boolean'||!Array.isArray(group?.candidateIds)||!group.candidateIds.length||!Array.isArray(groupClaims))throw TypeError('group scope');
 const claimMap=index(groupClaims,'id');
 for(const c of claimMap.values())if(c.scope!=='pair-group-existential'||!Array.isArray(c.candidateIds)||!same(c.candidateIds,group.candidateIds)||typeof c.sourceId!=='string'||!c.sourceId||!FORM.includes(c.value))throw TypeError('group claim binding');
 const initial=reconcileIntegratedGroup(group,rows,{completeHour});
 const projected=initial.formation;
 const direct=completeHour?values(groupClaims.map(c=>c.value).filter(x=>x!==null)):[];
 const directConflict=direct.length>1;
 const projectionConflict=projected!==null&&direct.some(v=>v!==projected);
 const formationConflict=directConflict||projectionConflict||initial.allocationConflict;
 const conflictingIds=new Set(initial.conflictedCandidateIds);
 // An existential negative contradicts each positive edge. An existential
 // positive contradicts the conjunction of ALL negative edges. A positive
 // group and one negative edge can coexist. No group-to-edge promotion.
 if(completeHour&&direct.includes(negative))for(const c of initial.candidates)if(c.prediction.formation===positive)conflictingIds.add(c.candidateId);
 if(completeHour&&direct.includes(positive)&&projected===negative)for(const c of initial.candidates)conflictingIds.add(c.candidateId);
 const candidates=initial.candidates.map(c=>{
  if(!conflictingIds.has(c.candidateId))return {...c,groupScopeConflict:false};
  return {...c,groupScopeConflict:!c.allocationConflict||projectionConflict,prediction:{formation:null,quality:c.prediction.quality==='genuine'?null:c.prediction.quality}};
 });
 const possible=values([...(projected!==null?[projected]:[]),...direct]);
 const formation=completeHour&&!formationConflict&&possible.length===1?possible[0]:null;
 const after=projectExistentialGroup(group,candidates.map(c=>({candidateId:c.candidateId,formation:c.prediction.formation,scope:'unconditional-candidate-prediction'})),{completeHour});
 const feasibleAllocations=completeHour?group.allocations.filter(a=>
  after.positiveCandidateIds.every(id=>a.includes(id))&&after.negativeCandidateIds.every(id=>!a.includes(id))&&
  (formation===positive?a.length>0:formation===negative?a.length===0:true)):[];
 if(completeHour&&!feasibleAllocations.length)throw Error('inconsistent group hypothesis inventory');
 return {candidateIds:[...group.candidateIds],target:group.target,candidates,claims:groupClaims,projectedFormation:projected,formation,quality:null,
  formationConflict,directConflict,projectionConflict,allocationConflict:initial.allocationConflict,conflictedCandidateIds:[...conflictingIds].sort(),
  feasibleAllocations,selectedAllocation:null,selectedCandidateId:null,scope:'pair-group-existential-under-v4-hypotheses',actualTransformation:null,decisionAuthority:false};
}

export function predictOperationalTransformationV4({saju}={}){
 const native=reviewIntegratedTransformation({saju});
 const base={version:POLICY_VERSION_V4,status:native.status,completeHour:native.completeHour,coverageComplete:false,actualTransformation:null,actualQuality:null,actualPattern:null,decisionAuthority:false};
 if(!['diagnostic','partial'].includes(native.status))return {...base,issues:native.issues,reviews:[],candidateGroups:[],crossPairRelations:[]};
 const old=predictOperationalTransformationV3({saju}),wei=composeWeiFormation(native),competition=composeWeiCompetition(native,{saju}),pattern=composeWeiPattern(native);
 const ids=native.competition.candidates.map(c=>c.id),alloc=reviewPairAllocation(positions.map(p=>saju.pillars[p]?.stem??null));
 const [om,wm,cm,pm]=[old,wei,competition,pattern].map(owner=>{
  if(owner.status!==native.status||owner.completeHour!==native.completeHour||owner.decisionAuthority!==false||owner.actualTransformation!==null)throw Error('owner scope');
  const m=index(owner.reviews,'candidateId');if(!same([...m.keys()],ids))throw Error('owner coverage');return m;
 });
 if(alloc.completeHour!==native.completeHour||!same(alloc.competition.candidates.map(c=>c.id),ids))throw Error('allocation binding');
 const rows=native.competition.candidates.map(c=>{
  const p=om.get(c.id),w=wm.get(c.id),v=cm.get(c.id),q=pm.get(c.id);
  if([p,w,v,q].some(x=>x.target!==c.target||x.actualTransformation!==null||x.decisionAuthority!==false))throw Error('candidate binding');
  const claims=[...p.claims];
  for(const a of w.readings)claims.push({id:'wei-formation:'+a.id,sourceId:wei.sourceId,sourceUrl:wei.sourceUrl,axis:'formation',value:a.matched?a.axis:null,scope:'categorical',kind:a.kind,refs:a.conditions});
  for(const a of v.readings)claims.push({id:'wei-competition:'+a.ruleId,sourceId:a.sourceId,sourceUrl:a.sourceUrl,axis:'formation',value:a.matched?a.formation:null,scope:'categorical',kind:a.kind,refs:a.conditions});
  const resolved=reconcileIntegratedPredictions(claims,{completeHour:native.completeHour});
  const competing=native.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,claims,resolution:resolved,
   prediction:{formation:resolved.formation,quality:competing?null:resolved.quality},
   previousPrediction:p.prediction,weiPrediction:v.prediction,qualityAllocationBlocked:competing,
   patternReview:q,actualTransformation:null,actualQuality:null,actualPattern:null,decisionAuthority:false};
 });
 const groups=alloc.groups.map(g=>{
  const w=competition.groups.find(x=>same(x.candidateIds,g.candidateIds));
  if(g.candidateIds.length>1&&(!w||w.target!==g.target))throw Error('Wei group binding');
  const claims=(w?.readings??[]).map(a=>({id:'wei-group:'+a.ruleId,sourceId:a.sourceId,sourceUrl:a.sourceUrl,scope:'pair-group-existential',candidateIds:[...g.candidateIds],value:a.matched?a.formation:null,kind:a.kind,refs:a.conditions}));
  return reconcileV4Group(g,rows.filter(x=>g.candidateIds.includes(x.candidateId)),claims,{completeHour:native.completeHour});
 });
 const m=index(groups.flatMap(g=>g.candidates),'candidateId');
 return {...base,issues:[],reviews:ids.map(id=>m.get(id)),candidateGroups:groups.filter(g=>g.candidateIds.length>1).map(({candidates,...g})=>({...g,candidatePredictions:candidates.map(c=>({candidateId:c.candidateId,...c.prediction}))})),
  crossPairRelations:competition.crossPairRelations,
  limitations:['source-claims-not-actual-efficacy','wei-development-proxies-exposed','no-source-priority','group-claim-not-candidate-label','exclusive-allocation-hypothesis','pattern-review-not-pattern-verdict','no-independent-v4-validation','no-production-authority']};
}
