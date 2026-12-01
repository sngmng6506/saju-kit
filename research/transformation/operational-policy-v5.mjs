import {predictOperationalTransformationV4,reconcileV4Group} from './operational-policy-v4.mjs';
import {reconcileIntegratedPredictions} from './operational-policy-v3.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeXuSeasonalQuality} from './xu-seasonal-quality-policy.mjs';
import {composeXuNonDayCompetition} from './xu-nonday-competition-policy.mjs';
import {composeXuSufficiency} from './xu-sufficiency-policy.mjs';
import {reviewPairAllocation} from './pair-allocation.mjs';

export const POLICY_VERSION_V5='operational-transformation-v5';
const positions=['year','month','day','hour'];
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
const index=(xs,k)=>{if(!Array.isArray(xs)||xs.some(x=>!x||typeof x[k]!=='string'||!x[k])||new Set(xs.map(x=>x[k])).size!==xs.length)throw TypeError('inventory');return new Map(xs.map(x=>[x[k],x]));};

// A v5 hypothesis is evaluated from source claims, never a prior final
// prediction, a reference label, or a derived pattern/useful-god verdict.
export function appendXuCandidateClaims(inherited,readings){
 if(!Array.isArray(inherited)||!Array.isArray(readings))throw TypeError('claims');
 const added=readings.map(a=>{
  if(!a||typeof a.id!=='string'||!a.id||typeof a.sourceId!=='string'||!a.sourceId||typeof a.sourceUrl!=='string'||!a.sourceUrl.startsWith('https://')||!['formation','quality'].includes(a.axis)||typeof a.matched!=='boolean'||!Array.isArray(a.conditions)||!['categorical','source-scoped-development-proxy'].includes(a.scope))throw TypeError('Xu reading');
  const allowed=a.axis==='formation'?['transformed','not-transformed']:['genuine','jiahua'];
  if(!allowed.includes(a.value)||a.matched&&!a.conditions.every(f=>f.state===true))throw TypeError('Xu reading evidence');
  return {id:'xu:'+a.id,sourceId:a.sourceId,sourceUrl:a.sourceUrl,axis:a.axis,value:a.matched?a.value:null,scope:'categorical',kind:'source-scoped-development-proxy',refs:a.conditions};
 });
 const claims=[...inherited,...added];index(claims,'id');return claims;
}

export function predictOperationalTransformationV5({saju}={}){
 const native=reviewIntegratedTransformation({saju});
 const base={version:POLICY_VERSION_V5,status:native.status,completeHour:native.completeHour,coverageComplete:false,actualTransformation:null,actualQuality:null,actualPattern:null,decisionAuthority:false};
 if(!['diagnostic','partial'].includes(native.status))return {...base,issues:native.issues,reviews:[],candidateGroups:[],crossPairRelations:[]};
 const old=predictOperationalTransformationV4({saju}),season=composeXuSeasonalQuality(native,{saju}),suff=composeXuSufficiency(native,{saju}),nonDay=composeXuNonDayCompetition(native,{saju});
 const ids=native.competition.candidates.map(c=>c.id);
 const [om,sm,um,nm]=[old,season,suff,nonDay].map(owner=>{
  if(owner.status!==native.status||owner.completeHour!==native.completeHour||owner.decisionAuthority!==false||owner.actualTransformation!==null)throw Error('owner scope');
  const m=index(owner.reviews,'candidateId');if(!same([...m.keys()],ids))throw Error('owner coverage');return m;
 });
 const allocation=reviewPairAllocation(positions.map(p=>saju.pillars[p]?.stem??null));
 if(allocation.completeHour!==native.completeHour||!same(allocation.competition.candidates.map(c=>c.id),ids))throw Error('allocation binding');
 const rows=native.competition.candidates.map(c=>{
  const p=om.get(c.id),a=sm.get(c.id),b=um.get(c.id),n=nm.get(c.id);
  if([p,a,b,n].some(x=>x.target!==c.target||x.actualTransformation!==null||x.decisionAuthority!==false))throw Error('candidate binding');
  if(n.prediction.formation!==null||n.prediction.quality!==null)throw Error('non-day group owner cannot promote candidate');
  const claims=appendXuCandidateClaims(p.claims,[...a.readings,...b.readings]);
  const resolution=reconcileIntegratedPredictions(claims,{completeHour:native.completeHour});
  const competing=native.competition.conflicts.some(e=>e.candidateIds.includes(c.id));
  return {candidateId:c.id,target:c.target,includesDay:c.includesDay,claims,resolution,
   prediction:{formation:resolution.formation,quality:competing?null:resolution.quality},
   previousPrediction:p.prediction,qualityAllocationBlocked:competing,patternReview:p.patternReview,
   xuDiagnostics:{rootDistinction:a.rootDistinction,originalPrincipalRefs:b.originalPrincipalRefs,originalExactRefs:b.originalExactRefs},
   actualTransformation:null,actualQuality:null,actualPattern:null,decisionAuthority:false};
 });
 const groups=allocation.groups.map(g=>{
  const o=old.candidateGroups.find(x=>same(x.candidateIds,g.candidateIds));
  const n=nonDay.groups.find(x=>same(x.candidateIds,g.candidateIds));
  if(g.candidateIds.length>1&&(!o||!n||o.target!==g.target||n.target!==g.target))throw Error('group binding');
  const claims=[...(o?.claims??[]),...(n?.claims??[]).map(a=>({...a,id:'xu-group:'+a.id,refs:a.conditions}))];
  const integrated=reconcileV4Group(g,rows.filter(r=>g.candidateIds.includes(r.candidateId)),claims,{completeHour:native.completeHour});
  // Explicitly name the allocation domain: these are subsets of
  // TRANSFORMED pairs, not possible bindings or mere combinations.
  const {feasibleAllocations,...rest}=integrated;
  return {...rest,scope:'pair-group-existential-under-v5-hypotheses',feasibleTransformedPairSubsets:feasibleAllocations,previousFormation:o?.formation??null,allocationMeaning:'transformed-pair-subsets-not-binding-allocations'};
 });
 const m=index(groups.flatMap(g=>g.candidates),'candidateId');
 if(!same([...m.keys()],ids))throw Error('final coverage');
 return {...base,issues:[],reviews:ids.map(id=>m.get(id)),candidateGroups:groups.filter(g=>g.candidateIds.length>1).map(({candidates,...g})=>({...g,candidatePredictions:candidates.map(c=>({candidateId:c.candidateId,...c.prediction}))})),
  crossPairRelations:old.crossPairRelations,
  limitations:['source-claims-not-actual-efficacy','xu-and-wei-exposed-development-proxies','no-source-priority','genuine-requires-compatible-formation','jiahua-independent-axis','group-claim-not-candidate-label','transformed-pair-subsets-not-binding-allocations','pattern-diagnostics-only','no-independent-v5-validation','no-production-authority']};
}
