import {buildTraditionalJudgment,TRADITIONAL_JUDGMENT_VERSION} from './traditional-judgment-v11.js';
import {synthesize} from './traditional-judgment-v11-2.js';
import {projectFoodRoleTransitions} from './food-role-transition-v1.js';
import {projectFoodPlacementObjectives} from './food-placement-objective-v1.js';
import {stemInfo} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const FUNCTIONAL_JUDGMENT_VERSION='traditional-judgment-v11.3-preview';
const key=x=>JSON.stringify([x.ruleId,x.witnessId]);
const unique=xs=>[...new Set(xs)].sort();
const clean=s=>['supported','unresolved'].includes(s);
const live=s=>s!=='opposed';
// Purpose-specific judgments; no promotion of upstream effective-force values.
export function analyzeFunctionalJudgment(input){
 return buildFunctionalJudgment(input).result;
}
export function buildFunctionalJudgment(input,{captureMethods=false,captureCompound=false}={}){
 if(!input||input.policy!==FUNCTIONAL_JUDGMENT_VERSION)throw new SajuError('pattern-policy','역할 해석 정책을 명시해야 합니다.');
 const {pattern,judgment:base,methodEvidence}=buildTraditionalJudgment({...input,policy:TRADITIONAL_JUDGMENT_VERSION},{captureMethods});
 const header={version:FUNCTIONAL_JUDGMENT_VERSION,status:base.status,judgmentType:base.judgmentType,completeHour:base.completeHour,empiricallyValidated:false,independentlyValidated:false,specialPatternsAssessed:false,ordinaryClassification:base.ordinaryClassification};
 if(!base.methods)return {routes:[],...(captureCompound?{compoundEvidence:pattern}:{}),...(captureMethods?{methodEvidence}:{}),result:{...header,judgment:null,roles:[],tenGods:[],baseline:null}};
 const baseline=synthesize(base,stemInfo(input.saju.pillars.day.stem).element);
 const m=pattern.efficacyReview.mechanismReview,actors=new Map(m.roleCapacity.occurrences.map(a=>[a.id,a]));
 const transitions=pattern.reviews.some(q=>q.family==='food'&&q.status!=='out-of-scope')?projectFoodRoleTransitions(pattern).rows:[];
 const placements=pattern.reviews.some(q=>q.family==='food'&&q.status!=='out-of-scope')?projectFoodPlacementObjectives(pattern).rows:[];
 const roleRows=[],readings=[];
 function add(c,actorId,stance,purpose,reference){
  if(!actors.has(actorId)||actors.get(actorId).dayReference)return;
  roleRows.push({candidateId:c.candidateId,actorId,stance,purpose,reference});
 }
 for(const c of base.candidateReadings){
  const ts=transitions.filter(t=>t.candidateId===c.candidateId),ps=placements.filter(t=>t.candidateId===c.candidateId);
  const objectives=m.candidates.find(x=>x.candidateId===c.candidateId)?.rolePriority?.objectiveReview?.objectives??[];
  const contexts=m.candidates.find(x=>x.candidateId===c.candidateId)?.rolePriority?.contexts??[];
  const damages=c.damage.filter(d=>live(d.structuralState));
  const usableTransitions=ts.filter(t=>clean(t.threat.status)&&t.wealthScope.visibleState==='not-observed'&&!t.competingObjectives[0].alternatives.some(a=>live(a.status)));
  const regs=objectives.filter(o=>o.objective==='excess-resource-moderation'&&clean(o.conditionalStatus)&&objectives.some(d=>d.objective==='required-resource-injury'&&key(d.route)===key(o.route)&&d.conditionalStatus==='opposed')&&contexts.some(x=>x.reviewFirst==='resource-excess-assessment'&&x.references.some(r=>key(r)===key(o.route)))).flatMap(o=>c.regulation.filter(r=>clean(r.structuralState)&&o.relatedRoutes.some(a=>key(a)===key(r))).map(r=>({objective:o,route:r})));
  let reading=c.reading,reason=c.readingBasis,preferred=[],selectedThreats=new Set();
  const eligible=base.completeHour&&c.reading!=='partial'&&damages.length>0&&damages.every(d=>clean(d.structuralState));
  if(eligible&&base.dayStrength!=='strong'&&c.support.every(r=>!live(r.structuralState))&&damages.every(d=>usableTransitions.some(t=>key(t.threat)===key(d)))){
   reading='transition-favored';reason='food-use-alternative-with-exposed-killing-resource-and-no-exposed-wealth';
   for(const t of usableTransitions){selectedThreats.add(key(t.threat));preferred.push({actorId:t.resourceId,purpose:'killing-resource-mediation',reference:t.id});}
  }else if(eligible&&regs.length&&damages.every(d=>regs.some(t=>key(t.objective.route)===key(d)))){
   reading='regulation-favored';reason='strong-day-resource-moderation-review-over-weak-day-injury';
   for(const t of regs){selectedThreats.add(key(t.objective.route));preferred.push({actorId:t.route.roles.helper.id,purpose:'moderate-excess-resource',reference:key(t.route)});}
  }else if(base.completeHour&&c.reading==='formation-favored'&&ps.length){
   reading=ps.every(p=>p.placement.clauseMatch&&clean(p.support.status))?'positioned-formation-favored':'formation-with-pressure-review';
   reason=reading==='positioned-formation-favored'?'directed-food-placement-clause-matched':'wealth-killing-pressure-without-uniform-placement-exception';
  }
  for(const a of c.patternAnchors)add(c,a.id,'pattern-anchor','monthly-pattern-origin',a.id);
  for(const a of c.elementReading.positive)add(c,a.actorId,'support','pattern-support-or-rescue',key(a));
  for(const a of c.elementReading.negative)add(c,a.actorId,selectedThreats.has(key(a))?'tradeoff':'adverse','pattern-damage',key(a));
  for(const r of c.regulation.filter(r=>clean(r.structuralState)))if(r.roles.helper)add(c,r.roles.helper.id,'conditional','regulation-candidate',key(r));
  for(const t of ts){add(c,t.resourceId,'conditional','killing-resource-mediation',t.id);add(c,t.killingId,'conditional','killing-resource-mediation-source',t.id);}
  for(const p of ps){add(c,p.foodId,'conditional',p.placement.clauseMatch?'positioned-food-control':'food-control',p.id);add(c,p.wealthId,'conditional','wealth-killing-pressure',p.id);add(c,p.killingId,'conditional','killing-pressure',p.id);}
  for(const a of preferred)add(c,a.actorId,'preferred',a.purpose,a.reference);
  readings.push({candidateId:c.candidateId,family:c.family,reading,reason,preferredRoles:preferred,alternatives:{transitions:ts.map(t=>({id:t.id,source:t.source,resourceId:t.resourceId,killingId:t.killingId,foodId:t.foodId,wealthScope:t.wealthScope,requirements:t.requirements,competingObjectives:t.competingObjectives})),placements:ps.map(p=>({id:p.id,source:p.exceptionObjective.source,foodId:p.foodId,wealthId:p.wealthId,killingId:p.killingId,applicability:p.exceptionObjective.applicability,requirements:p.exceptionObjective.requirements})),regulation:regs.map(x=>({source:x.objective.source,route:x.route,requirements:x.objective.unresolvedRequirements}))}});
 }
 const chosen=readings.filter(c=>base.primary?.candidateIds.includes(c.candidateId));
 const uniform=chosen.length&&chosen.every(c=>c.reading===chosen[0].reading);
 const reading=base.primary?(uniform?chosen[0].reading:'mixed'):null;
 const preferred=uniform&&['transition-favored','regulation-favored'].includes(reading)?chosen.flatMap(c=>c.preferredRoles.map(a=>({...a,candidateId:c.candidateId}))):[];
 const elements=unique(preferred.map(x=>actors.get(x.actorId).element));
 const ids=unique(preferred.map(x=>x.actorId));
 const primaryIds=base.primary?.candidateIds??[];
 const active=roleRows.filter(x=>!base.primary||primaryIds.includes(x.candidateId));
 const nonPreferredAdverse=active.filter(a=>a.stance==='adverse'&&elements.includes(actors.get(a.actorId).element));
 const useful=preferred.length?{status:elements.length===1&&!nonPreferredAdverse.length?'preferred':'unresolved',method:'pattern-functional',element:elements.length===1&&!nonPreferredAdverse.length?elements[0]:null,reason:'purpose-specific-alternative',candidateElements:elements,matchingClimateStems:elements.length===1?baseline.methodContext.climateBaselineStems.filter(s=>stemInfo(s).element===elements[0]):[]}:baseline.useful;
 const assistant=preferred.length?{preferredActorId:useful.element&&ids.length===1?ids[0]:null,candidates:preferred}:baseline.assistant;
 if(!preferred.length&&assistant.preferredActorId)for(const a of assistant.candidates){
  const c=readings.find(x=>x.candidateId===a.candidateId);if(c&&a.actorId===assistant.preferredActorId)add(c,a.actorId,'preferred','pattern-assistant',key(a));
 }
 const roles=[...actors.values()].filter(a=>!a.dayReference).map(a=>{
  const evidence=roleRows.filter(x=>x.actorId===a.id),primaryEvidence=evidence.filter(x=>primaryIds.includes(x.candidateId));
  const ss=new Set(primaryEvidence.map(x=>x.stance));
  const stance=!base.completeHour?'partial':!base.primary?'alternative-only':ss.has('adverse')&&(ss.has('preferred')||ss.has('support')||ss.has('pattern-anchor'))?'mixed':ss.has('preferred')?'preferred':ss.has('tradeoff')?'tradeoff':ss.has('adverse')?'adverse':ss.has('support')?'support':ss.has('pattern-anchor')?'pattern-anchor':ss.has('conditional')?'conditional':'unassigned';
  return {id:a.id,stem:a.layer==='visible'?input.saju.pillars[a.position].stem:a.id.split(':').at(-1),tenGod:a.tenGod,element:a.element,position:a.position,layer:a.layer,stance,evidence};
 });
 const tenGods=m.roleCapacity.tenGods.map(g=>({tenGod:g.tenGod,actorIds:[...g.visibleIds,...g.hiddenIds],stances:unique(roles.filter(a=>a.tenGod===g.tenGod).map(a=>a.stance))}));
 return {routes:base.candidateReadings,...(captureCompound?{compoundEvidence:pattern}:{}),...(captureMethods?{methodEvidence}:{}),result:{...header,judgment:{primary:base.primary?{family:base.primary.family,candidateIds:primaryIds,reading,grounds:base.primary.grounds}:null,useful,assistant,patternAnchors:baseline.patternUse.anchors,favorableElements:preferred.length?[]:baseline.favorableElements,unfavorableElements:preferred.length?[]:baseline.unfavorableElements,mixedElements:unique([...baseline.mixedElements,...(preferred.length?active.filter(a=>a.stance==='tradeoff').map(a=>actors.get(a.actorId).element):[])]),candidateReadings:readings,dayStrength:base.dayStrength,methods:base.methods,notes:[...baseline.notes,'functional-preference-is-conventional-not-effective','ordinary-chart-assumed']},roles,tenGods,baseline:{primary:base.primary,synthesis:baseline}}};
}
