import {signedAll,signedStates} from './signed-logic.mjs';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const unique=xs=>[...new Set(xs)].sort();
const intersect=(a,b)=>a.filter(x=>b.includes(x));
const common=xs=>xs.length?xs.slice(1).reduce(intersect,xs[0]):[];
const key=(...xs)=>JSON.stringify(xs);

// Structural dependency inventory, not a flow or joint sufficiency solver.
// The resource frontier is the already validated native enumeration.
export function reviewInterventionDependencies({generation,controls,bridge,sourceId,completeHour}={}){
 const base={version:'intervention-dependencies-v1',decisionAuthority:false,actualRelief:null,allocation:null,jointSufficiencyState:'unresolved',coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,routes:[],pairs:[]});
 const expected=completeHour?'diagnostic':'partial';
 if(typeof completeHour!=='boolean'||!valid(sourceId)||[generation,generation?.resource,controls,controls?.relief,bridge].some(r=>r?.status!==expected||r.completeHour!==completeHour||r.sourceId!==sourceId||r.decisionAuthority!==false)||generation.allocation!==null||generation.resource.allocation!==null||controls.actualRelief!==null||bridge.actualRelief!==null||bridge.coverageComplete!==false||controls.relief.coverageComplete!==false)return bad('scope');
 const gs=index(generation.resource.actions,'edgeId'),cs=index(controls.actions,'edgeId'),rs=index(controls.relief.actions,'edgeId'),bs=index(bridge.actions,'edgeId');
 if(!gs||!cs||!rs||!bs||cs.size!==rs.size||cs.size!==bs.size||[...cs.keys()].some(id=>!rs.has(id)||!bs.has(id)))return bad('inventory');
 const routes=[],seen=new Set();
 const frontier=generation.resource.pathCoverageComplete;
 if(typeof frontier!=='boolean'||frontier!==generation.pathCoverageComplete||frontier!== (generation.resource.pathStatus==='diagnostic')||!completeHour&&frontier)return bad('frontier');
 for(const [edgeId,r] of rs){
  const c=cs.get(edgeId),b=bs.get(edgeId);
  if(r.coverageComplete!==false||r.actualRelief!==null||c.actualRelief!==null||b.actualRelief!==null||!Array.isArray(r.alternatives)||!Array.isArray(c.reliefConditionRefs)||Array.from(c.reliefConditionRefs).some(x=>!x||!valid(x.pathId)||!valid(x.legacyId)||!valid(x.canonicalId)||!signedStates.includes(x.state))||!Array.isArray(b.routes))return bad('route-scope');
  const mediation=index(b.routes,'pathId');if(!mediation)return bad('mediation-inventory');
  const used=new Set();
  for(const a of r.alternatives){
   if(!a||!valid(a.pathId)||seen.has(a.pathId)||!['protection','mediation'].includes(a.kind)||!signedStates.includes(a.reliefState)||a.actualRelief!==null||!Array.isArray(a.requiredLegIds)||a.requiredLegIds.length!==(a.kind==='mediation'?2:1)||unique(a.requiredLegIds).length!==a.requiredLegIds.length||Array.from(a.requiredLegIds).some(id=>!valid(id)))return bad('route-binding');
   seen.add(a.pathId);
   const refs=c.reliefConditionRefs.filter(x=>x.pathId===a.pathId);
   const matched=a.status!=='out-of-source-scope';
   if(matched?(a.status!==expected||!Array.isArray(a.operation)||a.operation.length!==a.requiredLegIds.length||refs.length!==a.operation.length):refs.length!==0)return bad('operation-coverage');
   if(matched&&a.operation.some((op,i)=>{const id=a.requiredLegIds[i],legacy=key(id,'leg-operation'),canonical=a.kind==='protection'?key(id,'source-operation'):legacy;return !op||op.id!==legacy||op.sourceId!==sourceId||op.verified!==false||!signedStates.includes(op.state)||refs.filter(x=>x.legacyId===legacy&&x.canonicalId===canonical&&x.state===op.state).length!==1;}))return bad('operation-binding');
   const model=a.kind==='mediation'?mediation.get(a.pathId):null;
   if(a.kind==='mediation'){
    if(!model||model.textualReliefState!==a.reliefState||model.actualRelief!==null||!['supported','unresolved'].includes(model.modelBackedConditionalReliefState)||!Array.isArray(model.legs)||Array.from(model.legs).some(l=>!l||!valid(l.edgeId))||key(model.legs.map(l=>l.edgeId))!==key(a.requiredLegIds))return bad('mediation-binding');
    used.add(a.pathId);
   }
   const resourceLegs=[];
   if(model)for(const id of a.requiredLegIds){
    const g=gs.get(id),p=g?.throughEdgeAccess;
    if(!g||g.actualSupply!==null||g.allocation!==null||!Array.isArray(p?.alternatives)||g.pathStatus!==generation.resource.pathStatus||!signedStates.includes(p.state))return bad('resource-binding');
    const ids=new Set(),paths=[];
    for(const x of p.alternatives){
     if(!x||!valid(x.pathId)||ids.has(x.pathId)||!valid(x.rootId)||!Array.isArray(x.conditions)||!x.conditions.length||!signedStates.includes(x.state))return bad('resource-path');
     ids.add(x.pathId);
     const refs=x.conditions.map(z=>z?.id);
     if(refs.some(id=>!valid(id))||unique(refs).length!==refs.length||!refs.includes(key('slot-retained',x.rootId))||x.conditions.some(z=>z.sourceId!==sourceId||z.verified!==false||!signedStates.includes(z.state))||signedAll(x.conditions.map(z=>z.state))!==x.state)return bad('resource-premise');
     paths.push({pathId:x.pathId,rootId:x.rootId,premiseIds:refs,state:x.state});
    }
    if(!frontier&&paths.length)return bad('partial-path');
    resourceLegs.push({edgeId:id,paths});
   }
   const possibleRootIds=unique(resourceLegs.flatMap(l=>l.paths.map(p=>p.rootId)));
   const possibleResourcePremiseIds=unique(resourceLegs.flatMap(l=>l.paths.flatMap(p=>p.premiseIds)));
   const modeledResourceCoverage=model?frontier&&resourceLegs.every(l=>l.paths.length>0):false;
   // A route requires all legs, each with alternative resource paths.
   // Union of per-leg intersections is mandatory within that frontier.
   const mandatoryRootIds=modeledResourceCoverage?unique(resourceLegs.flatMap(l=>common(l.paths.map(p=>[p.rootId])))):[];
   const mandatoryResourcePremiseIds=modeledResourceCoverage?unique(resourceLegs.flatMap(l=>common(l.paths.map(p=>p.premiseIds)))):[];
   routes.push({pathId:a.pathId,edgeId,kind:a.kind,operationPremiseIds:unique(refs.map(x=>x.canonicalId)),requiredLegIds:[...a.requiredLegIds],textualReliefState:a.reliefState,modelBackedConditionalReliefState:model?.modelBackedConditionalReliefState??'unresolved',modeledResourceCoverage,possibleRootIds,mandatoryRootIds,possibleResourcePremiseIds,mandatoryResourcePremiseIds,actualRelief:null});
  }
  if(used.size!==mediation.size||c.reliefConditionRefs.some(x=>!r.alternatives.some(a=>a.pathId===x.pathId)))return bad('route-coverage');
 }
 const pairs=[];
 for(let i=0;i<routes.length;i++)for(let j=i+1;j<routes.length;j++){
  const a=routes[i],b=routes[j];
  pairs.push({pathIds:[a.pathId,b.pathId],sameThreat:a.edgeId===b.edgeId,
   sharedLegIds:intersect(a.requiredLegIds,b.requiredLegIds),sharedOperationPremiseIds:intersect(a.operationPremiseIds,b.operationPremiseIds),
   possibleSharedRootIds:intersect(a.possibleRootIds,b.possibleRootIds),mandatorySharedRootIds:intersect(a.mandatoryRootIds,b.mandatoryRootIds),
   possibleSharedResourcePremiseIds:intersect(a.possibleResourcePremiseIds,b.possibleResourcePremiseIds),mandatorySharedResourcePremiseIds:intersect(a.mandatoryResourcePremiseIds,b.mandatoryResourcePremiseIds),
   modeledResourceCoverage:a.modeledResourceCoverage&&b.modeledResourceCoverage,independenceState:'unresolved',contentionState:'unresolved',jointSufficiencyState:'unresolved',allocation:null});
 }
 // Global incidence inventory preserves higher-order sharing; pairwise
 // overlap is never used as a substitute for joint resource feasibility.
 const sharedReferences=[];
 for(const [kind,possible,mandatory] of [['operation','operationPremiseIds','operationPremiseIds'],['root','possibleRootIds','mandatoryRootIds'],['resource-premise','possibleResourcePremiseIds','mandatoryResourcePremiseIds']]){
  const ids=unique(routes.flatMap(r=>r[possible]));
  for(const id of ids){
   const users=routes.filter(r=>r[possible].includes(id));
   if(users.length<2)continue;
   sharedReferences.push({kind,id,pathIds:users.map(r=>r.pathId),mandatoryPathIds:users.filter(r=>r[mandatory].includes(id)).map(r=>r.pathId),threatIds:unique(users.map(r=>r.edgeId)),independenceState:'unresolved',allocation:null});
  }
 }
 return {...base,status:expected,completeHour,sourceId,routes,pairs,sharedReferences,limitations:['native-frontier-only','mandatory-within-enumerated-paths-not-physical-necessity','shared-reference-not-contention','disjoint-references-not-independence','no-additive-or-joint-sufficiency','protection-resource-coverage-open']};
}
