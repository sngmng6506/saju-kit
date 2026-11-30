// H6-D: replay source arguments on surviving literal evidence, not assumed effects.
import {reviewElementRetentionVariants} from './effective-element-view.mjs';
import {reviewStemTransformation} from './stem-transformation-review.mjs';
import {reviewSixHarmonyTransformation} from './six-harmony-transformation.mjs';
import {reviewBranchGroupTransformation} from './branch-group-transformation.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {elementRelation} from '../../src/core/elements.js';
const version='transformation-evidence-replay-v1';
const supports=r=>r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';
const controls=r=>r.type==='control'&&r.direction==='left-to-right';
const generates=r=>r.type==='generate'&&r.direction==='left-to-right';
const structural=new Set(['adjacent','flanking-competition','clash-contact','competing-target','shared-target','complete-members','cardinal-half','noncardinal-pair','seasonal-pair','clash','other-disruption','overlap']);
const key=(...p)=>JSON.stringify(p);
function facts(row,family,view){
 const t=row.target,o=row.observations,originalDay=view.reference.originalDayMaster.element;
 const stems=view.slots.filter(s=>s.layer==='stem'),literal=stems.filter(s=>s.literalIdentityAvailable);
 const hidden=view.hiddenInventory.filter(h=>h.accessUnderAssumption==='retained');
 const month=hidden.find(h=>h.position==='month'&&h.role==='principal');
 const roots=hidden.filter(h=>h.element===t&&h.role!=='residual');
 const external=family==='stem'?literal.filter(s=>!row.positions.includes(s.position)):literal;
 const original=family==='six'?o.originalHiddenReview:o.originalHidden;
 const baselineIds=new Set(row.argumentInput.evidence.map(e=>e.propositionId));
 const hasAllocated=view.slots.some(s=>s.assignment!==null);
 const litStem=(pred,domain=literal)=>domain.filter(pred).map(s=>s.id);
 const litRoot=pred=>hidden.filter(pred).map(h=>h.id);
 const result=(ids,unknown=false)=>({state:ids.length?'observed':unknown?'unresolved':'not-observed',witnessIds:ids});
 const stemUnknown=(domain=stems)=>domain.some(s=>!s.literalIdentityAvailable);
 const originalProjection=()=>litRoot(h=>original?.some(x=>x.position===h.position&&x.stem===h.stem&&x.role===h.role)&&literal.some(s=>s.character===h.stem));
 const monthPredicate=fn=>month?result(fn(elementRelation(month.element,t))?[month.id]:[]):result([],true);
 return row.argumentInput.propositions.filter(p=>p.level==='observation').map(p=>{
  const id=p.id;let r;
  if(structural.has(id))r={state:baselineIds.has(id)?'observed':'not-observed',witnessIds:baselineIds.has(id)?['original-structure:'+row.id+':'+id]:[]};
  else switch(id){
   case 'month-support':r=monthPredicate(supports);break;
   case 'direct-month-target':r=monthPredicate(x=>x.type==='same');break;
   case 'target-root':case 'substantial-root':r=result(roots.map(h=>h.id),view.hiddenInventory.some(h=>h.accessUnderAssumption==='masked'&&h.element===t&&h.role!=='residual'));break;
   case 'local-target-root':r=result(roots.filter(h=>row.positions.includes(h.position)).map(h=>h.id),view.hiddenInventory.some(h=>row.positions.includes(h.position)&&h.accessUnderAssumption==='masked'&&h.element===t&&h.role!=='residual'));break;
   case 'target-projection':case 'visible-target':r=result(litStem(s=>s.element===t),stemUnknown());break;
   case 'target-controller':case 'controller':r=result(litStem(s=>controls(elementRelation(s.element,t)),external),stemUnknown(stems.filter(s=>family!=='stem'||!row.positions.includes(s.position))));break;
   case 'original-day-root':r=result(originalDay===t?[]:litRoot(h=>h.element===originalDay),originalDay!==t&&view.hiddenInventory.some(h=>h.element===originalDay&&h.accessUnderAssumption==='masked'));break;
   case 'original-day-support':r=result(originalDay===t?[]:litStem(s=>supports(elementRelation(s.element,originalDay)),external),originalDay!==t&&stemUnknown(stems.filter(s=>!row.positions.includes(s.position))));break;
   case 'limited-target-context':r=!view.reference.originalDayMaster||!month||hasAllocated?result([],true):result(!supports(elementRelation(month.element,t))&&!roots.length?['original-complete-context']:[]);break;
   case 'intervening-obstruction':{
    // Original contacts are not recomputed from a fabricated pair identity.
    const order=['year','month','day','hour'],lo=order.indexOf(row.positions[0]),hi=order.indexOf(row.positions.at(-1));
    const affected=stems.some(s=>order.indexOf(s.position)>=lo&&order.indexOf(s.position)<=hi&&!s.literalIdentityAvailable);
    r=affected?result([],true):result(baselineIds.has(id)?['original-interference:'+row.id]:[]);break;
   }
   case 'original-projection':case 'original-projected':r=result(originalProjection(),stemUnknown()||view.hiddenInventory.some(h=>h.accessUnderAssumption==='masked'&&original?.some(x=>x.position===h.position&&x.stem===h.stem)));break;
   case 'visible-generating-fire':r=result(litStem(s=>generates(elementRelation(s.element,t))),stemUnknown());break;
   case 'both-water-stems':{
    const ids=litStem(s=>['임','계'].includes(s.character));
    r=result(['임','계'].every(c=>literal.some(s=>s.character===c))?ids:[],stemUnknown());break;
   }
   default:throw Error('unmapped observation '+family+':'+id);
  }
  return {id,originalObserved:baselineIds.has(id),...r,
   structuralOnly:structural.has(id),effectConfirmed:null};
 });
}
function replay(row,family,view){
 const input=row.argumentInput,observations=facts(row,family,view);
 const evidence=observations.filter(o=>o.state==='observed').map(o=>{
  const old=input.evidence.find(e=>e.propositionId===o.id);
  return old??{id:'fact:'+o.id,propositionId:o.id,sign:'for',applicability:o.id==='limited-target-context'?'complete-only':'observed',refs:[{owner:'literal-overlay-observation',id:row.id,field:o.id}]};
 });
 const proof=evaluateArguments({...input,evidence});
 if(proof.status!==row.proof.status)throw Error('replay scope mismatch');
 const ruleChanges=proof.ruleResults.map(r=>({id:r.id,original:row.proof.ruleResults.find(x=>x.id===r.id).status,replayed:r.status})).filter(r=>r.original!==r.replayed);
 const judgmentChanges=proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>({id:j.id,original:row.proof.judgments.find(x=>x.id===j.id).state,replayed:j.state})).filter(j=>j.original!==j.replayed);
 const selected=view.assumedCandidateIds.includes(row.id);
 const lost=observations.filter(o=>o.originalObserved&&o.state!=='observed').map(o=>o.id);
 const gained=observations.filter(o=>!o.originalObserved&&o.state==='observed').map(o=>o.id);
 // Newly allocated contacts cannot assert original formation premises.
 const anonymousTargetContacts=view.allocatedBranchContacts.filter(h=>h.element===row.target).map(h=>({id:h.id,candidateId:h.candidateId,kind:'branch'}));
 const allocatedTargetStems=view.slots.filter(s=>s.layer==='stem'&&s.assignment&&s.element===row.target).map(s=>({id:s.id,candidateId:s.assignment.candidateId,kind:'stem'}));
 const projectedOnly=[...anonymousTargetContacts,...allocatedTargetStems];
 return {candidateId:row.id,family,selected,observations,proof,ruleChanges,judgmentChanges,lostOriginalFacts:lost,newLiteralFacts:gained,projectedOnlyContacts:projectedOnly,
  selfGeneratedContacts:projectedOnly.filter(x=>x.candidateId===row.id),
  selfSupportRisk:selected&&lost.length>0, // review flag, not a contradiction or rejection
  consistencyConfirmed:null,transformation:null,selectionAuthority:false};
}
export function reviewTransformationEvidenceReplay(saju,options={}){
 const model=reviewElementRetentionVariants(saju,options);
 const rows=[...reviewStemTransformation(saju,{includeArgumentInput:true}).candidates.map(r=>[r,'stem']),
 ...reviewSixHarmonyTransformation(saju,{includeArgumentInput:true}).candidates.map(r=>[r,'six']),
 ...reviewBranchGroupTransformation(saju,{includeArgumentInput:true}).candidates.map(r=>[r,'group'])];
 const baseline=rows.map(([r,f])=>replay(r,f,model.baseline));
 if(baseline.some(r=>r.ruleChanges.length||r.judgmentChanges.length||r.lostOriginalFacts.length||r.newLiteralFacts.length))throw Error('original argument replay mismatch');
 const groups=model.groups?.map(g=>({scenarioId:g.scenarioId,variants:g.variants.map(v=>({variantId:v.variantId,retentionBySlot:v.retentionBySlot,
  candidates:rows.map(([r,f])=>replay(r,f,v.view)),reviewObligations:v.view.reviewObligations,confirmed:false}))}))??null;
 return {version,status:model.status,completeHour:model.completeHour,scenarioCount:model.scenarioCount,variantCount:model.variantCount,enumerationComplete:model.enumerationComplete,
 baseline,groups,selectedScenario:null,selectionAuthority:false,limitations:['literal-evidence-survival-only','structural-membership-frozen','stem-action-proof-not-replayed','no-fixed-point','no-effect-confirmation']};
}
