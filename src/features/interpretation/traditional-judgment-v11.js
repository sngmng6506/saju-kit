import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../features/useful-element/synthesis.js';
import {SajuError} from '../../core/error.js';

export const TRADITIONAL_JUDGMENT_VERSION='traditional-judgment-v11-preview';
const key=x=>JSON.stringify([x.ruleId,x.witnessId]);
const live=x=>x.hypothesis!=='opposed';
const clean=x=>live(x)&&x.hypothesis!=='conflicting';
const unique=xs=>[...new Set(xs)];
// Conventional reading, not an effective-force decision. Pattern-role
// preference is deliberately separate from balance and climate candidates.
function elementReading(reading,support,damage,rescue){
 const positive=[],negative=[];
 const add=(list,route,roles)=>{for(const role of roles){const a=route.roles[role];if(a?.element)list.push({element:a.element,actorId:a.id,ruleId:route.ruleId,witnessId:route.witnessId,role,structuralState:route.structuralState});}};
 const eligible=r=>!['opposed','conflicting'].includes(r.structuralState);
 for(const r of support.filter(eligible))add(positive,r,['helper','controller','wealth']);
 for(const t of rescue)for(const r of t.alternatives.filter(eligible))add(positive,r,['helper']);
 for(const r of damage.filter(r=>r.structuralState!=='opposed'))add(negative,r,['obstacle']);
 const favored=unique(positive.map(x=>x.element)),adverse=unique(negative.map(x=>x.element));
 const mixed=favored.filter(e=>adverse.includes(e));
 const active=reading==='formation-favored'?positive.filter(x=>support.some(r=>key(r)===key(x))):reading==='rescue-favored'?positive.filter(x=>rescue.some(t=>t.alternatives.some(r=>key(r)===key(x)))):[];
 const priority=unique(active.map(x=>x.element)).filter(e=>!mixed.includes(e));
 return {basis:'pattern-route-convention',preferredElement:priority.length===1?priority[0]:null,priorityCandidates:priority,
  favorableCandidates:favored.filter(e=>!mixed.includes(e)),unfavorableCandidates:adverse.filter(e=>!mixed.includes(e)),mixedCandidates:mixed,positive,negative};
}
export function analyzeTraditionalJudgment(input){
 return buildTraditionalJudgment(input).judgment;
}
// Internal composition path for subsequent preview policies.
export function buildTraditionalJudgment(input,{captureMethods=false}={}){
 if(!input||input.policy!==TRADITIONAL_JUDGMENT_VERSION)throw new SajuError('pattern-policy','전통 해석 정책을 명시해야 합니다.');
 const {pattern:r,result:s}=buildSynthesisBundle({saju:input.saju,birthBasis:input.birthBasis,birth:input.birth,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION},{ordinaryPriority:true});
 const d=r.decisionReview,ci=d.conditionalInterpretation;
 const base={version:TRADITIONAL_JUDGMENT_VERSION,judgmentType:'experimental-traditional-policy',empiricallyValidated:false,independentlyValidated:false,completeHour:r.completeHour,specialPatternsAssessed:false,ordinaryClassification:r.ordinaryClassification??null};
 const empty=status=>({...base,status,primary:null,familySelectionReason:null,candidateReadings:[],alternativeCandidateIds:[],dayStrength:null,methods:null});
 if(d.status!=='abstained'||r.integrity?.status!=='consistent'||!['conditional','partial'].includes(ci.status)||!['diagnostic','partial'].includes(s.status))return {pattern:r,...(captureMethods?{methodEvidence:s}:{}),judgment:empty('unavailable')};
 const actors=new Map(r.efficacyReview.mechanismReview.roleCapacity.occurrences.map(a=>[a.id,a]));
 const actor=id=>{const a=actors.get(id);return a?{id:a.id,tenGod:a.tenGod,element:a.element,layer:a.layer}:{id,tenGod:null,element:null,layer:'group-or-other'};};
 const candidateReadings=ci.candidates.filter(c=>['conditional','partial'].includes(c.status)).map(c=>{
  const q=r.reviews.find(q=>q.candidateId===c.candidateId);
  const refs=new Map(q.rules.flatMap(rule=>rule.witnesses.map(w=>[key({ruleId:rule.id,witnessId:w.id}),{rule,w}])));
  const route=x=>{const {rule,w}=refs.get(key(x));return {ruleId:x.ruleId,witnessId:x.witnessId,roles:Object.fromEntries(Object.entries(w.roles).map(([role,id])=>[role,actor(id)])),structuralState:x.hypothesis,source:rule.source??r.source,conditions:[...x.unresolvedConditions]};};
  const support=c.formationRoutes.filter(live),damage=c.breakageRoutes.filter(live),threatKeys=new Set(damage.map(key));
  const threats=c.rescueRoutes.filter(x=>threatKeys.has(key(x.threat))),joint=c.jointPlan?.observed?.status??null;
  const anyConflict=[...support,...damage,...threats.flatMap(t=>t.alternatives.filter(live))].some(x=>x.hypothesis==='conflicting');
  const covered=threats.length===damage.length&&threats.every(t=>t.alternatives.some(clean));
  let reading='insufficient-evidence',readingBasis='no-covered-conventional-support-or-active-damage';
  if(c.status==='partial'){reading='partial';readingBasis='missing-hour';}
  else if(anyConflict){reading='mixed';readingBasis='conflicting-route-evidence';}
  else if(support.length&&damage.length&&covered&&joint==='conditional-plan-found'){reading='rescue-favored';readingBasis='ordinary-support-and-covered-threats-with-observed-joint-plan';}
  else if(damage.some(x=>!threats.find(t=>key(t.threat)===key(x))?.alternatives.some(live))){reading='damage-concern';readingBasis='observed-damage-without-nonopposed-bound-rescue';}
  else if(damage.length){reading='mixed';readingBasis='observed-damage-with-incomplete-support-or-joint-plan';}
  else if(support.length&&c.breakageRoutes.length===0){reading='formation-favored';readingBasis='ordinary-support-without-covered-damage';}
  else if(support.length){reading='mixed';readingBasis='ordinary-support-with-opposed-damage-evidence';}
  const ss=c.formationRoutes.map(route),dd=c.breakageRoutes.map(route),rr=c.rescueRoutes.map(t=>({threat:t.threat,coverage:t.coverage,alternatives:t.alternatives.map(route)}));
  return {candidateId:c.candidateId,family:c.family,reading,readingBasis,patternAnchors:c.anchorIds.map(actor),support:ss,damage:dd,rescue:rr,regulation:c.regulationRoutes.map(route),exceptions:c.exceptionRoutes.map(route),elementReading:elementReading(reading,ss,dd,rr.filter(t=>threatKeys.has(key(t.threat)))),jointPlan:joint};
 });
 const h=ci.familyHypothesis,chosen=h?candidateReadings.filter(a=>h.candidateIds.includes(a.candidateId)):[];
 const selected=h&&chosen.length===h.candidateIds.length&&chosen.length&&chosen.every(a=>a.family===h.family);
 const preference=selected&&chosen[0].elementReading.preferredElement&&chosen.every(x=>x.elementReading.preferredElement===chosen[0].elementReading.preferredElement)?chosen[0].elementReading.preferredElement:null;
 const primary=selected?{family:h.family,candidateIds:[...h.candidateIds],grounds:[...h.grounds],reading:chosen.every(x=>x.reading===chosen[0].reading)?chosen[0].reading:'mixed',patternAnchorCandidates:chosen.flatMap(x=>x.patternAnchors),preferredPatternRoleElement:preference}:null;
 const methods=s.selectionReview.conditionalInterpretation.methods;
 return {pattern:r,...(captureMethods?{methodEvidence:s}:{}),judgment:{...base,status:!r.completeHour?'partial':primary?'interpreted':'family-unresolved',primary,familySelectionReason:primary?null:r.ordinaryClassification?.reason??r.preference?.reason??'no-usable-family-hypothesis',candidateReadings,alternativeCandidateIds:candidateReadings.filter(c=>!primary?.candidateIds.includes(c.candidateId)).map(c=>c.candidateId),dayStrength:r.regulationStrength?.direction??null,
  methods:{balance:methods.balance,climate:methods.climate,mediation:methods.mediation,remedy:methods.remedy,strengthComparison:s.selectionReview.conditionalInterpretation.strengthComparison},
  limitations:['ordinary-pattern-scope-only','heuristic-source-route-reading-not-effective-force','non-observation-not-absence','formation-favored-not-confirmed-formation','rescue-favored-not-confirmed-rescue','pattern-role-preference-not-global-useful-element','cross-method-priority-not-selected','cross-family-exceptions-not-integrated']}};
}
