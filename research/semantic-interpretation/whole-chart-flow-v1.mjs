import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {elementRelation} from '../../src/core/elements.js';
// Whole-chart structural inventory, not effective qi propagation.
// Keep physical slots distinct; enumerate actual edges, not element counts.
export function observeWholeChartFlow({saju,birthBasis}){
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw TypeError('birth basis required');
 const base={version:'whole-chart-flow-v1-research',selectionAuthority:false,effectiveFlow:null,limitations:['structural-path-not-effective-flow','no-additive-force','same-slot-not-independent','control-contact-not-proven-blockage','partial-absence-not-negative-evidence']};
 if(birthBasis==='provisional-chart')return {...base,status:'restricted',nodes:[],edges:[],chains:[],palaces:[]};
 const g=analyzeRootDynamics({saju}),nodes=g.nodes.map(n=>({...n,slot:n.position+':'+n.layer}));
 const byId=new Map(nodes.map(n=>[n.id,n]));
 const edges=g.edges.map(e=>({...e,id:JSON.stringify([e.from,e.to,e.type])}));
 const gen=edges.filter(e=>e.type==='generate'),control=edges.filter(e=>e.type==='control');
 const outgoing=new Map(nodes.map(n=>[n.id,gen.filter(e=>e.from===n.id)]));
 const chains=[];
 for(const a of nodes){
  function extend(ids,links,slots){
   if(links.length>=2){
    const pressures=control.filter(e=>ids.includes(e.to));
    chains.push({id:JSON.stringify(ids),nodeIds:ids,edgeIds:links.map(e=>e.id),local:links.every(e=>e.local),pressureEdgeIds:pressures.map(e=>e.id),includesDay:ids.includes('day:stem'),effective:null});
   }
   if(links.length===4)return;
   for(const e of outgoing.get(ids.at(-1))){
    const n=byId.get(e.to);
    if(slots.has(n.slot))continue;
    extend([...ids,n.id],[...links,e],new Set([...slots,n.slot]));
   }
  }
  extend([a.id],[],new Set([a.slot]));
 }
 const palaces=['year','month','day','hour'].map(position=>{
  const ids=new Set(nodes.filter(n=>n.position===position).map(n=>n.id));
  const incoming=edges.filter(e=>ids.has(e.to)&&!ids.has(e.from)),outgoing=edges.filter(e=>ids.has(e.from)&&!ids.has(e.to));
  return {position,available:ids.size>0,nodeIds:[...ids],incomingEdgeIds:incoming.map(e=>e.id),outgoingEdgeIds:outgoing.map(e=>e.id),internalEdgeIds:edges.filter(e=>ids.has(e.from)&&ids.has(e.to)).map(e=>e.id),chainIds:chains.filter(c=>c.nodeIds.some(id=>ids.has(id))).map(c=>c.id),effective:null};
 });
 return {...base,status:g.completeHour?'diagnostic':'partial',nodes,edges,chains,palaces};
}
