import {observeWholeChartFlowRemedies} from './whole-chart-flow-remedies-v1.mjs';
// An endpoint group is a structural question, not a ranking of auspiciousness.
// Keep one representative per distinct blocker set on the Pareto frontier,
// retaining the number of represented paths and explicitly omitted paths.
export function summarizeWholeChartFlow(input){
 const r=observeWholeChartFlowRemedies(input);
 const base={version:'whole-chart-flow-summary-v1-research',status:r.status,selectionAuthority:false,effectiveFlow:null,limitations:['day-endpoint-and-day-throughput-focus','blocker-set-inclusion-not-force-ranking','representative-not-all-witnesses','pressure-not-cancelled','omitted-paths-not-absent','partial-absence-not-negative-evidence']};
 if(r.status==='restricted')return {...base,nodes:[],occurrences:[],edges:[],groups:[],pressureReviews:[],coverage:{totalChains:0,focusedChains:0,representatives:0}};
 const {flow}=r.evidence;
 const paths=new Map(flow.chains.map(c=>[c.id,c]));
 const native=new Map(r.evidence.edgeEvidence.map(e=>[e.edgeId,e.alternatives]));
 const chosen=new Set(),pressureIds=new Set(),edgeIds=new Set(),groups=[];
 for(const g of r.endpointGroups){
  const candidates=g.chainIds.map(id=>paths.get(id)).filter(c=>c.includesDay);
  if(!candidates.length)continue;
  const alternatives=new Map();
  for(const c of candidates){
   // Exact occurrence paths, without splicing incompatible intermediate IDs.
   function walk(i,last,ids,blockers){
    if(i===c.edgeIds.length){
     const b=[...new Set(blockers)].sort(),k=JSON.stringify(b);
     const prior=alternatives.get(k);
     if(prior){prior.witnessCount++;prior.chainIds.add(c.id);}
     else alternatives.set(k,{blockers:b,chainId:c.id,occurrenceEdgeIds:ids,witnessCount:1,chainIds:new Set([c.id])});
     return;
    }
    for(const e of native.get(c.edgeIds[i]))if(last===null||last===e.from)walk(i+1,e.to,[...ids,e.id],[...blockers,...e.blockers]);
   }
   walk(0,null,[],[]);
  }
  const all=[...alternatives.values()];
  const frontier=all.filter(a=>!all.some(b=>b.blockers.length<a.blockers.length&&b.blockers.every(x=>a.blockers.includes(x))));
  const reps=frontier.map(({chainIds,...a})=>({...a,representedChainCount:chainIds.size}));
  const focusedIds=new Set(candidates.map(c=>c.id));
  for(const c of candidates)for(const id of c.pressureEdgeIds)pressureIds.add(id);
  for(const a of reps){chosen.add(a.chainId);for(const id of paths.get(a.chainId).edgeIds)edgeIds.add(id);}
  groups.push({endpointId:g.id,observedChainCount:g.chainIds.length,focusedChainCount:candidates.length,blockerSetCount:all.length,omittedBlockerSetCount:all.length-reps.length,representatives:reps,mandatoryInteriorSlots:g.masks.filter(m=>m.lostChainIds.filter(id=>focusedIds.has(id)).length===candidates.length).map(m=>m.slot),effective:null});
 }
 // Retain all adverse contacts of the focused population and their remedies,
 // even where a representative omits the affected path.
 const pressureReviews=r.pressureReviews.filter(p=>pressureIds.has(p.pressureEdgeId));
 for(const p of pressureReviews){edgeIds.add(p.pressureEdgeId);for(const a of p.alternatives)for(const id of a.graphEdgeIds)edgeIds.add(id);}
 const edges=flow.edges.filter(e=>edgeIds.has(e.id)).map(e=>({...e,alternatives:native.get(e.id)}));
 const nodeIds=new Set(edges.flatMap(e=>[e.from,e.to]));
 return {...base,nodes:flow.nodes.filter(n=>nodeIds.has(n.id)),occurrences:r.evidence.occurrences.filter(o=>nodeIds.has(o.nodeId)),edges,groups,pressureReviews,coverage:{totalChains:flow.chains.length,focusedChains:groups.reduce((n,g)=>n+g.focusedChainCount,0),representatives:groups.reduce((n,g)=>n+g.representatives.length,0),uniqueRepresentativeChains:chosen.size}};
}
