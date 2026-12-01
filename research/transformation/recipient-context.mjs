import {elementRelation} from '../../src/core/elements.js';

// Project the existing element context onto exact natal generation recipients.
// This is not a capacity classifier. Element-level observations remain element-level.
export function composeRecipientContext({generation,elementContext,shared}={}){
 const base={version:'recipient-context-v1',decisionAuthority:false,actualCapacity:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const complete=generation?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||[generation,elementContext].some(x=>x?.status!==expected||x.completeHour!==complete||x.selectionAuthority!==false||x.effective!==null)||shared?.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return bad('scope');
 const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&typeof x[k]==='string'&&x[k].trim())&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
 const actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId'),profiles=index(elementContext.elements,'element'),actions=index(generation.actions,'edgeId');
 if([actors,edges,profiles,actions].some(x=>!x)||profiles.size!==5||!['wood','fire','earth','metal','water'].every(e=>profiles.has(e)))return bad('inventory');
 const names=['visible','seasonSupports','principalSupports','cleanPrincipalRoot','substantialRoot','clearContacts','monthContextClear','noRootedBurdenBasis','noRootedGeneratorBasis','localGroundedControlCoverage','cleanMonthPrincipalRoot','independentLocalResourceBasis','noRootedControllerBasis'];
 const states=['supported','opposed','conflicting','unresolved'];
 if([...actors.values()].some(a=>!profiles.has(a.element)||!['visible','hidden'].includes(a.layer)))return bad('actor-inventory');
 if([...edges.values()].some(e=>!actors.has(e.from)||!actors.has(e.to)||e.from===e.to||e.edgeId!==e.from+'>'+e.to||!['generate','control'].includes(e.kind)||e.effective!==null))return bad('shared-edge-contract');
 for(const e of edges.values()){
  const relation=elementRelation(actors.get(e.from).element,actors.get(e.to).element);
  if(relation.type!==e.kind||relation.direction!=='left-to-right')return bad('edge-direction');
 }
 const visibleActors=[...actors.values()].filter(a=>a.layer==='visible');
 const expectedVisibleIds=(complete?['year','month','day','hour']:['year','month','day']).map(k=>'visible:'+k);
 if(visibleActors.length!==expectedVisibleIds.length||expectedVisibleIds.some(id=>actors.get(id)?.layer!=='visible'))return bad('visible-actor-coverage');
 for(const a of visibleActors)for(const b of visibleActors){
  const relation=elementRelation(a.element,b.element);
  if(relation.direction==='left-to-right'&&!edges.has(a.occurrenceId+'>'+b.occurrenceId))return bad('visible-edge-coverage');
 }
 const observations=new Map();
 for(const p of profiles.values()){
  const expectedIds=[...actors.values()].filter(a=>a.layer==='visible'&&a.element===p.element).map(a=>a.occurrenceId);
  if(!Array.isArray(p.visibleIds)||new Set(p.visibleIds).size!==p.visibleIds.length||p.visibleIds.length!==expectedIds.length||expectedIds.some(id=>!p.visibleIds.includes(id)))return bad('profile-coverage');
  if(p.effective!==null||['actualStrengthState','excessState','deficiencyState','resistanceState'].some(k=>p[k]!=='unresolved'))return bad('profile-authority');
  if(!p.axes||Object.keys(p.axes).length!==names.length||names.some(k=>![true,false,null].includes(p.axes[k])||!complete&&p.axes[k]!==null)||complete&&p.axes.visible!==(expectedIds.length>0))return bad('axis-contract');
  observations.set(p.element,Object.freeze({scope:'element-not-occurrence-capacity',owner:elementContext.version,ref:p.element,axes:Object.freeze({...p.axes})}));
 }
 const visible=[...edges.values()].filter(e=>e.kind==='generate'&&actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 if(visible.length!==actions.size||visible.some(e=>!actions.has(e.edgeId)))return bad('coverage');
 const rows=[];
 for(const a of actions.values()){
  const e=edges.get(a.edgeId),from=actors.get(a.from),to=actors.get(a.to),p=profiles.get(to?.element);
  if(!e||e.kind!=='generate'||e.from!==a.from||e.to!==a.to||e.effective!==null||from?.layer!=='visible'||to?.layer!=='visible'||!p||!p.visibleIds?.includes(a.to)||a.selectionAuthority!==false||a.effective!==null||a.actualReceptionState!=='unresolved'||a.recipientCapacityState!=='unresolved'||!states.includes(a.localContextState)||!complete&&a.localContextState!=='unresolved')return bad('recipient-binding');
  rows.push({edgeId:a.edgeId,from:a.from,to:a.to,sourceElement:from.element,recipientElement:to.element,completeHour:complete,
   sourceElementObservation:observations.get(from.element),elementObservation:observations.get(to.element),
   localContextState:a.localContextState,recipientCapacityState:'unresolved',actualReceptionState:'unresolved',
   obligations:['recipient-context-compatible','adverse-excess-excluded'],selectionAuthority:false,effective:null});
 }
 return {...base,status:expected,completeHour:complete,actions:rows,limitations:['element-context-not-recipient-capacity','no-excess-resolver','no-hypothetical-target-projection']};
}
