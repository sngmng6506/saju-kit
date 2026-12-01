import {transformationObservation} from '../transformation/request-observation.mjs';
import {elementRelation} from '../../src/core/elements.js';
import {reviewJointOrderedResourceSufficiency} from './joint-ordered-resource-sufficiency.mjs';
// The observation owner is unchanged. This boundary records what is
// known and explicitly does not translate evidence into physical force.
const base=()=>({version:'force-identification-boundary-v1',decisionAuthority:false,actualForce:null,actualSufficiency:null,actualRelief:null});
const fail=reason=>({...base(),status:'blocked',reason,actors:[],actions:[],sharedRootReferences:[],quantitativePremises:[]});
const unique=xs=>[...new Set(xs)].sort();
const slot=r=>'hidden:'+r.position+':'+r.stem;
export function auditForceIdentification({saju}={}){
 let force,relative;
 try{const request=transformationObservation(saju);force=request.stemForce();relative=request.relativeForce();}
 catch{return fail('invalid-natal-input');}
 if(force.selectionAuthority!==false||force.effectsConfirmed!==false||relative.selectionAuthority!==false||relative.confirmed!==false||force.completeHour!==relative.completeHour)return fail('upstream-authority');
 const completeHour=force.completeHour;
 const actors=force.occurrences.filter(o=>o.layer==='visible').map(o=>({
  id:o.id,element:o.element,rootEvidenceKind:o.rootEvidenceKind,
  observedRootRefs:unique(o.roots.filter(r=>r.role!=='residual'&&!r.clashExposed).map(slot)),
  contextualRootRefs:unique(o.roots.map(slot)),axes:{...relative.profiles[o.id].axes},actualMagnitude:null,
  quantitySign:'unidentified'
 }));
 const map=new Map(actors.map(a=>[a.id,a]));
 if(typeof completeHour!=='boolean'||map.size!==actors.length||actors.length!==(completeHour?4:3)||
 force.occurrences.some(o=>o.effectiveForce!==null||o.forceClass!==null)||actors.some(a=>relative.profiles[a.id].effectiveForce!==null))return fail('actor-binding');
 const actions=relative.edges.filter(e=>map.has(e.from)&&map.has(e.to)).map(e=>{
  const a=map.get(e.from),b=map.get(e.to),r=elementRelation(a.element,b.element);
  if(e.effective!==null||e.relative.forceComparison!==null||r.direction!=='left-to-right'||r.type!==e.kind)throw Error('action-contract');
  return {id:e.id,from:e.from,to:e.to,kind:e.kind,structuralScreen:e.screen,
   evidenceOrder:e.relative.relation,blockers:[...e.blockers],sourceRootRefs:[...a.observedRootRefs],targetRootRefs:[...b.observedRootRefs],
   effectiveRoute:null,actualOrder:null,actualAction:null,capacity:null,demand:null,gain:null};
 });
 const expected=actors.flatMap(a=>actors.filter(b=>a!==b&&elementRelation(a.element,b.element).direction==='left-to-right').map(b=>a.id+'>'+b.id));
 if(actions.length!==expected.length||new Set(actions.map(a=>a.id)).size!==actions.length||actions.some(a=>!expected.includes(a.id)))return fail('action-inventory');
 const sharedRootReferences=unique(actors.flatMap(a=>a.observedRootRefs)).map(rootId=>({rootId,actorIds:actors.filter(a=>a.observedRootRefs.includes(rootId)).map(a=>a.id)})).filter(r=>r.actorIds.length>1);
 return {...base(),status:completeHour?'diagnostic':'partial',reason:null,completeHour,actors,actions,sharedRootReferences,quantitativePremises:[],
  blockedTranslations:['root-observed-to-positive-effective-capacity','root-not-observed-to-zero-capacity','evidence-dominance-to-magnitude-order','structural-screen-to-active-route','strength-index-to-action-capacity','generation-relation-to-transfer-gain','control-relation-to-demand'],
  limitations:['visible-action-inventory-only','shared-references-not-conserved-resources','no-calibrated-quantity-bridge','partial-chart-not-completed']};
}
// Explicit model counterexample: even if a shared donor is assumed
// individually no weaker than two receivers, joint adequacy may vary.
// The observations are references for the hypothetical question ONLY.
export function contrastSharedDonor(audit,sourceId,actionIds){
 const empty=reason=>({...base(),status:'unavailable',reason,assumptions:null,conditional:null});
 if(audit?.version!=='force-identification-boundary-v1'||audit.status!=='diagnostic'||audit.decisionAuthority!==false||audit.actualSufficiency!==null||audit.quantitativePremises?.length!==0||
 !Array.isArray(actionIds)||actionIds.length!==2||new Set(actionIds).size!==2)return empty('scope');
 const rows=actionIds.map(id=>audit.actions.find(a=>a.id===id));
 if(rows.some(a=>!a||a.from!==sourceId||a.actualAction!==null||a.actualOrder!==null||a.effectiveRoute!==null)||rows[0].to===rows[1].to)return empty('action-binding');
 const assumptions={supplies:[{id:'supply',sign:'positive'}],demands:[{id:'demand-1',sign:'positive'},{id:'demand-2',sign:'positive'}],
  orders:[{lower:'demand-1',upper:'supply'},{lower:'demand-2',upper:'supply'}],
  routes:[{from:'supply',to:'demand-1',available:true},{from:'supply',to:'demand-2',available:true}]};
 const conditional=reviewJointOrderedResourceSufficiency(assumptions);
 return {...base(),status:'diagnostic',reason:null,sourceId,actionIds:[...actionIds],assumptionBasis:'explicit-countermodel-not-inferred-from-chart',assumptions,conditional};
}
