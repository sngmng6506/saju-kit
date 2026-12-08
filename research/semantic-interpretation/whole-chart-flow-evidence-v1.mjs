import {observeWholeChartFlow} from './whole-chart-flow-v1.mjs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
const key=(a,b,k)=>JSON.stringify([a,b,k]);
export function observeWholeChartFlowEvidence(input){
 const flow=observeWholeChartFlow(input);
 const base={version:'whole-chart-flow-evidence-v1-research',status:flow.status,flow,selectionAuthority:false,effectiveFlow:null,limitations:['native-occurrence-evidence-not-graph-force','hidden-access-unresolved','no-cross-occurrence-witness-splicing','screen-met-not-effective','shared-roots-not-independent','partial-absence-not-negative-evidence']};
 if(flow.status==='restricted')return {...base,occurrences:[],edgeEvidence:[],chainEvidence:[]};
 const f=analyzeStemForceEvidence({saju:input.saju}),relative=observeRelativeForce(f);
 const occurrences=f.occurrences.map(o=>({id:o.id,nodeId:o.graphNodeId,layer:o.layer,profile:relative.profiles[o.id],seasonal:o.seasonal,rootBasis:o.rootBasis}));
 const byId=new Map(occurrences.map(o=>[o.id,o])),byEdge=new Map();
 for(const e of relative.edges){
  const k=key(byId.get(e.from).nodeId,byId.get(e.to).nodeId,e.kind);
  if(!byEdge.has(k))byEdge.set(k,[]);
  byEdge.get(k).push({id:e.id,from:e.from,to:e.to,screen:e.screen,blockers:e.blockers,relative:e.relative,effective:null});
 }
 const edgeEvidence=flow.edges.map(e=>({edgeId:e.id,alternatives:byEdge.get(e.id)??[]}));
 const lookup=new Map(edgeEvidence.map(e=>[e.edgeId,e.alternatives]));
 // Keep exact intermediate occurrence identities across adjacent edges.
 // A graph path may represent several incompatible literal paths.
 const chainEvidence=flow.chains.map(c=>{
  let states=new Map();
  for(const [i,id] of c.edgeIds.entries()){
   const next=new Map();
   for(const e of lookup.get(id)){
    const prev=i===0?{any:true,clean:true}:states.get(e.from);
    if(!prev?.any)continue;
    const old=next.get(e.to)??{any:false,clean:false};
    next.set(e.to,{any:true,clean:old.clean||(prev.clean&&e.screen==='root-and-locality-screen-met')});
   }
   states=next;
  }
  const literalPathObserved=states.size>0,screenMet=[...states.values()].some(s=>s.clean);
  const nodeOccurrences=c.nodeIds.map(id=>occurrences.filter(o=>o.nodeId===id));
  const sharedRoots=[];
  for(let i=0;i<nodeOccurrences.length;i++)for(let j=i+1;j<nodeOccurrences.length;j++){
   const common=[...new Set(nodeOccurrences[i].flatMap(o=>o.profile.rootPositions))].filter(p=>nodeOccurrences[j].some(o=>o.profile.rootPositions.includes(p)));
   if(common.length)sharedRoots.push({leftNodeId:c.nodeIds[i],rightNodeId:c.nodeIds[j],positions:common});
  }
  return {chainId:c.id,literalPathObserved,screenMet:flow.status==='partial'?null:screenMet,status:flow.status==='partial'?'partial':!literalPathObserved?'no-literal-path':screenMet?'native-screen-met':'requires-review',sharedRoots,effective:null};
 });
 return {...base,occurrences,edgeEvidence,chainEvidence};
}
