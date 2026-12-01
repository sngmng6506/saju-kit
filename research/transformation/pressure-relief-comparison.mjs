import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeFormationComparison,compareFormationHypotheses} from './formation-comparison.mjs';
const unique=xs=>[...new Set(xs)].sort();
const clean=s=>s.state==='uncontested-substantial-observation';
const valid=x=>typeof x==='string'&&x.length>0;
const index=(xs,k)=>{if(!Array.isArray(xs)||xs.some(x=>!x||!valid(x[k])))throw TypeError('inventory');const m=new Map(xs.map(x=>[x[k],x]));if(m.size!==xs.length)throw TypeError('duplicate inventory');return m;};

// Restricted structural pressure screen: an available route is not
// successful relief. An absent route is not proof of actual injury.
// One resource per route is an explicit exclusivity hypothesis.
export function assessPressureRoutes(pressures,{completeHour}={}){
 if(typeof completeHour!=='boolean')throw TypeError('scope');
 const ps=index(pressures,'id');
 const allRoutes=new Set(),resourceUsers=new Map();
 for(const p of ps.values()){
  if(!['direct-control','clash-exposed-root'].includes(p.kind)||!Array.isArray(p.alternatives))throw TypeError('pressure kind');
  for(const a of p.alternatives){
   if(!valid(a.id)||allRoutes.has(a.id)||!Array.isArray(a.resources)||!a.resources.length||a.resources.some(x=>!valid(x))||new Set(a.resources).size!==a.resources.length||a.actualRelief!==null)throw TypeError('route scope');
   allRoutes.add(a.id);
   for(const r of a.resources){if(!resourceUsers.has(r))resourceUsers.set(r,new Set());resourceUsers.get(r).add(p.id);}
  }
 }
 const rows=[...ps.values()],withoutRoute=rows.filter(p=>!p.alternatives.length).map(p=>p.id);
 // Existential disjoint assignment, not actual capacity or a selected route.
 function feasible(i,used){
  if(i===rows.length)return true;
  return rows[i].alternatives.some(a=>a.resources.every(r=>!used.has(r))&&feasible(i+1,new Set([...used,...a.resources])));
 }
 const jointPossible=completeHour&&rows.length?feasible(0,new Set()):null;
 const routeState=!completeHour?'incomplete':!rows.length?'no-observed-pressure':withoutRoute.length?'some-pressure-without-modeled-route':!jointPossible?'exclusive-resource-conflict':'joint-route-possibility';
 // Only absence of the original restricted pressure observation is false.
 // Route possibility (or exclusive-resource conflict) does not negate it.
 const comparisonPressure=!completeHour?null:!rows.length?false:withoutRoute.length?true:null;
 return {routeState,comparisonPressure,jointPossible,withoutRoute,
  sharedResources:[...resourceUsers].filter(([,ids])=>ids.size>1).map(([resource,ids])=>({resource,pressureIds:unique([...ids])})),
  selectedRoutes:null,actualInjury:null,actualRelief:null,decisionAuthority:false};
}

export function reviewPressureReliefComparison({saju}={}){
 return composePressureReliefComparison(reviewIntegratedTransformation({saju}));
}

export function composePressureReliefComparison(r){
 const base={version:'pressure-relief-comparison-v1',status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[]};
 const prior=composeFormationComparison(r),complete=r.completeHour;
 const ctx=r.stages.hypotheticalResiduals.context;
 const actors=index(r.stages.natalActions.context.shared.occurrences,'occurrenceId');
 const slots=index(r.stages.branchEnvironment.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position}))),'id');
 const rows=prior.reviews.map(p=>{
  const c=r.competition.candidates.find(x=>x.id===p.candidateId);
  const rescue=ctx.reviews.find(x=>x.candidateId===c.id),threat=ctx.base.reviews.find(x=>x.candidateId===c.id);
  if(!rescue||!threat||rescue.assumptionId!==threat.assumptionId)throw Error('candidate binding');
  const external=id=>!c.participants.some(x=>'visible:'+x===id);
  const grounded=id=>{const a=actors.get(id);return a?.layer==='visible'&&external(id)&&a.uncontestedRootIds.length>0;};
  const pressures=[];
  for(const id of p.targetEnvironment.independentGroundedControllerRefs.filter(x=>actors.get(x)?.layer==='visible')){
   if(!grounded(id))throw Error('controller binding');
   const t=threat.threats.find(x=>x.kind==='direct-control'&&x.facts.controllerId===id);
   if(!t)throw Error('direct threat binding');
   const alternatives=rescue.rescues.filter(x=>x.threatId===t.id&&['protection','mediation'].includes(x.kind)).flatMap(x=>{
    const helper=x.facts.helperId??x.facts.intermediaryId;
    if(!grounded(helper))return [];
    const a=actors.get(helper);
    // Root alternatives are enumerated, not all consumed simultaneously.
    return a.uncontestedRootIds.map(root=>{const s=slots.get(root);if(!s||!clean(s))throw Error('helper root binding');
     return {id:JSON.stringify([x.id,root]),kind:x.kind,nativeRouteRef:x.id,helperId:helper,rootId:root,resources:unique(['actor:'+helper,'branch:'+s.position]),actualRelief:null};});
   });
   pressures.push({id:t.id,kind:'direct-control',controllerId:id,alternatives,actualInjury:null});
  }
  for(const id of p.targetEnvironment.clashExposedSubstantialSlotRefs){
   const original=slots.get(id);
   if(!original||original.element!==p.target||original.state!=='clash-exposed'||original.role==='residual')throw Error('root pressure binding');
   // Alternative root means support redundancy, not repair of the clashed root.
   const alternatives=[...slots.values()].filter(s=>s.element===p.target&&s.position!==original.position&&clean(s)&&s.role!=='residual').map(s=>({id:JSON.stringify([id,'alternative-root',s.id]),kind:'alternative-root',rootId:s.id,resources:['branch:'+s.position],actualRelief:null}));
   pressures.push({id:JSON.stringify([c.id,'clash-exposed-root',id]),kind:'clash-exposed-root',rootId:id,alternatives,actualInjury:null});
  }
  const assessment=assessPressureRoutes(pressures,{completeHour:complete});
  const states=Object.fromEntries(Object.entries(p.observations).map(([k,v])=>[k,v.state]));
  if(complete&&(states.targetPressure!==Boolean(pressures.length)))throw Error('pressure parity');
  const comparison=compareFormationHypotheses({...states,targetPressure:assessment.comparisonPressure},{completeHour:complete,competing:r.competition.conflicts.some(x=>x.candidateIds.includes(c.id))});
  return {candidateId:c.id,target:c.target,originalPressure:p.observations.targetPressure,pressures,assessment,baseline:p.comparison,comparison,
   actualTransformation:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews:rows,limitations:['restricted-structural-screen-not-actual-injury','counterfactual-route-topology-only-no-formation-evidence','route-possibility-not-relief','alternative-root-not-repaired-root','exclusive-resources-not-established-capacity','unmodeled-threats-not-cleared','no-quality-promotion']};
}
