// Project the existing element context onto exact natal generation recipients.
// This is not a capacity classifier. Element-level observations remain element-level.
export function composeRecipientContext({generation,elementContext,shared}={}){
 const base={version:'recipient-context-v1',decisionAuthority:false,actualCapacity:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=generation?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||[generation,elementContext].some(x=>x?.status!==expected||x.completeHour!==complete||x.selectionAuthority!==false||x.effective!==null)||shared?.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return bad('scope');
 const index=(xs,k)=>Array.isArray(xs)&&xs.every(x=>x&&typeof x[k]==='string'&&x[k])&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
 const actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId'),profiles=index(elementContext.elements,'element'),actions=index(generation.actions,'edgeId');
 if([actors,edges,profiles,actions].some(x=>!x)||profiles.size!==5||!['wood','fire','earth','metal','water'].every(e=>profiles.has(e)))return bad('inventory');
 const states=['supported','opposed','conflicting','unresolved'];
 if([...actors.values()].some(a=>!profiles.has(a.element)||!['visible','hidden'].includes(a.layer)))return bad('actor-inventory');
 if([...edges.values()].some(e=>!actors.has(e.from)||!actors.has(e.to)||e.from===e.to||e.edgeId!==e.from+'>'+e.to||!['generate','control'].includes(e.kind)||e.effective!==null))return bad('shared-edge-contract');
 for(const p of profiles.values()){
  const expectedIds=[...actors.values()].filter(a=>a.layer==='visible'&&a.element===p.element).map(a=>a.occurrenceId);
  if(!Array.isArray(p.visibleIds)||new Set(p.visibleIds).size!==p.visibleIds.length||p.visibleIds.length!==expectedIds.length||expectedIds.some(id=>!p.visibleIds.includes(id)))return bad('profile-coverage');
 }
 const visible=[...edges.values()].filter(e=>e.kind==='generate'&&actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 if(visible.length!==actions.size||visible.some(e=>!actions.has(e.edgeId)))return bad('coverage');
 const rows=[];
 for(const a of actions.values()){
  const e=edges.get(a.edgeId),from=actors.get(a.from),to=actors.get(a.to),p=profiles.get(to?.element);
  if(!e||e.kind!=='generate'||e.from!==a.from||e.to!==a.to||e.effective!==null||from?.layer!=='visible'||to?.layer!=='visible'||!p||!p.visibleIds?.includes(a.to)||a.selectionAuthority!==false||a.effective!==null||a.actualReceptionState!=='unresolved'||a.recipientCapacityState!=='unresolved'||!states.includes(a.localContextState)||!complete&&a.localContextState!=='unresolved'||p.effective!==null||['actualStrengthState','excessState','deficiencyState','resistanceState'].some(k=>p[k]!=='unresolved'))return bad('recipient-binding');
  const names=['visible','seasonSupports','principalSupports','cleanPrincipalRoot','substantialRoot','clearContacts','monthContextClear','noRootedBurdenBasis','noRootedGeneratorBasis','localGroundedControlCoverage','cleanMonthPrincipalRoot','independentLocalResourceBasis','noRootedControllerBasis'];
  if(!p.axes||Object.keys(p.axes).length!==names.length||names.some(k=>![true,false,null].includes(p.axes[k])||!complete&&p.axes[k]!==null))return bad('axis-contract');
  rows.push({edgeId:a.edgeId,from:a.from,to:a.to,sourceElement:from.element,recipientElement:to.element,completeHour:complete,
   elementObservation:{scope:'element-not-occurrence-capacity',owner:elementContext.version,ref:to.element,axes:{...p.axes}},
   localContextState:a.localContextState,recipientCapacityState:'unresolved',actualReceptionState:'unresolved',
   obligations:['recipient-context-compatible','adverse-excess-excluded'],selectionAuthority:false,effective:null});
 }
 return {...base,status:expected,completeHour:complete,actions:rows,limitations:['element-context-not-recipient-capacity','no-excess-resolver','no-hypothetical-target-projection']};
}
