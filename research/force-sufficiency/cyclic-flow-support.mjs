// Conditional static dissipative flow, not a physical model of natal force.
// Each node may discard unused input. External magnitudes and edge flows
// are unbounded finite nonnegative quantities; only signs are specified.
// Gain classes are explicit assumptions, never inferred from element names.
export const VERSION='cyclic-flow-support-v1';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&x.length>0;
const signs=['zero','positive','unknown'];
const gains=['zero','lossy-positive','lossless'];
const unique=xs=>new Set(xs).size===xs.length;
const sort=xs=>[...xs].sort();
const base=()=>({version:VERSION,scope:'conditional-static-dissipative-flow-sign-model',decisionAuthority:false,actualForce:null,actualRelief:null,actualSufficiency:null});
const fail=(status,reason)=>({...base(),status,reason,known:null,possible:null});
function validate(input){
 if(!record(input)||!Array.isArray(input.nodes)||!Array.isArray(input.edges)||!Array.isArray(input.requiredPositiveEdges))throw TypeError('input');
 const {nodes,edges,requiredPositiveEdges}=input;
 if(nodes.length>64||edges.length>256)throw RangeError('model-budget');
 if(nodes.some(n=>!record(n)||!id(n.id)||!signs.includes(n.external)||!signs.includes(n.demand))||!unique(nodes.map(n=>n.id)))throw TypeError('node-binding');
 const ids=new Set(nodes.map(n=>n.id));
 if(edges.some(e=>!record(e)||!id(e.id)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to||!gains.includes(e.gain)||![true,false,null].includes(e.available))||!unique(edges.map(e=>e.id)))throw TypeError('edge-binding');
 const es=new Set(edges.map(e=>e.id));
 if(requiredPositiveEdges.some(e=>!es.has(e))||!unique(requiredPositiveEdges))throw TypeError('required-edge-binding');
 return {nodes:[...nodes].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),edges:[...edges].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),requiredPositiveEdges:sort(requiredPositiveEdges)};
}
// Reachability with replayable paths. A zero-gain edge may consume
// flow, but cannot carry positive delivered supply to its receiver.
function reach(start,edges){
 const paths=new Map(start.map(s=>[s,{source:s,edgeIds:[]}]));
 const queue=[...start];
 for(let i=0;i<queue.length;i++)for(const e of edges){
  if(e.from!==queue[i]||paths.has(e.to))continue;
  const p=paths.get(e.from);paths.set(e.to,{source:p.source,edgeIds:[...p.edgeIds,e.id]});queue.push(e.to);
 }
 return paths;
}
function topology(model,possible){
 const es=model.edges.filter(e=>e.available===true||possible&&e.available===null);
 const byId=new Map(es.map(e=>[e.id,e]));
 const positive=es.filter(e=>e.gain!=='zero'),lossless=es.filter(e=>e.gain==='lossless');
 // For existential feasibility an unknown external sign can be positive.
 // This is not evidence of a real external source.
 const seeds=model.nodes.filter(n=>n.external!=='zero').map(n=>n.id);
 const grounded=reach(seeds,positive);
 const demands=model.nodes.filter(n=>n.demand==='positive').map(n=>n.id);
 const demandProofs=demands.map(nodeId=>({nodeId,path:grounded.get(nodeId)??null}));
 const edgeProofs=model.requiredPositiveEdges.map(edgeId=>{
  const e=byId.get(edgeId);
  if(!e)return {edgeId,kind:'unavailable-edge',path:null,cycle:null};
  const path=grounded.get(e.from);
  if(path)return {edgeId,kind:'externally-reachable-source',path,cycle:null};
  const back=e.gain==='lossless'?reach([e.to],lossless).get(e.from):null;
  if(back)return {edgeId,kind:'unseeded-lossless-circulation-only',path:null,cycle:[e.id,...back.edgeIds]};
  return {edgeId,kind:'unreachable-without-lossless-return',path:null,cycle:null};
 });
 const unreachableDemandIds=demandProofs.filter(d=>d.path===null).map(d=>d.nodeId);
 const staticBlockedEdgeIds=edgeProofs.filter(e=>!['externally-reachable-source','unseeded-lossless-circulation-only'].includes(e.kind)).map(e=>e.edgeId);
 const groundedBlockedEdgeIds=edgeProofs.filter(e=>e.kind!=='externally-reachable-source').map(e=>e.edgeId);
 return {topology:possible?'all-possible-edges':'known-edges-only',possibleExternalSeedIds:seeds,
  reachableNodeIds:sort(grounded.keys()),unreachableNodeIds:model.nodes.filter(n=>!grounded.has(n.id)).map(n=>n.id),
  demandProofs,edgeProofs,unreachableDemandIds,
  static:{feasible:unreachableDemandIds.length===0&&staticBlockedEdgeIds.length===0,blockedEdgeIds:staticBlockedEdgeIds},
  externallyGrounded:{feasible:unreachableDemandIds.length===0&&groundedBlockedEdgeIds.length===0,blockedEdgeIds:groundedBlockedEdgeIds}};
}
export function reviewCyclicFlowSupport(input){
 let model;try{model=validate(input);}catch(e){return fail(e instanceof RangeError?'unavailable':'invalid-input',e.message);}
 const known=topology(model,false),possible=topology(model,true);
 const classify=k=>known[k].feasible?'exists-for-every-modeled-topology':possible[k].feasible?'exists-only-for-some-modeled-topologies':'no-modeled-topology-feasible';
 if(['static','externallyGrounded'].some(k=>known[k].feasible&&!possible[k].feasible))throw Error('gate-monotonicity');
 return {...base(),status:'diagnostic',reason:null,known,possible,staticClassification:classify('static'),externallyGroundedClassification:classify('externallyGrounded'),
  limitations:['existence-not-universal-magnitude-sufficiency','unbounded-finite-external-supply-if-allowed','no-amplification-gain-in-zero-to-one','no-node-stock-or-time-dynamics','independent-route-gates','external-grounding-is-model-assumption-not-observed-efficacy','no-natal-capacity-inference']};
}
