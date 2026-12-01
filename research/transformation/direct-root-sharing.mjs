// Physical slot identity is shared; references are not independent resources.
// Direct substantial roots only, not indirect supply paths or allocation.
export function reviewDirectRootSharing({shared,recipientContext}={}){
 const base={version:'direct-root-sharing-v1',decisionAuthority:false,allocation:null,actualSupply:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,roots:[]});
 const complete=shared?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||shared.status!==expected||shared.decisionAuthority!==false||recipientContext?.status!==expected||recipientContext.completeHour!==complete||recipientContext.decisionAuthority!==false||recipientContext.actualCapacity!==null)return bad('scope');
 const index=(xs,k)=>Array.isArray(xs)&&xs.every(x=>x&&typeof x[k]==='string'&&x[k].length)&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
 const actors=index(shared.occurrences,'occurrenceId'),slots=index(shared.rootSlots,'id'),edges=index(recipientContext.actions,'edgeId'),native=index(shared.actions,'edgeId');
 if(!actors||!slots||!edges||!native)return bad('inventory');
 const elements=['wood','fire','earth','metal','water'];
 const validRoles=['principal','middle','residual'],validStates=['uncontested-substantial-observation','clash-exposed','formation-contested','residual-context'];
 if([...slots.values()].some(s=>!elements.includes(s.element)||!validRoles.includes(s.role)||!validStates.includes(s.state)||s.role==='residual'&&s.state==='uncontested-substantial-observation'||s.role!=='residual'&&s.state==='residual-context'))return bad('slot-contract');
 const visible=[...actors.values()].filter(a=>a.layer==='visible');
 const eq=(a,b)=>Array.isArray(a)&&new Set(a).size===a.length&&a.length===b.length&&b.every(x=>a.includes(x));
 for(const a of visible){
  const roots=[...slots.values()].filter(s=>s.element===a.element&&s.role!=='residual');
  if(a.rootEffect!==null||!elements.includes(a.element)||!eq(a.uncontestedRootIds,roots.filter(s=>s.state==='uncontested-substantial-observation').map(s=>s.id))||!eq(a.contestedRootIds,roots.filter(s=>s.state!=='uncontested-substantial-observation').map(s=>s.id)))return bad('root-coverage');
 }
 const expectedEdges=[...native.values()].filter(e=>e.kind==='generate'&&actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 if(!eq([...edges.keys()],expectedEdges.map(e=>e.edgeId)))return bad('edge-coverage');
 const usage=new Map();
 for(const e of edges.values()){
  const n=native.get(e.edgeId),from=actors.get(e.from),to=actors.get(e.to);
  if(!n||n.kind!=='generate'||n.from!==e.from||n.to!==e.to||n.effective!==null||e.edgeId!==e.from+'>'+e.to||from?.element!==e.sourceElement||to?.element!==e.recipientElement||e.completeHour!==complete||e.selectionAuthority!==false||e.effective!==null)return bad('edge-binding');
  for(const [role,a] of [['source',from],['recipient',to]])for(const id of [...a.uncontestedRootIds,...a.contestedRootIds]){
   if(!usage.has(id))usage.set(id,[]);
   usage.get(id).push({edgeId:e.edgeId,occurrenceId:a.occurrenceId,role});
  }
 }
 const roots=[...usage.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([rootId,uses])=>{
  const s=slots.get(rootId),actorIds=[...new Set(uses.map(u=>u.occurrenceId))].sort(),edgeIds=[...new Set(uses.map(u=>u.edgeId))].sort();
  return {rootId,element:s.element,rootState:s.state,uses,actorIds,edgeIds,multipleActorsObserved:actorIds.length>1,multipleEdgesObserved:edgeIds.length>1,capacity:null,allocation:null};
 });
 return {...base,status:expected,completeHour:complete,roots,limitations:['observed-direct-root-references-only','shared-reference-not-resource-contention','no-indirect-path-coverage','no-allocation']};
}
