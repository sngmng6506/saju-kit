import {predictOperationalTransformationV2} from './operational-policy-v2.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeCompetitionResolution} from './competition-resolution.mjs';
import {composeQualityComparison} from './quality-comparison.mjs';
import {reviewPairAllocation,projectExistentialGroup} from './pair-allocation.mjs';

export const POLICY_VERSION_V3='operational-transformation-v3';
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const valid=x=>typeof x==='string'&&x.length>0;
const values=(xs)=>[...new Set(xs)];
const form=['transformed','not-transformed',null],qual=['genuine','jiahua',null];
const index=(rows,k)=>{if(!Array.isArray(rows)||rows.some(r=>!r||!valid(r[k])))throw TypeError('inventory');const m=new Map(rows.map(r=>[r[k],r]));if(m.size!==rows.length)throw TypeError('duplicate inventory');return m;};

// Readings are predictions of textual judgments, not actual effects.
// Preserve all source claims and keep conditional motifs out of the vote.
// An absent or failed sufficient motif is not opposition.
export function reconcileIntegratedPredictions(claims,{completeHour}={}){
 if(typeof completeHour!=='boolean'||!Array.isArray(claims))throw TypeError('scope');
 const seen=new Set();
 for(const c of claims){
  if(!c||!valid(c.id)||seen.has(c.id)||!valid(c.sourceId)||!['formation','quality'].includes(c.axis)||!(c.axis==='formation'?form:qual).includes(c.value)||!['categorical','conditional'].includes(c.scope))throw TypeError('claim');
  seen.add(c.id);
 }
 const active=axis=>claims.filter(c=>c.axis===axis&&c.scope==='categorical'&&c.value!==null);
 const f=values(active('formation').map(c=>c.value)),q=values(active('quality').map(c=>c.value));
 const formationConflict=f.length>1,qualityConflict=q.length>1;
 const formation=completeHour&&f.length===1?f[0]:null;
 const rawQuality=completeHour&&q.length===1?q[0]:null;
 // Genuine requires a compatible positive formation prediction at the
 // integrated output. Jiahua is a separate textual axis and can coexist
 // with unresolved formation; do not manufacture a formation claim.
 const crossAxisTension=rawQuality==='genuine'&&formation!=='transformed';
 const quality=crossAxisTension?null:rawQuality;
 return {formation,quality,formationConflict,qualityConflict,crossAxisTension,rawQuality,
  conditionalQualityTension:values([...q,...claims.filter(c=>c.axis==='quality'&&c.scope==='conditional'&&c.value!==null).map(c=>c.value)]).length>1,
  activeFormationClaimIds:active('formation').map(c=>c.id),activeQualityClaimIds:active('quality').map(c=>c.id),
  actualTransformation:null,actualQuality:null,decisionAuthority:false};
}

// Contradictory simultaneous positives that share a stem cannot both
// survive the explicit exclusivity hypothesis. Preserve their claims,
// abstain for the affected candidates only; do not invent negatives.
export function reconcileIntegratedGroup(group,rows,{completeHour}={}){
 if(typeof completeHour!=='boolean'||!Array.isArray(group?.candidateIds)||!group.candidateIds.length||!Array.isArray(group.contests)||!Array.isArray(group.allocations))throw TypeError('group scope');
 const m=index(rows,'candidateId');
 if(!same([...m.keys()],group.candidateIds)||rows.some(r=>!r.prediction||!form.includes(r.prediction.formation)||!qual.includes(r.prediction.quality)))throw TypeError('group binding');
 const contestedIds=new Set(group.contests.filter(c=>c.candidateIds.every(id=>m.get(id)?.prediction.formation==='transformed')).flatMap(c=>c.candidateIds));
 const candidates=group.candidateIds.map(id=>{
  const r=m.get(id);
  if(!completeHour)return {...r,prediction:{formation:null,quality:null},allocationConflict:false};
  if(!contestedIds.has(id))return {...r,allocationConflict:false};
  return {...r,prediction:{formation:null,quality:r.prediction.quality==='genuine'?null:r.prediction.quality},allocationConflict:true};
 });
 const projected=projectExistentialGroup(group,candidates.map(c=>({candidateId:c.candidateId,formation:c.prediction.formation,scope:'unconditional-candidate-prediction'})),{completeHour});
 const required=projected.positiveCandidateIds,forbidden=projected.negativeCandidateIds;
 const feasibleAllocations=completeHour?group.allocations.filter(a=>required.every(id=>a.includes(id))&&forbidden.every(id=>!a.includes(id))):[];
 if(completeHour&&!feasibleAllocations.length)throw Error('inconsistent allocation inventory');
 // No selected pairing, even if exactly one feasible world remains.
 return {candidateIds:[...group.candidateIds],target:group.target,candidates,formation:projected.formation,quality:null,
  allocationConflict:contestedIds.size>0,conflictedCandidateIds:[...contestedIds].sort(),feasibleAllocations,selectedCandidateId:null,selectedAllocation:null,
  scope:'exists-transformed-pair-under-v3-hypothesis',actualTransformation:null,decisionAuthority:false};
}

export function predictOperationalTransformationV3({saju}={}){
 const native=reviewIntegratedTransformation({saju});
 const base={version:POLICY_VERSION_V3,status:native.status,completeHour:native.completeHour,coverageComplete:false,actualTransformation:null,actualQuality:null,decisionAuthority:false};
 if(!['diagnostic','partial'].includes(native.status))return {...base,issues:native.issues,reviews:[],candidateGroups:[]};
 const previous=predictOperationalTransformationV2({saju}),structural=composeCompetitionResolution(native,{saju}),quality=composeQualityComparison(native);
 const alloc=reviewPairAllocation(['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null));
 const ids=native.competition.candidates.map(c=>c.id);
 const [pm,sm,qm]=[previous,structural,quality].map(x=>{
  if(x.status!==native.status||x.completeHour!==native.completeHour||x.decisionAuthority!==false||x.actualTransformation!==null)throw Error('owner scope');
  const m=index(x.reviews,'candidateId');if(!same([...m.keys()],ids))throw Error('owner coverage');return m;
 });
 if(!same(alloc.competition.candidates.map(c=>c.id),ids)||alloc.completeHour!==native.completeHour)throw Error('allocation scope');
 const rows=native.competition.candidates.map(c=>{
  const p=pm.get(c.id),s=sm.get(c.id),q=qm.get(c.id);
  if([p,s,q].some(x=>x.target!==c.target||x.actualTransformation!==null||x.decisionAuthority!==false))throw Error('candidate binding');
  const claims=[];
  const add=(id,sourceId,axis,value,scope,kind,refs=[])=>claims.push({id,sourceId,axis,value,scope,kind,refs});
  for(const a of p.readings){
   add('v2:'+a.sourceId+':formation',a.sourceId,'formation',a.formation,'categorical',a.kind,a.refs);
   // Quality source is also represented in the independent layer; retain
   // both owners' evidence but reconcile unique values, never vote counts.
   if(a.quality!==null)add('v2:'+a.sourceId+':quality',a.sourceId,'quality',a.quality,'categorical',a.kind,a.refs);
  }
  add('structural:formation','competition-resolution-hypothesis-v1','formation',s.prediction.formation,'categorical','adopted-unvalidated-structural-hypothesis',[{candidateId:c.id,reason:s.reason,pressureRouteState:s.pressureRouteState}]);
  for(const a of q.readings){
   if(a.scope==='out-of-scope')continue;
   add('quality:'+a.sourceId,a.sourceId,'quality',a.condition===true?a.axis:null,a.scope,a.kind,a.conditions);
  }
  // Preserve the independent quality owner's unresolved competition gate.
  const competing=native.competition.conflicts.some(x=>x.candidateIds.includes(c.id));
  const resolved=reconcileIntegratedPredictions(claims,{completeHour:native.completeHour});
  const prediction={formation:resolved.formation,quality:competing?null:resolved.quality};
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,prediction,claims,resolution:resolved,qualityAllocationBlocked:competing,
   previousPrediction:p.prediction,structuralPrediction:s.prediction,qualityComparison:q.prediction,actualTransformation:null,actualQuality:null,decisionAuthority:false};
 });
 const groups=alloc.groups.map(g=>reconcileIntegratedGroup(g,rows.filter(r=>g.candidateIds.includes(r.candidateId)),{completeHour:native.completeHour}));
 const byId=index(groups.flatMap(g=>g.candidates),'candidateId');
 return {...base,issues:[],reviews:ids.map(id=>byId.get(id)),candidateGroups:groups.filter(g=>g.candidateIds.length>1).map(({candidates,...g})=>({...g,candidatePredictions:candidates.map(c=>({candidateId:c.candidateId,...c.prediction}))})),
  limitations:['textual-predictions-not-actual-effects','v2-source-readings-retained','unvalidated-structural-hypothesis','conditional-quality-not-promoted','exclusive-pairing-hypothesis','no-source-priority','no-production-authority','no-independent-performance-established']};
}
