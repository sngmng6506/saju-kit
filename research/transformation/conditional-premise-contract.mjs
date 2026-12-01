import {signedStates} from './signed-logic.mjs';

// Validate caller-supplied assumptions, not the truth of classical claims.
// The source reference is an opaque label, never a verified citation.
export function bindConditionalPremises({sourceId,premises,allowedIds}={}){
 const invalid=reason=>({status:'invalid-evidence',reason});
 const text=x=>typeof x==='string'&&x.trim().length>0;
 if(!text(sourceId)||!Array.isArray(premises)||!(allowedIds instanceof Set)||[...allowedIds].some(x=>!text(x)))return invalid('scope');
 const scope=new Set(allowedIds);
 const facts=new Map();
 for(const p of premises){
  if(!p||!text(p.id)||!scope.has(p.id)||p.sourceId!==sourceId||facts.has(p.id)||!signedStates.includes(p.state)||!text(p.ref))return invalid('premise-binding');
  if(p.evidenceKind!==undefined&&p.evidenceKind!=='conditional-assumption')return invalid('evidence-kind');
  if(['verified','decisionAuthority','evidenceForFormation'].some(k=>p[k]!==undefined&&p[k]!==false))return invalid('authority-promotion');
  facts.set(p.id,Object.freeze({id:p.id,state:p.state,sourceId,ref:p.ref,evidenceKind:'conditional-assumption',verified:false,decisionAuthority:false,evidenceForFormation:false}));
 }
 const read=id=>{
  if(!scope.has(id))throw TypeError('unknown conditional premise');
  return facts.get(id)??Object.freeze({id,state:'unresolved',sourceId,ref:null,evidenceKind:'conditional-assumption',verified:false,decisionAuthority:false,evidenceForFormation:false});
 };
 return Object.freeze({status:'bound',read,providedIds:Object.freeze([...facts.keys()]),scope:'caller-assumptions-only',verified:false,decisionAuthority:false});
}

// A single element predicate per source/scenario. Edge identities are not
// independent evidence of that predicate. Conflicting signs must be explicit.
export function bindElementExcessPremises({sourceId,premises}={}){
 const elements=['wood','fire','earth','metal','water'];
 const id=element=>JSON.stringify(['element',element,'excessive']);
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:new Set(elements.map(id))});
 if(bound.status!=='bound')return bound;
 const read=element=>{
  if(!elements.includes(element))throw TypeError('unknown element');
  return bound.read(id(element));
 };
 return Object.freeze({...bound,read,scope:'shared-element-assumptions-only'});
}
