// Shared-helper context only. Literal supply/drain/pressure is not a force balance.
import {projectJointInterventions} from './joint-intervention-v1.mjs';
const fail=()=>{throw new Error('Invalid helper evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
const ref=r=>JSON.stringify([r.ruleId,r.witnessId]);
export function projectJointHelperEvidence(review,sample,capacity,supply,demand){
 const p=projectJointInterventions(review,sample);
 if(!['diagnostic','partial'].includes(capacity.status)||supply.status!==capacity.status||capacity.selectionAuthority!==false||supply.selectionAuthority!==false||supply.effectiveSupply!==null||demand.candidateId!==review.candidateId||demand.selectionAuthority!==false||demand.actualDemand!==null||demand.effectConfirmed!==null||!['diagnostic','partial','out-of-scope'].includes(demand.status))fail();
 const actors=index(capacity.occurrences,a=>a.id),sources=index(supply.occurrences,a=>a.id),actions=index(supply.actions,a=>JSON.stringify([a.kind,a.from,a.to]));
 if(actors.size!==sources.size||[...actors.keys()].some(k=>!sources.has(k)))fail();
 const selected=new Map(p.interventions.map(a=>[JSON.stringify(a.edge),a.routeIds]));
 const chosen=new Set([sample.support,...sample.rescues].map(ref));
 const helpers=p.groups.map(g=>{
  const id=g.helperId,a=actors.get(id),s=sources.get(id);
  if(!a||!s)return {helperId:id,status:'unmapped-helper',capacityConfirmed:null};
  if(a.layer!==s.layer||a.effectiveForce!==null||s.effectiveSupply!==null||s.directRoot.preservationConfirmed!==null)fail();
  const literal={incomingGeneration:[],outgoingGeneration:[],incomingControl:[],outgoingControl:[]};
  for(const [k,e] of actions){
   if(e.from!==id&&e.to!==id)continue;
   if(!actors.has(e.from)||!actors.has(e.to)||e.effective!==null||e.selectionAuthority!==false||!['generate','control'].includes(e.kind))fail();
   const field=(e.to===id?'incoming':'outgoing')+(e.kind==='generate'?'Generation':'Control');
   literal[field].push({edgeId:e.edgeId,from:e.from,to:e.to,selectedRouteIds:[...(selected.get(k)??[])],sourceBasis:e.sourceBasis,targetAccess:e.targetAccess,contextBlockers:[...e.contextBlockers],generationScreen:e.generationScreen,controlComparison:e.controlComparison,effective:null});
  }
  const unmappedInterventions=p.interventions.filter(x=>x.edge.slice(1).includes(id)&&!actions.has(JSON.stringify(x.edge))).map(x=>structuredClone(x));
  const obligations=[];
  for(const o of demand.objectives){
   if(o.actualDemand!==null||o.effectConfirmed!==null||o.selected!==false)fail();
   const refs=o.routeRefs.map(ref),related=refs.filter(k=>chosen.has(k));
   for(const q of o.obligations.filter(q=>q.actorId===id)){
    if(q.actualDemand!==null||q.preservationConfirmed!==null||q.excessConfirmed!==null||q.deficiencyConfirmed!==null)fail();
    obligations.push({objectiveId:o.id,obligation:structuredClone(q),selectedRouteIds:related,scope:!refs.length?'unbound-route-context':related.length===refs.length?'all-references-selected':related.length?'some-references-selected':'other-route-context'});
   }
  }
  return {helperId:id,status:capacity.status,tenGod:a.tenGod,layer:a.layer,directRoot:structuredClone(s.directRoot),localSupplyPaths:structuredClone(s.paths),groundedPathIds:[...s.groundedPathIds],screenedPathIds:[...s.screenedPathIds],literal,unmappedInterventions,demandStatus:demand.status,obligations,capacityConfirmed:null,preservationConfirmed:null,netEffectConfirmed:null};
 });
 return {version:'joint-helper-evidence-research-v1',helpers,selectionAuthority:false,competitionConfirmed:null,netEffectConfirmed:null};
}
