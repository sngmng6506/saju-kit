// H5: hypothetical element overlay, not a replacement chart or effective force.
import {reviewJointTransformation} from './joint-transformation.mjs';
import {transformationInventory} from './transformation-inventory.mjs';
import {branchElement,elementRelation,stemInfo} from '../../src/core/elements.js';
export const EFFECTIVE_ELEMENT_VIEW_VERSION='effective-element-view-research-v1';
const order=['year','month','day','hour'],elements=['wood','fire','earth','metal','water'];
const count=slots=>Object.fromEntries(elements.map(e=>[e,slots.filter(s=>s.element===e).length]));
const delta=(before,after)=>Object.fromEntries(elements.map(e=>[e,after[e]-before[e]]));
const copy=x=>JSON.parse(JSON.stringify(x));
const key=(...parts)=>JSON.stringify(parts);
function originalSnapshot(inventory){
 const pillars=Object.fromEntries(order.map(p=>[p,inventory.pillars[p]===null?null:{
  stem:inventory.pillars[p].stem,branch:inventory.pillars[p].branch,text:inventory.pillars[p].text}]));
 const slots=order.flatMap(position=>{
  const p=pillars[position];if(p===null)return [];
  return [{id:'stem:'+position,layer:'stem',position,character:p.stem,element:stemInfo(p.stem).element},
   {id:'branch:'+position,layer:'branch',position,character:p.branch,element:branchElement(p.branch)}];
 });
 const hidden=inventory.hidden.map(h=>({...h,id:key('hidden',h.position,h.stem,h.role)}));
 return {pillars,slots,hidden,dayMaster:{stem:pillars.day.stem,...stemInfo(pillars.day.stem)},monthBranch:pillars.month.branch};
}
function pairRelations(slots){
 return slots.flatMap((a,i)=>slots.slice(i+1).map(b=>({id:key(a.id,b.id),left:a.id,right:b.id,relation:elementRelation(a.element,b.element)})));
}
function contacts(stems,roots){
 return stems.flatMap(s=>roots.filter(r=>r.element===s.element).map(r=>{
  const match=s.literalIdentityAvailable&&r.kind==='original-hidden'&&s.character===r.stem?'exact-stem':'same-element';
  return {id:key(s.id,r.id,s.element,match),stemSlot:s.id,rootId:r.id,branchSlot:r.branchSlot,element:s.element,match,
   rootKind:r.kind,role:r.role,hypothetical:s.assignment!==null||r.kind==='allocated-element-contact'};
 }));
}
function makeView(original,scenario,retention=null){
 const assignments=new Map(scenario.assignments.map(a=>[a.slot,a]));
 if(assignments.size!==scenario.assignments.length)throw Error('duplicate overlay slot');
 const slots=original.slots.map(s=>{
  const a=assignments.get(s.id);
  return {...s,originalElement:s.element,element:a?.target??s.element,assignment:a?{candidateId:a.candidateId,target:a.target}:null,
   literalIdentityAvailable:!a,projectedStem:null,projectedBranch:null};
 });
 if(slots.filter(s=>s.assignment!==null).length!==assignments.size)throw Error('unknown overlay slot');
 const roots=original.hidden.map(h=>({...h,branchSlot:'branch:'+h.position,kind:'original-hidden',
  accessUnderAssumption:(()=>{const slot='branch:'+h.position,a=assignments.get(slot);if(!a)return 'retained';const mode=retention?.[slot]??'mask-all';return mode==='retain-all'||(mode==='retain-target'&&h.element===a.target)?'retained':'masked';})()}));
 // Full-slot access mask is a stress-test convention, not literal removal.
 // Never invent a heavenly stem, polarity or hidden-stem role for a target.
 const allocatedContacts=slots.filter(s=>s.layer==='branch'&&s.assignment!==null).map(s=>({
  id:key('allocated-element',s.id,s.assignment.candidateId),branchSlot:s.id,position:s.position,element:s.element,
  kind:'allocated-element-contact',stem:null,role:null,yinYang:null,candidateId:s.assignment.candidateId
 }));
 const accessible=[...roots.filter(r=>r.accessUnderAssumption==='retained'),...allocatedContacts];
 const projectedStems=slots.filter(s=>s.layer==='stem');
 const rootContacts=contacts(projectedStems,accessible);
 const day=slots.find(s=>s.id==='stem:day'),month=slots.find(s=>s.id==='branch:month');
 return {scenarioId:scenario.id,assumedCandidateIds:scenario.assumedCandidateIds.slice(),slots,elementCounts:count(slots),
  hiddenInventory:roots,allocatedBranchContacts:allocatedContacts,rootContacts,
  visibleElementProjections:elements.map(element=>({element,stemSlots:projectedStems.filter(s=>s.element===element).map(s=>s.id)})),
  relations:pairRelations(slots),
  reference:{originalDayMaster:copy(original.dayMaster),hypotheticalDayElement:day.element,dayStemAllocated:day.assignment!==null,
   dayReferenceResolved:day.assignment===null,ordinaryDayReferenceUsable:day.assignment===null,tenGodRecalculation:null,
   originalMonthBranch:original.monthBranch,hypotheticalMonthElement:month.element,monthBranchAllocated:month.assignment!==null,
   monthCommandRecalculation:null},
  selectionAuthority:false,confirmed:false,effectiveForce:null};
}
function compareViews(b,v){
 const baseIds=new Set(b.rootContacts.map(r=>r.id)),viewIds=new Set(v.rootContacts.map(r=>r.id)),originalEdges=new Map(b.relations.map(r=>[r.id,r]));
 return {allocatedSlots:v.slots.filter(s=>s.assignment!==null).map(s=>s.id),
  changedElements:v.slots.filter(s=>s.originalElement!==s.element).map(s=>({slot:s.id,from:s.originalElement,to:s.element})),
  elementCountDelta:delta(b.elementCounts,v.elementCounts),
  maskedHiddenIds:v.hiddenInventory.filter(h=>h.accessUnderAssumption==='masked').map(h=>h.id),
  lostRootContacts:b.rootContacts.filter(r=>!viewIds.has(r.id)),addedRootContacts:v.rootContacts.filter(r=>!baseIds.has(r.id)),
  changedRelations:v.relations.filter(r=>{const q=originalEdges.get(r.id).relation;return q.type!==r.relation.type||q.direction!==r.relation.direction;}).map(r=>({id:r.id,left:r.left,right:r.right,before:originalEdges.get(r.id).relation,after:r.relation}))};
}
function obligations(joint,scenario,view){
 const selected=new Set(scenario.assumedCandidateIds),affected=[];
 for(const edge of joint.edges)for(const d of edge.dependencies)if(selected.has(d.to)){
  affected.push({edgeId:edge.id,kind:d.kind,reviewCandidateId:d.from,allocationCandidateId:d.to,
   affectedSlots:d.slots.slice(),reviewCandidateSelected:selected.has(d.from),resolved:false});
 }
 return {originalContextDependencies:affected,activeDependencyEdgeIds:scenario.activeDependencyEdgeIds.slice(),
  selfAllocatedCandidateIds:[...selected],excludedCandidates:copy(joint.allocation.excluded),
  dayReferenceReviewRequired:view.reference.dayStemAllocated,monthContextReviewRequired:view.reference.monthBranchAllocated,
  newContactsMayRequireReview:selected.size>0,dependenciesExhaustive:false,localHypothesesReevaluated:false,allResolved:false};
}
export function reviewEffectiveElementViews(saju,options={}){
 // Generate internally: caller cannot inject arbitrary assignments or authority.
 const joint=reviewJointTransformation(saju,options),original=originalSnapshot(transformationInventory(saju));
 const base={id:'[]',assumedCandidateIds:[],assignments:[],activeDependencyEdgeIds:[]};
 const baseline=makeView(original,base);
 const scenarios=joint.allocation.complete?joint.allocation.scenarios.map(s=>{
  const view=makeView(original,s);
  return {...view,delta:compareViews(baseline,view),reviewObligations:obligations(joint,s,view)};
 }):null;
 return {version:EFFECTIVE_ELEMENT_VIEW_VERSION,status:joint.allocation.complete?joint.status:'budget-exceeded',completeHour:joint.completeHour,
  assumption:'full-slot-element-overlay-with-hidden-access-mask',countBasis:'one-unit-per-observed-stem-or-branch-slot',original,baseline,
  scenarios,scenarioCount:scenarios?.length??null,allocationComplete:joint.allocation.complete,jointReview:joint,
  selectedScenario:null,transformation:null,effectiveView:null,selectionAuthority:false};
}

// Research-only retention alternatives. Generated internally from the exact
// H4 allocation set. The v1 review above retains its original output.
const RETENTION_MODES=Object.freeze(['mask-all','retain-target','retain-all']);
const MAX_VARIANTS=16384;
export function reviewElementRetentionVariants(saju,{maxScenarios,maxVariants=MAX_VARIANTS}={}){
 if(!Number.isInteger(maxVariants)||maxVariants<1||maxVariants>MAX_VARIANTS)throw RangeError('invalid retention variant budget');
 const joint=reviewJointTransformation(saju,{maxScenarios}),original=originalSnapshot(transformationInventory(saju));
 const baseline=makeView(original,{id:'[]',assumedCandidateIds:[],assignments:[],activeDependencyEdgeIds:[]});
 const specs=joint.allocation.scenarios;
 const required=specs?.reduce((sum,s)=>sum+RETENTION_MODES.length**s.assignments.filter(a=>a.slot.startsWith('branch:')).length,0)??null;
 const status=required===null?'allocation-budget-exceeded':required>maxVariants?'retention-budget-exceeded':joint.status;
 const groups=required===null||required>maxVariants?null:specs.map(s=>{
  const assignedBranches=s.assignments.filter(a=>a.slot.startsWith('branch:')).map(a=>a.slot);
  const variants=[];
  function walk(i,modes){
   if(i<assignedBranches.length){for(const mode of RETENTION_MODES)walk(i+1,{...modes,[assignedBranches[i]]:mode});return;}
   const view=makeView(original,s,modes);
   const variantId=key(s.id,assignedBranches.map(slot=>[slot,modes[slot]]));
   variants.push({variantId,retentionBySlot:modes,view:{...view,delta:compareViews(baseline,view),reviewObligations:obligations(joint,s,view)}});
  }
  walk(0,{});
  return {scenarioId:s.id,assumedCandidateIds:s.assumedCandidateIds.slice(),assignedBranchSlots:assignedBranches,variants};
 });
 return {version:'element-retention-variants-research-v1',status,completeHour:joint.completeHour,original,baseline,groups,
  scenarioCount:joint.allocation.count,requiredVariants:required,variantCount:groups===null?null:required,maxVariants,
  retentionModes:[...RETENTION_MODES],allocationComplete:joint.allocation.complete,enumerationComplete:groups!==null,
  scope:'per-allocated-branch-hidden-access-only',jointReview:joint,selectedVariant:null,selectionAuthority:false};
}
