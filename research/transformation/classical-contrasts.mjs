import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {loadClassicalDevelopment,validateClassicalDevelopment} from './classical-development-replay.mjs';

const slots=['year','month','day','hour'];
const order=(a,b)=>a<b?-1:a>b?1:0;
const sort=xs=>[...xs].sort(order);
const key=(...xs)=>JSON.stringify(xs);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const by=(xs,k,id)=>{const found=xs.filter(x=>x[k]===id);if(found.length!==1)throw Error('non-unique reference: '+id);return found[0];};
const projectRoot=r=>({id:r.id,position:r.position,element:r.element,role:r.role,state:r.state});

// A comparison of observed structures, not a learned or fitted rule.
// Compute the native snapshot before reading a reference label or case ID.
export function observeClassicalStructure(pillars){
 const result=reviewIntegratedTransformation({saju:chartFromReference(pillars)});
 if(result.status!=='diagnostic'||result.issues.length||result.decisionAuthority!==false)throw Error('native review failed');
 const {natalActions:n,rootAccess,formationScenarios,qualityScenarios,maintenanceScenarios}=result.stages;
 const shared=n.context.shared;
 return result.competition.candidates.map(c=>{
  const id=c.id,ret=by(n.context.retention.reviews,'candidateId',id),target=by(n.context.target.reviews,'candidateId',id),access=by(rootAccess.reviews,'candidateId',id),formation=by(formationScenarios.reviews,'candidateId',id),quality=by(qualityScenarios.reviews,'candidateId',id),maintenance=by(maintenanceScenarios.reviews,'candidateId',id),verdict=by(result.reviews,'candidateId',id);
  if(verdict.actualTransformation!==null||verdict.formationStatus!=='unresolved'||verdict.quality.classification!==null||ret.retentionStatus!=='unresolved'||target.establishmentStatus!=='unresolved'||access.allocation!==null||quality.supportedAxes.length||maintenance.actualMaintenance!==null)throw Error('authority boundary');
  const participants=ret.participants.map(p=>{
   const r=p.root,a=by(access.participants,'occurrenceId',p.occurrenceId);
   if(r.rootEffect!==null||p.effectiveRetention!==null||a.effectiveRootAccess!==null||a.effectiveRetention!==null)throw Error('retention promoted');
   return {occurrenceId:p.occurrenceId,element:r.element,rootAxes:{...r.rootAxes},rootBasis:p.rootBasis,seasonal:{...r.seasonal},uncontestedRootIds:sort(r.uncontestedRootIds),contestedRootIds:sort(r.contestedRootIds),reachableRootIds:sort(a.distinctRootIds),pathStatus:a.pathStatus,structurallyReachable:a.structurallyReachable,pathCount:a.alternatives.length,
    incomingGenerationIds:sort(p.generating.map(e=>e.edgeId)),incomingControlIds:sort(p.controlling.map(e=>e.edgeId)),effectiveRetention:null};
  });
  const ids=new Set(participants.map(p=>p.occurrenceId));
  const edges=shared.actions.filter(e=>ids.has(e.from)||ids.has(e.to)).map(e=>{
   if(e.effective!==null)throw Error('action promoted');
   return {edgeId:e.edgeId,kind:e.kind,from:e.from,to:e.to,sourceBasis:e.sourceBasis,sourceGroundedPathIds:sort(e.sourceGroundedPathIds),sourceScreenedPathIds:sort(e.sourceScreenedPathIds),generationScreen:e.generationScreen,controlComparison:e.controlComparison,contextBlockers:e.contextBlockers,effective:null};
  }).sort((a,b)=>order(a.edgeId,b.edgeId));
  const roots=shared.rootSlots.map(projectRoot).sort((a,b)=>order(a.id,b.id));
  return {candidateId:id,target:c.target,includesDay:c.includesDay,participants,roots,edges,targetRootIds:sort(target.targetRoots.map(r=>r.id)),externalTargetProjection:target.independentVisibleProjectionObserved,competitionIds:sort(result.competition.conflicts.filter(x=>x.candidateIds.includes(id)).flatMap(x=>x.candidateIds.filter(x=>x!==id))),literalReading:formation.reading?.conjunction??'out-of-scope',literalPredicates:formation.reading?.predicates.map(p=>({predicate:p.predicate,state:p.state}))??[],exceptionMotifs:formation.exceptions.map(e=>({sourceId:e.sourceId,motifState:e.motifState})),openPremiseIds:sort([...formation.exceptions.flatMap(e=>e.assumptions.filter(a=>a.state==='unresolved').map(a=>a.id)),...quality.arguments.flatMap(a=>a.assumptions.filter(p=>p.state==='unresolved').map(p=>p.id)),...maintenance.gates.filter(g=>g.premise.state==='unresolved').map(g=>g.premise.id)]),actualTransformation:null,decisionAuthority:false};
 });
}
function delta(left,right,k){
 const a=new Map(left.map(x=>[x[k],x])),b=new Map(right.map(x=>[x[k],x]));
 if(a.size!==left.length||b.size!==right.length)throw Error('duplicate observation identity');
 return {removed:sort([...a.keys()].filter(id=>!b.has(id))).map(id=>a.get(id)),added:sort([...b.keys()].filter(id=>!a.has(id))).map(id=>b.get(id)),changed:sort([...a.keys()].filter(id=>b.has(id)&&!same(a.get(id),b.get(id)))).map(id=>({id,before:a.get(id),after:b.get(id)}))};
}
export function compareClassicalStructures(left,right){
 if(left.candidateId!==right.candidateId||left.target!==right.target||left.includesDay!==right.includesDay||left.decisionAuthority!==false||right.decisionAuthority!==false||left.actualTransformation!==null||right.actualTransformation!==null)throw Error('incompatible comparison');
 const participants=left.participants.map(a=>{
  const b=by(right.participants,'occurrenceId',a.occurrenceId);
  if(a.element!==b.element)throw Error('participant element changed');
  const changedFields=Object.keys(a).filter(k=>!same(a[k],b[k]));
  return {occurrenceId:a.occurrenceId,element:a.element,changedFields,before:a,after:b};
 });
 return {participants,rootDelta:delta(left.roots,right.roots,'id'),edgeDelta:delta(left.edges,right.edges,'edgeId'),targetRootIds:{before:left.targetRootIds,after:right.targetRootIds},literalReading:{before:left.literalReading,after:right.literalReading},literalPredicateDelta:delta(left.literalPredicates,right.literalPredicates,'predicate'),exceptionDelta:delta(left.exceptionMotifs,right.exceptionMotifs,'sourceId'),openPremiseIds:{before:left.openPremiseIds,after:right.openPremiseIds},actualTransformation:null,causalAttribution:null,decisionAuthority:false};
}
export function reviewClassicalContrasts(dataset=loadClassicalDevelopment()){
 validateClassicalDevelopment(dataset);
 const grouped=new Map(),observations=new Map();
 for(const c of dataset.cases){
  observations.set(c.id,observeClassicalStructure(c.pillars));
  if(c.contrastGroup!==null){if(!grouped.has(c.contrastGroup))grouped.set(c.contrastGroup,[]);grouped.get(c.contrastGroup).push(c);}
 }
 const pairs=[],excluded=[];
 for(const [group,cs] of grouped){
  if(cs.length!==2||cs.some(c=>c.sourceReading.scope!=='candidate')||cs[0].candidateIds[0]!==cs[1].candidateIds[0]||cs[0].target!==cs[1].target){excluded.push({group,caseIds:cs.map(c=>c.id),reason:'not-aligned-single-candidate-pair'});continue;}
  const [a,b]=cs,id=a.candidateIds[0];
  const left=by(observations.get(a.id),'candidateId',id),right=by(observations.get(b.id),'candidateId',id);
  pairs.push({group,caseIds:[a.id,b.id],candidateId:id,target:a.target,changedPillars:slots.flatMap((position,i)=>a.pillars[i]===b.pillars[i]?[]:[{position,before:a.pillars[i],after:b.pillars[i],stemChanged:a.pillars[i][0]!==b.pillars[i][0],branchChanged:a.pillars[i][1]!==b.pillars[i][1]}]),sourceReadings:[a.sourceReading,b.sourceReading],difference:compareClassicalStructures(left,right)});
 }
 return {version:'classical-contrasts-v1',totalCharts:observations.size,pairs,excluded,accuracy:null,decisionAuthority:false};
}
