import {elementRelation} from '../../src/core/elements.js';

// Private inventory builder: one validated observation snapshot per element and request.
function bindActionEnvironment({elementContext,shared}){
 const bad=reason=>({status:'invalid-evidence',reason});
 const complete=shared?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||elementContext?.status!==expected||elementContext.completeHour!==complete||elementContext.selectionAuthority!==false||elementContext.effective!==null||typeof elementContext.version!=='string'||!elementContext.version.trim()||shared?.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return bad('scope');
 const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&typeof x[k]==='string'&&x[k].trim())&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
 const actors=index(shared.occurrences,'occurrenceId'),edges=index(shared.actions,'edgeId'),profiles=index(elementContext.elements,'element');
 if([actors,edges,profiles].some(x=>!x)||profiles.size!==5||!['wood','fire','earth','metal','water'].every(e=>profiles.has(e)))return bad('inventory');
 const names=['visible','seasonSupports','principalSupports','cleanPrincipalRoot','substantialRoot','clearContacts','monthContextClear','noRootedBurdenBasis','noRootedGeneratorBasis','localGroundedControlCoverage','cleanMonthPrincipalRoot','independentLocalResourceBasis','noRootedControllerBasis'];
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
 return {status:expected,complete,actors,edges,observations,index};
}
const states=['supported','opposed','conflicting','unresolved'];
const openFields={generate:['actualReceptionState','recipientCapacityState'],control:['actualControlState','actualReliefState']};
const screenFields={generate:['localContextState'],control:['possibleState','invariantState','directContextState','residualContextState']};

function project(env,owner,kind){
 const {complete,actors,edges,observations,index,status:expected}=env;
 const base=kind==='generate'?{version:'recipient-context-v1',decisionAuthority:false,actualCapacity:null}:{version:'control-context-v1',decisionAuthority:false,actualControl:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 if(owner?.status!==expected||owner.completeHour!==complete||owner.selectionAuthority!==false||owner.effective!==null)return bad('scope');
 const actions=index(owner.actions,'edgeId');
 if(!actions)return bad('inventory');
 const visible=[...edges.values()].filter(e=>e.kind===kind&&actors.get(e.from)?.layer==='visible'&&actors.get(e.to)?.layer==='visible');
 if(visible.length!==actions.size||visible.some(e=>!actions.has(e.edgeId)))return bad('coverage');
 const rows=[];
 for(const a of actions.values()){
  const e=edges.get(a.edgeId),from=actors.get(a.from),to=actors.get(a.to);
  if(!e||e.kind!==kind||e.from!==a.from||e.to!==a.to||from?.layer!=='visible'||to?.layer!=='visible'||a.selectionAuthority!==false||a.effective!==null||openFields[kind].some(k=>a[k]!=='unresolved')||screenFields[kind].some(k=>!states.includes(a[k])||!complete&&a[k]!=='unresolved'))return bad(kind==='generate'?'recipient-binding':'control-binding');
  const row={edgeId:a.edgeId,from:a.from,to:a.to,sourceElement:from.element,completeHour:complete,sourceElementObservation:observations.get(from.element),selectionAuthority:false,effective:null};
  if(kind==='generate')rows.push({...row,recipientElement:to.element,elementObservation:observations.get(to.element),localContextState:a.localContextState,recipientCapacityState:'unresolved',actualReceptionState:'unresolved',obligations:['recipient-context-compatible','adverse-excess-excluded']});
  else rows.push({...row,targetElement:to.element,targetElementObservation:observations.get(to.element),
   modelScreens:Object.freeze(Object.fromEntries(screenFields.control.map(k=>[k,a[k]]))),
   actualControlState:'unresolved',actualReliefState:'unresolved',targetResistanceState:'unresolved',targetWeaknessState:'unresolved',obligations:['source-operation','target-resistance','target-weakness','actual-relief']});
 }
 return {...base,status:expected,completeHour:complete,actions:rows,limitations:kind==='generate'?['element-context-not-recipient-capacity','no-excess-resolver','no-hypothetical-target-projection']:['element-context-not-resistance','model-screen-not-actual-control','no-weakness-or-resistance-resolver']};
}

// Public standalone entry preserves the previous recipient API.
export function composeRecipientContext({generation,elementContext,shared}={}){
 const env=bindActionEnvironment({elementContext,shared});
 return env.status==='invalid-evidence'?{version:'recipient-context-v1',decisionAuthority:false,actualCapacity:null,status:env.status,reason:env.reason,actions:[]}:project(env,generation,'generate');
}

// Both projections share exactly the same immutable element snapshots.
export function composeActionElementContexts({generation,control,elementContext,shared}={}){
 const base={version:'action-element-contexts-v1',decisionAuthority:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason});
 const env=bindActionEnvironment({elementContext,shared});
 if(env.status==='invalid-evidence')return bad(env.reason);
 const recipientContext=project(env,generation,'generate'),controlContext=project(env,control,'control');
 if(recipientContext.status!==env.status)return bad('generation:'+recipientContext.reason);
 if(controlContext.status!==env.status)return bad('control:'+controlContext.reason);
 return {...base,status:env.status,completeHour:env.complete,recipientContext,controlContext};
}
