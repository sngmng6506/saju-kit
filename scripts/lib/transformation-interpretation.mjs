// H6-A: compare hypothesis inputs, never rerun natal policies on invented pillars.
import {reviewEffectiveElementViews} from './effective-element-view.mjs';
import {elementRelation} from '../../src/core/elements.js';
import {tenGodForStem} from '../../src/core/natal.js';
export const TRANSFORMATION_INTERPRETATION_VERSION='transformation-interpretation-research-v1';
const elements=['wood','fire','earth','metal','water'];
const categories=['peer','resource','output','wealth','officer'];
const category=(day,e)=>{
 const r=elementRelation(day,e);
 return r.type==='same'?'peer':r.type==='generate'?(r.direction==='left-to-right'?'output':'resource'):(r.direction==='left-to-right'?'wealth':'officer');
};
const key=(...p)=>JSON.stringify(p);
const group=(items,f)=>Object.fromEntries(categories.map(c=>[c,items.filter(x=>f(x)===c)]));
const unique=xs=>[...new Set(xs)].sort();
const diff=(a,b)=>({lost:a.filter(x=>!b.includes(x)),added:b.filter(x=>!a.includes(x))});
export function summarizeTransformationView(view){
 const ref=view.reference,day=ref.hypotheticalDayElement,dayStem=ref.originalDayMaster.stem;
 const ordinary=ref.ordinaryDayReferenceUsable;
 const stemSlots=view.slots.filter(s=>s.layer==='stem'&&s.position!=='day');
 const hidden=view.hiddenInventory.filter(h=>h.accessUnderAssumption==='retained');
 const anonymous=view.allocatedBranchContacts;
 const stemRoles=stemSlots.map(s=>({id:s.id,element:s.element,category:category(day,s.element),
  tenGod:ordinary&&s.literalIdentityAvailable?tenGodForStem(dayStem,s.character):null,
  identityResolved:s.literalIdentityAvailable,rootContacts:view.rootContacts.filter(r=>r.stemSlot===s.id).map(r=>r.id)}));
 const hiddenRoles=hidden.map(h=>({id:h.id,position:h.position,element:h.element,role:h.role,category:category(day,h.element),tenGod:ordinary?tenGodForStem(dayStem,h.stem):null}));
 const anonymousRoles=anonymous.map(h=>({id:h.id,position:h.position,element:h.element,category:category(day,h.element),tenGod:null,role:null}));
 const monthSlot=view.slots.find(s=>s.id==='branch:month');
 const monthPrincipal=hiddenRoles.find(h=>h.position==='month'&&h.role==='principal')??null;
 const month={originalBranch:ref.originalMonthBranch,projectedElement:monthSlot.element,
  projectedCategory:category(day,monthSlot.element),literalPrincipal:monthPrincipal,
  monthCommand:null,familyHypothesis:null,ordinaryPatternReferenceUsable:ordinary&&!ref.monthBranchAllocated};
 const roles={stem:group(stemRoles,r=>r.category),hidden:group(hiddenRoles,r=>r.category),anonymous:group(anonymousRoles,r=>r.category)};
 const dayContacts=view.rootContacts.filter(r=>r.stemSlot==='stem:day');
 const profiles=elements.map(element=>({element,category:category(day,element),visibleSlots:stemRoles.filter(s=>s.element===element).map(s=>s.id),
  literalHiddenIds:hiddenRoles.filter(h=>h.element===element).map(h=>h.id),
  anonymousContactIds:anonymousRoles.filter(h=>h.element===element).map(h=>h.id)}));
 // Both ordinary balance branches are conditional. No inferred direction or ranking.
 const balance=['strong','weak'].map(assumedDirection=>({assumedDirection,
  candidates:profiles.filter(p=>(assumedDirection==='strong'?['output','wealth','officer']:['resource','peer']).includes(p.category)),
  selectedElement:null,ranking:null,ordinaryChartAssumption:true,applicabilityConfirmed:null}));
 const present=profiles.filter(p=>p.visibleSlots.length||p.literalHiddenIds.length||p.anonymousContactIds.length).map(p=>p.element);
 // Pair endpoints and mediator must have distinct elements. Presence is not efficacy.
 const mediation=elements.flatMap(from=>elements.filter(to=>{const r=elementRelation(from,to);return r.type==='control'&&r.direction==='left-to-right';}).flatMap(to=>elements.filter(via=>{
  const a=elementRelation(from,via),b=elementRelation(via,to);
  return a.type==='generate'&&a.direction==='left-to-right'&&b.type==='generate'&&b.direction==='left-to-right';
 }).map(via=>({id:key(from,via,to),from,via,to,allPresent:[from,via,to].every(e=>present.includes(e)),effective:null}))));
 return {reference:{dayElement:day,ordinaryDayReferenceUsable:ordinary,dayStemAllocated:ref.dayStemAllocated,monthBranchAllocated:ref.monthBranchAllocated},
  strength:{roles,dayRootContacts:dayContacts,monthCategory:month.projectedCategory,direction:null,score:null},
  pattern:{month,visibleRoles:stemRoles,hiddenRoles,anonymousRoles,selectedPattern:null,formed:null,broken:null,rescued:null},
  usefulElement:{profiles,balance,mediation,climate:{status:'not-recomputed',reason:'original-season-and-exact-stem-policy-required'},remedy:{status:'not-recomputed',reason:'effective-mechanism-policy-required'},selectedElement:null,ranking:null},
  selectionAuthority:false};
}
export function compareTransformationViews(before,after){
 const roles=(v)=>[...v.pattern.visibleRoles,...v.pattern.hiddenRoles,...v.pattern.anonymousRoles];
 const a=new Map(roles(before).map(r=>[r.id,r])),b=new Map(roles(after).map(r=>[r.id,r]));
 const changed=[...a.keys()].filter(id=>b.has(id)&&(a.get(id).category!==b.get(id).category||a.get(id).tenGod!==b.get(id).tenGod)).map(id=>({id,before:{category:a.get(id).category,tenGod:a.get(id).tenGod},after:{category:b.get(id).category,tenGod:b.get(id).tenGod}}));
 const balance=before.usefulElement.balance.map(q=>{
  const next=after.usefulElement.balance.find(x=>x.assumedDirection===q.assumedDirection);
  return {assumedDirection:q.assumedDirection,...diff(q.candidates.map(x=>x.element),next.candidates.map(x=>x.element))};
 });
 return {roleOccurrences:diff([...a.keys()],[...b.keys()]),changedRoles:changed,
  dayRootContacts:diff(before.strength.dayRootContacts.map(r=>r.id),after.strength.dayRootContacts.map(r=>r.id)),
  monthCategoryChanged:before.strength.monthCategory!==after.strength.monthCategory,
  literalMonthPrincipalLost:before.pattern.month.literalPrincipal!==null&&after.pattern.month.literalPrincipal===null,
  balanceMembership:balance,mediationPresence:diff(before.usefulElement.mediation.filter(x=>x.allPresent).map(x=>x.id),after.usefulElement.mediation.filter(x=>x.allPresent).map(x=>x.id))};
}
export function reviewTransformationInterpretation(saju,options={}){
 const views=reviewEffectiveElementViews(saju,options),baseline=summarizeTransformationView(views.baseline);
 const scenarios=views.scenarios?.map(v=>{
  const interpretation=summarizeTransformationView(v);
  return {scenarioId:v.scenarioId,assumedCandidateIds:v.assumedCandidateIds.slice(),interpretation,changes:compareTransformationViews(baseline,interpretation),
   reviewObligations:v.reviewObligations,confirmed:false,selectionAuthority:false};
 })??null;
 return {version:TRANSFORMATION_INTERPRETATION_VERSION,status:views.status,completeHour:views.completeHour,baseline,scenarios,scenarioCount:views.scenarioCount,
  allocationComplete:views.allocationComplete,views,selectedScenario:null,selectionAuthority:false,limitations:['structural-sensitivity-only','no-ordinary-policy-on-overlay','no-strength-direction','no-final-pattern-or-useful-element','no-verified-transformation']};
}
