import {observeWholeChartFlowEvidence} from './whole-chart-flow-evidence-v1.js';
const key=(a,b,k)=>JSON.stringify([a,b,k]);
export function observeWholeChartFlowRemedies(input){
 return projectWholeChartFlowRemedies(observeWholeChartFlowEvidence(input));
}
export function projectWholeChartFlowRemedies(evidence){
 const base={version:'whole-chart-flow-remedies-v1-research',status:evidence.status,evidence,selectionAuthority:false,effectiveFlow:null,limitations:['control-contact-not-confirmed-obstruction','remedy-candidate-not-cancellation','same-endpoints-not-functional-equivalence','masked-slot-topology-not-counterfactual-chart','no-joint-remedy-feasibility','partial-absence-not-negative-evidence']};
 if(evidence.status==='restricted')return {...base,pressureReviews:[],endpointGroups:[]};
 const {flow}=evidence;
 const nodes=new Map(flow.nodes.map(n=>[n.id,n]));
 const edges=new Map(flow.edges.map(e=>[e.id,e]));
 const native=new Map(evidence.edgeEvidence.map(e=>[e.edgeId,e.alternatives]));
 const incoming=new Map(flow.nodes.map(n=>[n.id,flow.edges.filter(e=>e.to===n.id)]));
 // A remedy is bound to one exact control edge and occurrence pair.
 // The helper must occupy a third physical slot.
 const pressureReviews=flow.edges.filter(e=>e.type==='control').map(p=>{
  const alternatives=[];
  for(const threat of native.get(p.id)){
   for(const helper of flow.nodes){
    if(new Set([helper.slot,nodes.get(p.from).slot,nodes.get(p.to).slot]).size!==3)continue;
    const protect=key(helper.id,p.from,'control');
    const mediate1=key(p.from,helper.id,'generate'),mediate2=key(helper.id,p.to,'generate');
    for(const e of native.get(protect)??[])if(e.to===threat.from)alternatives.push({kind:'protection',threatId:threat.id,helperId:e.from,edgeIds:[e.id],graphEdgeIds:[protect],screenMet:evidence.status==='partial'?null:e.screen==='root-and-locality-screen-met',effective:null});
    for(const a of native.get(mediate1)??[])for(const b of native.get(mediate2)??[])if(a.from===threat.from&&a.to===b.from&&b.to===threat.to)alternatives.push({kind:'mediation',threatId:threat.id,helperId:a.to,edgeIds:[a.id,b.id],graphEdgeIds:[mediate1,mediate2],screenMet:evidence.status==='partial'?null:[a,b].every(e=>e.screen==='root-and-locality-screen-met'),effective:null});
   }
  }
  return {pressureEdgeId:p.id,threatAlternatives:native.get(p.id).map(e=>e.id),alternatives,remedyObserved:alternatives.length?true:evidence.status==='partial'?null:false,pressureResolved:null};
 });
 // Group by the same actual graph endpoints, not just matching elements.
 // Single-slot masks measure topological redundancy of the observed paths.
 const groups=new Map();
 for(const c of flow.chains){
  const id=JSON.stringify([c.nodeIds[0],c.nodeIds.at(-1)]);
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(c);
 }
 const endpointGroups=[...groups].map(([id,paths])=>{
  const slots=[...new Set(paths.flatMap(c=>c.nodeIds.slice(1,-1).map(n=>nodes.get(n).slot)))];
  const masks=slots.map(slot=>{
   const lost=paths.filter(c=>c.nodeIds.slice(1,-1).some(n=>nodes.get(n).slot===slot));
   const lostIds=new Set(lost.map(c=>c.id));
   return {slot,lostChainIds:[...lostIds],remainingChainIds:paths.filter(c=>!lostIds.has(c.id)).map(c=>c.id),allObservedPathsLost:lost.length===paths.length,necessityConfirmed:null};
  });
  return {id,chainIds:paths.map(c=>c.id),alternativeObserved:paths.length>1,masks,effective:null};
 });
 return {...base,pressureReviews,endpointGroups};
}
