import {tracePressureDependencies} from '../../src/features/pattern/outcome-pressure-dependency.js';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const key=(...xs)=>JSON.stringify(xs);
const unique=xs=>Array.isArray(xs)&&Array.from(xs).every(valid)&&new Set(xs).size===xs.length;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const setEq=(a,b)=>unique(a)&&unique(b)&&a.length===b.length&&a.every(x=>b.includes(x));
const sort=xs=>[...xs].sort();

// Only endpoint links participate in this topology analysis.
// Required-leg and addresses-threat references are not causal arrows.
function endpointComponents(ids,links){
 const adjacency=new Map(ids.map(id=>[id,[]]));
 for(const l of links)adjacency.get(l.from).push(l.to);
 const reachable=id=>{const seen=new Set(),todo=[...adjacency.get(id)];while(todo.length){const x=todo.pop();if(seen.has(x))continue;seen.add(x);todo.push(...adjacency.get(x));}return seen;};
 const reach=new Map(ids.map(id=>[id,reachable(id)])),used=new Set(),groups=[];
 for(const id of sort(ids))if(!used.has(id)&&reach.get(id).has(id)){
  const members=sort(ids.filter(x=>reach.get(id).has(x)&&reach.get(x).has(id)));
  members.forEach(x=>used.add(x));
  groups.push({id:key('endpoint-cycle',...members),actionNodeIds:members,actualFeedback:null,operationState:'unresolved'});
 }
 return groups;
}

// Replay the existing AND/OR least closure; rank is structural, not relief.
// A seed is a path without prerequisites or other blockers in that model.
export function reviewCompoundCycles({compound,native,pressure}={}){
 const base={version:'compound-cycle-review-v1',decisionAuthority:false,actualFeedback:null,actualRelief:null,actualInterference:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,endpointCycles:[],unseededPressureCycles:[],pressures:[],paths:[],generation:[]});
 const complete=compound?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||compound.status!==expected||compound.decisionAuthority!==false||compound.actualEffect!==null||compound.jointOperationState!=='unresolved'||compound.coverageComplete!==false||[native,pressure].some(r=>r?.status!==expected||r.completeHour!==complete||r.selectionAuthority!==false||r.effective!==null)||pressure.neutralizationConfirmed!==null||compound.nativeGraphRef?.owner!==native.version)return bad('scope');
 const nodes=index(compound.nodes,'id'),links=index(compound.links,'id'),nn=index(native.nodes,'id'),nl=index(native.links,'id'),ps=index(pressure.pressures,'id'),paths=index(pressure.paths,'id'),gs=index(pressure.generation,'edgeId');
 if(!nodes||!links||!nn||!nl||!ps||!paths||!gs||compound.nativeGraphRef.nodeCount!==nn.size||compound.nativeGraphRef.linkCount!==nl.size)return bad('inventory');
 if([...nodes.values()].some(n=>!['action','route'].includes(n.kind)||n.id!==key(n.kind,n.ref)||nn.get(n.id)?.kind!==n.kind)||[...links.values()].some(l=>!nodes.has(l.from)||!nodes.has(l.to)||l.id!==key(l.from,l.to,l.kind,l.role)||!['endpoint-continuation','required-leg','addresses-threat'].includes(l.kind)))return bad('graph-identity');
 const actionIds=[...nodes.values()].filter(n=>n.kind==='action').map(n=>n.id);
 const continuation=[...links.values()].filter(l=>l.kind==='endpoint-continuation');
 if(continuation.some(l=>l.from===l.to||nodes.get(l.from).kind!=='action'||nodes.get(l.to).kind!=='action'))return bad('endpoint-scope');
 const nativeRefs=(kind)=>[...nn.values()].filter(n=>n.kind===kind).map(n=>n.ref);
 if(!setEq(nativeRefs('pressure'),[...ps.keys()])||!setEq(nativeRefs('route'),[...paths.keys()]))return bad('pressure-inventory');
 const targets=new Map();
 for(const p of ps.values()){
  if(p.effective!==null||p.neutralizationConfirmed!==null||!unique(p.candidatePathIds))return bad('pressure-scope');
  for(const id of p.candidatePathIds){if(targets.has(id)||paths.get(id)?.targetPressureId!==p.id)return bad('route-owner');targets.set(id,p.id);}
 }
 if(targets.size!==paths.size)return bad('route-coverage');
 const nativeLinks=(from,kind)=>[...nl.values()].filter(l=>l.from===from&&l.kind===kind).map(l=>nn.get(l.to));
 for(const p of paths.values()){
  if(p.effectConfirmed!==null||p.neutralizationConfirmed!==null||!unique(p.dependencies)||!unique(p.otherBlockers)||p.dependencies.some(id=>!ps.has(id)))return bad('path-scope');
  const n=key('route',p.id),deps=nativeLinks(n,'prerequisite-pressure'),target=nativeLinks(n,'route-target-pressure');
  if(deps.some(x=>x?.kind!=='pressure')||!setEq(deps.map(x=>x.ref),p.dependencies)||target.length!==1||target[0]?.kind!=='pressure'||target[0].ref!==p.targetPressureId)return bad('pressure-reference');
 }
 const closure=tracePressureDependencies([...ps.keys()],[...paths.values()]);
 if(!closure||!same(closure.unseededCycles,pressure.unseededCycles))return bad('closure-replay');
 const ranks=new Map(closure.pressureRanks.map(p=>[p.id,p.rank])),pathRanks=new Map(closure.pathRanks.map(p=>[p.id,p.rank]));
 if([...ps.values()].some(p=>p.structuralDependencyRank!==(ranks.get(p.id)??null))||[...paths.values()].some(p=>p.structuralDependencyRank!==(pathRanks.get(p.id)??null)))return bad('rank-replay');
 const cycles=closure.unseededCycles.map(ids=>({id:key('pressure-cycle',...ids),pressureIds:[...ids],pathIds:sort([...paths.values()].filter(p=>ids.includes(p.targetPressureId)&&p.otherBlockers.length===0&&p.dependencies.some(id=>ids.includes(id))).map(p=>p.id)),actualRelief:null}));
 // Transitive reference only: an alternative path may avoid a cycle.
 const downstream=new Map([...ps.keys()].map(id=>[id,new Set()]));
 for(const p of paths.values())if(!p.otherBlockers.length&&!ranks.has(p.targetPressureId))for(const id of p.dependencies)if(!ranks.has(id))downstream.get(id).add(p.targetPressureId);
 for(const c of cycles){
  const seen=new Set(c.pressureIds),todo=[...c.pressureIds];
  while(todo.length){const id=todo.pop();for(const target of downstream.get(id))if(!seen.has(target)){seen.add(target);todo.push(target);}}
  c.referencedDownstreamPressureIds=sort([...seen].filter(id=>!c.pressureIds.includes(id)));
 }
 const generation=[];
 for(const g of gs.values()){
  const id=key('action',g.edgeId);
  if(!nodes.has(id)||g.effective!==null||!unique(g.sourcePressureIds)||!unique(g.targetPressureIds)||!unique(g.otherBlockers)||!unique(g.unresolvedPressureIds))return bad('generation-scope');
  const refs=sort(new Set([...g.sourcePressureIds,...g.targetPressureIds]));
  if(refs.some(id=>!ps.has(id))||!setEq(g.unresolvedPressureIds,refs.filter(id=>!ranks.has(id))))return bad('generation-pressure');
  for(const [role,ids] of [['source',g.sourcePressureIds],['target',g.targetPressureIds]]){
   const linked=[...nl.values()].filter(l=>l.from===id&&l.kind==='pressure-context'&&l.role===role).map(l=>nn.get(l.to));
   if(linked.some(n=>n?.kind!=='pressure')||!setEq(linked.map(n=>n.ref),ids))return bad('generation-reference');
  }
  generation.push({edgeId:g.edgeId,pressureIds:refs,unresolvedPressureIds:refs.filter(id=>!ranks.has(id)),cycleIds:cycles.filter(c=>c.pressureIds.some(id=>refs.includes(id))).map(c=>c.id),downstreamCycleRefs:cycles.filter(c=>c.referencedDownstreamPressureIds.some(id=>refs.includes(id))).map(c=>c.id),otherBlockers:[...g.otherBlockers],structuralState:g.state,actualSupply:null});
 }
 return {...base,status:expected,completeHour:complete,sourceId:compound.sourceId,endpointCycles:endpointComponents(actionIds,continuation),unseededPressureCycles:cycles,
  pressures:[...ps.values()].map(p=>({pressureId:p.id,structuralRank:ranks.get(p.id)??null,candidatePathIds:[...p.candidatePathIds],actualRelief:null})),
  paths:[...paths.values()].map(p=>({pathId:p.id,targetPressureId:p.targetPressureId,prerequisitePressureIds:[...p.dependencies],otherBlockers:[...p.otherBlockers],structuralRank:pathRanks.get(p.id)??null,seedScreen:p.dependencies.length===0&&p.otherBlockers.length===0,actualRelief:null})),
  generation,limitations:['endpoint-cycle-not-proof-cycle','native-least-closure-no-self-seeding','downstream-reference-not-unavoidable-blocker','rank-not-neutralization','seed-screen-not-actual-effect','hidden-and-partial-coverage-open']};
}
