// H6-C: isolate retention assumptions from allocation and interpretation.
import {reviewElementRetentionVariants} from './effective-element-view.mjs';
import {summarizeTransformationView,compareTransformationViews} from './transformation-interpretation.mjs';
const key=x=>JSON.stringify(x);
const sorted=xs=>[...xs].sort();
function summarizeSet(rows,select){
 const sets=rows.map(r=>new Set(select(r)));
 const possible=sorted(new Set(sets.flatMap(s=>[...s])));
 const common=possible.filter(x=>sets.every(s=>s.has(x)));
 return {common,possible,assumptionSensitive:possible.filter(x=>!common.includes(x))};
}
function stateSet(rows,select){
 const states=[...new Map(rows.map(r=>{const v=select(r);return [key(v),v]})).values()];
 return {states,invariant:states.length===1};
}
function sensitivity(variants){
 return {
  dayRootContacts:summarizeSet(variants,r=>r.interpretation.strength.dayRootContacts.map(x=>x.id)),
  literalHiddenOccurrences:summarizeSet(variants,r=>r.interpretation.pattern.hiddenRoles.map(x=>x.id)),
  monthPrincipal:stateSet(variants,r=>r.interpretation.pattern.month.literalPrincipal),
  mediationPresence:summarizeSet(variants,r=>r.interpretation.usefulElement.mediation.filter(x=>x.allPresent).map(x=>x.id)),
  balanceAvailability:['strong','weak'].map(direction=>({
   assumedDirection:direction,
   // Membership is element-role logic; available contacts are a separate question.
   membership:summarizeSet(variants,r=>r.interpretation.usefulElement.balance.find(b=>b.assumedDirection===direction).candidates.map(c=>c.element)),
   observedContactElements:summarizeSet(variants,r=>r.interpretation.usefulElement.balance.find(b=>b.assumedDirection===direction).candidates.filter(c=>c.visibleSlots.length||c.literalHiddenIds.length||c.anonymousContactIds.length).map(c=>c.element))
  })),
  direction:null,selectedPattern:null,selectedElement:null,selectionAuthority:false
 };
}
export function reviewRetentionSensitivity(saju,options={}){
 const variants=reviewElementRetentionVariants(saju,options),baseline=summarizeTransformationView(variants.baseline);
 const groups=variants.groups?.map(g=>{
  const rows=g.variants.map(v=>{
   const interpretation=summarizeTransformationView(v.view);
   return {variantId:v.variantId,retentionBySlot:v.retentionBySlot,interpretation,
    changes:compareTransformationViews(baseline,interpretation),reviewObligations:v.view.reviewObligations,
    confirmed:false,selectionAuthority:false};
  });
  return {scenarioId:g.scenarioId,assumedCandidateIds:g.assumedCandidateIds,assignedBranchSlots:g.assignedBranchSlots,
   variantCount:rows.length,variants:rows,sensitivity:sensitivity(rows),selectedVariant:null};
 })??null;
 return {version:'retention-sensitivity-research-v1',status:variants.status,completeHour:variants.completeHour,baseline,groups,
  scenarioCount:variants.scenarioCount,variantCount:variants.variantCount,requiredVariants:variants.requiredVariants,
  enumerationComplete:variants.enumerationComplete,retentionModel:variants,
  selectedScenario:null,selectedVariant:null,selectionAuthority:false,limitations:['within-allocation-only','invariance-relative-to-enumerated-assumptions','retention-not-validated','no-effective-force','no-final-interpretation']};
}
