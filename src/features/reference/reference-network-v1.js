import {analyzeReferenceForce,REFERENCE_FORCE_VERSION} from './reference-force-v1.js';
import {analyzeRootDynamics} from '../../core/root-dynamics.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_NETWORK_VERSION='reference-network-v1-preview';
const edgeId=e=>JSON.stringify([e.from,e.to,e.type]);
const rootId=h=>'hidden:'+h.position+':'+h.stem;
export function analyzeReferenceNetwork({saju,policy}={}){
 if(policy!==REFERENCE_NETWORK_VERSION)throw new SajuError('reference-network-policy','명식 관계망 정책을 명시해 주세요.');
 const force=analyzeReferenceForce({saju,policy:REFERENCE_FORCE_VERSION});
 const graph=analyzeRootDynamics({saju});
 const nodes=graph.nodes.map(n=>({...n,physicalSlot:n.position+':'+n.layer,actorIds:force.forceEvidence.occurrenceNodes.filter(a=>a.graphNodeId===n.id).map(a=>a.actorId)}));
 const edges=graph.edges.map(e=>({...e,id:edgeId(e),effective:null}));
 const edgeBy=new Map(edges.map(e=>[e.id,e]));
 const refs=force.references.filter(r=>r.available);
 const paths=refs.flatMap(r=>r.force.protectionAndMediation.map(p=>({id:JSON.stringify([p.kind,p.helper,p.threat,p.target]),kind:p.kind,helper:p.helper,threat:p.threat,target:p.target,edgeIds:p.edges.map(edgeId),local:p.edges.every(e=>e.local),effective:null})));
 const rootUsage=new Map();
 for(const r of refs)for(const h of r.force.roots){
  const id=rootId(h);
  if(!rootUsage.has(id))rootUsage.set(id,[]);
  rootUsage.get(id).push({anchorId:r.anchorId,match:h.match,role:h.role,clashExposed:h.clashExposed});
 }
 const sharedRoots=[...rootUsage].filter(([,uses])=>uses.length>1).map(([actorId,uses])=>({actorId,uses,independentSupplyConfirmed:null}));
 const slots=[...new Set(nodes.map(n=>n.physicalSlot))].map(id=>({id,nodeIds:nodes.filter(n=>n.physicalSlot===id).map(n=>n.id),independentSupplyConfirmed:null}));
 const anchors=refs.map(r=>({anchorId:r.anchorId,nodeId:r.force.graphNodeId,incomingEdgeIds:edges.filter(e=>e.to===r.force.graphNodeId).map(e=>e.id),outgoingEdgeIds:edges.filter(e=>e.from===r.force.graphNodeId).map(e=>e.id),pathIds:paths.filter(p=>p.target===r.force.graphNodeId).map(p=>p.id),sharedRootIds:sharedRoots.filter(x=>x.uses.some(u=>u.anchorId===r.anchorId)).map(x=>x.actorId)}));
 // Graph-node and occurrence edges use different identities. Keep an explicit
 // mapping; never count each hidden occurrence as independent action supply.
 const nodeByActor=new Map(force.forceEvidence.occurrenceNodes.map(x=>[x.actorId,x.graphNodeId]));
 const occurrenceEdgeLinks=force.forceEvidence.edges.map(e=>({occurrenceEdgeId:e.id,graphEdgeId:edgeId({from:nodeByActor.get(e.from),to:nodeByActor.get(e.to),type:e.kind})})).map(e=>({...e,graphEdgeId:edgeBy.has(e.graphEdgeId)?e.graphEdgeId:null}));
 return {...force,version:REFERENCE_NETWORK_VERSION,network:{nodes,edges,slots,paths,sharedRoots,anchors,occurrenceEdgeLinks},limitations:[...force.limitations,'physical-slot-not-independent-supply','network-path-not-effective-causal-effect','no-counterfactual-transformation-or-propagation']};
}
