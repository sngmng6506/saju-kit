// Exact occurrence provenance and aggregate graph pressure are different scopes.
import {projectJointPreservation} from './joint-preservation-v1.mjs';
const key=JSON.stringify;
const fail=()=>{throw new Error('Invalid hidden preservation evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
const equal=(a,b)=>key([...a].sort())===key([...b].sort());
export function projectHiddenPreservation(review,sample,m){
 const o=projectJointPreservation(review,sample,m),{roleCapacity:capacity,groundedSupply:s,rootContext:r,hiddenAccessContext:h,pressureDependencyReview:d}=m;
 if([s,r,h,d].some(x=>x.status!==capacity.status||x.selectionAuthority!==false)||r.rootEffectConfirmed!==null||h.accessConfirmed!==null||h.independentSupplyConfirmed!==null||h.effective!==null)fail();
 const actors=index(capacity.occurrences,x=>x.id),nodes=index(s.nodes,x=>x.nodeId),roots=index(r.slots,x=>x.id),hidden=index(h.slots,x=>x.id),pressures=index(d.pressures,x=>x.id),actions=index(s.actions,x=>key([x.kind,x.from,x.to]));
 const membership=new Map();
 for(const n of nodes.values()){
  if(n.independentSupplyConfirmed!==null||!Array.isArray(n.occurrenceIds)||!n.occurrenceIds.length)fail();
  for(const id of n.occurrenceIds){const a=actors.get(id);if(!a||membership.has(id)||n.position!==a.position||n.element!==a.element||n.nodeId!==(a.layer==='visible'?a.position+':stem':a.position+':branch:'+a.element))fail();membership.set(id,n);}
 }
 if(membership.size!==actors.size||roots.size!==hidden.size||roots.size!==[...actors.values()].filter(a=>a.layer==='hidden').length)fail();
 const describe=id=>{
  const a=actors.get(id),n=membership.get(id);if(!a||!n)fail();
  const base={id,layer:a.layer,nodeId:n.nodeId,nodeOccurrenceIds:[...n.occurrenceIds],nodeGroundedRootIds:[...n.groundedRootIds],nodeState:n.state,accessConfirmed:null};
  if(a.layer==='visible'){if(n.occurrenceIds.length!==1||hidden.has(id))fail();return base;}
  const x=hidden.get(id),y=roots.get(id);
  if(!x||!y||x.nodeId!==n.nodeId||x.position!==a.position||x.element!==a.element||x.tenGod!==a.tenGod||x.role!==y.role||x.state!==y.state||x.stem!==y.stem||x.accessConfirmed!==null||x.independentSupplyConfirmed!==null||x.effective!==null||y.accessConfirmed!==null||y.effectiveRoot!==null||!equal(x.clashIds,y.clashIds)||!equal(x.competingTargetFormationIds,y.competingTargetFormationIds)||!equal(x.projections.map(p=>p.visibleId),y.exactProjectionIds))fail();
  if(x.projections.some(p=>p.rootId!==id||p.accessConfirmed!==null||p.substitutionConfirmed!==null||actors.get(p.visibleId)?.layer!=='visible'))fail();
  return {...base,slot:structuredClone(x),rootSlot:structuredClone(y),nodeShared:n.occurrenceIds.length>1,ownSlotGroundsNode:n.groundedRootIds.includes(id)};
 };
 const readControl=(from,to)=>{
  const a=actions.get(key(['control',from,to]));if(!a||a.effective!==null||a.selectionAuthority!==false)fail();
  const id=key([membership.get(from).nodeId,membership.get(to).nodeId]),p=pressures.get(id);
  // Not every literal occurrence relation is represented as a graph edge.
  if(p&&(p.controllerNodeId!==membership.get(from).nodeId||p.targetNodeId!==membership.get(to).nodeId||p.effective!==null||p.neutralizationConfirmed!==null))fail();
  return {literal:structuredClone(a),graphPressure:p?structuredClone(p):null,graphScope:p?'node-level-only':'not-observed-at-node-level',occurrenceEffectConfirmed:null};
 };
 const requirements=o.requirements.map(q=>{
  if(q.identity[0]==='effective-intervention')return q;
  const anchor=q.identity[0]==='preservation-under-anchor-binding',target=anchor?q.identity[2]:q.identity[1],anchorId=anchor?q.identity[1]:null,[,helper,controller]=q.identity.at(-1);
  const ids=[...new Set([target,helper,controller,...(anchor?[anchorId]:[])])];
  if(!ids.some(id=>actors.get(id)?.layer==='hidden'))return q;
  const participants=ids.map(describe),intervention=readControl(helper,controller),threat=readControl(controller,target);
  const targetNode=membership.get(target).nodeId;
  const incoming=[...pressures.values()].filter(p=>p.targetNodeId===targetNode).map(p=>({pressureId:p.id,controllerNodeId:p.controllerNodeId,controllerOccurrenceIds:[...nodes.get(p.controllerNodeId).occurrenceIds],dependencyState:p.dependencyState,boundNodePressure:p.id===threat.graphPressure?.id,residualConfirmed:null}));
  return {...q,hiddenContext:{participants,intervention,threat,incoming,scope:'literal-occurrences-and-aggregate-nodes',hiddenProtectionPolicy:'not-evaluated',anchorId,accessConfirmed:null,preservationConfirmed:null}};
 });
 return {...o,version:'joint-hidden-preservation-research-v1',requirements};
}
