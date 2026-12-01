// Project native path alternatives, not actual flows. Root and link IDs
// are global within one replenishment network, not per path.
const key=(...xs)=>JSON.stringify(xs);
const unique=xs=>[...new Set(xs)].sort();
const eq=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
const index=(xs,k)=>Array.isArray(xs)&&xs.every(x=>x&&typeof x[k]==='string'&&x[k])&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const common=xs=>xs.length?unique(xs[0].filter(x=>xs.every(row=>row.includes(x)))):[];
export function reviewSupplyPathSharing({replenishment:r}={}){
 const base={version:'supply-path-sharing-v1',decisionAuthority:false,allocation:null,actualSupply:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,pathCoverageComplete:false,targets:[],roots:[],links:[]});
 const complete=r?.completeHour,expected=complete?'diagnostic':'partial',n=r?.network;
 if(typeof complete!=='boolean'||[r,n].some(x=>x?.status!==expected||x.completeHour!==complete||x.selectionAuthority!==false||x.effective!==null||x.actualReplenishmentState!=='unresolved'))return bad('scope');
 const p=n.pathAnalysis;
 if(!p||!Array.isArray(p.targets))return bad('path-contract');
 if(!complete||p.status==='unavailable'){
  if(p.status!==(complete?'unavailable':'partial')||p.targets.length)return bad('incomplete-frontier');
  return {...base,status:expected,pathStatus:p.status,pathCoverageComplete:false,targets:[],roots:[],links:[]};
 }
 if(p.status!=='diagnostic')return bad('path-status');
 const nodes=index(r.nodes,'id'),links=index(r.links,'id'),vars=index(n.variables,'id'),rows=index(p.targets,'targetId');
 if(!nodes||!links||!vars||!rows||!eq(r.targets,[...rows.keys()])||r.targets.some(id=>!nodes.has(id)))return bad('inventory');
 if([...nodes.values()].some(a=>!Array.isArray(a.rootIds)||a.rootIds.some(id=>typeof id!=='string'||!id)||new Set(a.rootIds).size!==a.rootIds.length)||[...links.values()].some(l=>!nodes.has(l.from)||!nodes.has(l.to)||l.from===l.to||!['generate','peer'].includes(l.kind)||l.actualOperationState!=='unresolved'))return bad('network-contract');
 const targets=[],rootUses=new Map(),linkUses=new Map();
 const record=(m,id,targetId,pathId)=>{if(!m.has(id))m.set(id,[]);m.get(id).push({targetId,pathId});};
 for(const row of rows.values()){
  if(!Array.isArray(row.alternatives)||row.actualReplenishmentState!=='unresolved')return bad('target-contract');
  const seen=new Set(),paths=[];
  for(const a of row.alternatives){
   if(!a||!Array.isArray(a.nodeIds)||!Array.isArray(a.linkIds)||a.nodeIds.length!==a.linkIds.length+1||new Set(a.nodeIds).size!==a.nodeIds.length||a.nodeIds[0]!==a.seedNodeId||a.nodeIds.at(-1)!==row.targetId||!nodes.get(a.seedNodeId)?.rootIds.includes(a.rootId)||a.nodeIds.some(id=>!nodes.has(id)))return bad('path-identity');
   if(a.linkIds.some((id,i)=>links.get(id)?.from!==a.nodeIds[i]||links.get(id)?.to!==a.nodeIds[i+1]))return bad('path-link');
   const required=[key('slot-retained',a.rootId),key('root-access',a.seedNodeId,a.rootId),...a.linkIds.map(id=>key('supply-operation',id))];
   if(!Array.isArray(a.requiredAssumptions)||key(a.requiredAssumptions)!==key(required)||required.some(id=>!vars.has(id)))return bad('path-premise');
   const pathId=key(row.targetId,a.rootId,a.seedNodeId,a.linkIds);
   if(seen.has(pathId))return bad('duplicate-path');
   seen.add(pathId);
   paths.push({pathId,rootId:a.rootId,seedNodeId:a.seedNodeId,linkIds:[...a.linkIds],direct:a.linkIds.length===0});
   record(rootUses,a.rootId,row.targetId,pathId);
   for(const id of a.linkIds)record(linkUses,id,row.targetId,pathId);
  }
  const rootIds=unique(paths.map(a=>a.rootId));
  if(!eq(row.distinctRootIds,rootIds)||row.structurallyReachable!==(paths.length>0))return bad('target-summary');
  targets.push({targetId:row.targetId,paths,rootIds,mandatoryRootIds:common(paths.map(a=>[a.rootId])),mandatoryLinkIds:common(paths.map(a=>a.linkIds)),structurallyReachable:row.structurallyReachable,actualSupply:null});
 }
 const summarize=(m,k)=>[...m].sort(([a],[b])=>a.localeCompare(b)).map(([id,uses])=>({[k]:id,uses,targetIds:unique(uses.map(u=>u.targetId)),pathCount:uses.length,capacity:null}));
 return {...base,status:expected,pathStatus:'diagnostic',pathCoverageComplete:true,targets,roots:summarize(rootUses,'rootId'),links:summarize(linkUses,'linkId'),limitations:['native-enumerated-frontier-only','mandatory-means-present-in-every-enumerated-path','shared-reference-not-contention','no-flow-or-allocation']};
}
