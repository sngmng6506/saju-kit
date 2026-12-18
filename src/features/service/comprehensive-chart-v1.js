import {projectPreciseTemporalNarration} from './precise-temporal-narration-v1.js';
import {projectTemporalJudgmentFromContext} from '../interpretation/traditional-judgment-v11-6.js';
import {projectDomainBundle} from '../interpretation/traditional-judgment-v11-5.js';
import {projectTemporalKnowledge} from '../interpretation/temporal-knowledge-v1.js';
import {projectZipingTransitPattern} from './ziping-transit-pattern-v1.js';
import {evaluateTemporalContext} from '../transit/temporal-context.js';
import {projectInterpretationNarration,INTERPRETATION_NARRATION_VERSION,listInterpretationTerminology} from './interpretation-narration-v1.js';
import {projectInterpretationInteractions,INTERPRETATION_INTERACTIONS_VERSION} from './interpretation-interactions-v1.js';
import {projectInterpretationLayers,INTERPRETATION_LAYERS_VERSION,validateLayeredInterpretationDraft} from './interpretation-layers-v1.js';
import {projectInterpretationPlan,INTERPRETATION_PLAN_VERSION,validateInterpretationDraft} from './interpretation-plan-v1.js';
import {projectInterpretationBrief,INTERPRETATION_BRIEF_VERSION} from './interpretation-brief-v1.js';
import {SajuError} from '../../core/error.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {buildUnifiedExplanation,UNIFIED_EXPLANATION_VERSION} from './unified-explanation-v1.js';
import {projectAuxiliaryCycles} from '../auxiliary/auxiliary-cycles-v1.js';
import {projectClassicalPatterns} from '../auxiliary/classical-patterns-v1.js';
import {projectFamilyPerspectives} from './family-perspectives-v1.js';
import {projectLifeEventHypotheses} from './life-event-hypotheses-v1.js';
import {projectInterpretationConditionSensitivity} from './interpretation-condition-sensitivity-v1.js';
import {projectInterpretationConditionEvidence} from './interpretation-condition-evidence-v1.js';
import {projectInterpretationConditionReview} from './interpretation-condition-review-v1.js';
import {projectInterpretationScenarios} from './interpretation-scenarios-v1.js';
import {projectTemporalMethodSynthesis} from './temporal-method-synthesis-v1.js';
import {projectTouqingFormationReview} from './touqing-formation-review-v1.js';
import {projectTouqingReview} from './touqing-review-v1.js';
import {projectInterpretationContext} from './interpretation-context-v1.js';
import {analyzeBodyUseTransition,BODY_USE_TRANSITION_VERSION} from './body-use-transition-v1.js';

import {projectParallelFormationReview} from './parallel-formation-review-v1.js';
import {projectHypothesisSynthesis} from './hypothesis-synthesis-v1.js';
import {analyzeBranchContactReview} from './branch-contact-review-v1.js';
import {projectReadingEstimates} from './reading-estimates-v1.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-policy-v1.js';
export {COMPREHENSIVE_CHART_VERSION,INTERPRETATION_BRIEF_VERSION,INTERPRETATION_PLAN_VERSION,validateInterpretationDraft,INTERPRETATION_LAYERS_VERSION,validateLayeredInterpretationDraft,INTERPRETATION_INTERACTIONS_VERSION,INTERPRETATION_NARRATION_VERSION,listInterpretationTerminology};
const positions=['year','month','day','hour'];
const validTarget=t=>t!==null&&typeof t==='object'&&!Array.isArray(t);
const invalid=()=>new SajuError('comprehensive-chart-input','종합 명식 정책, 출생 근거 및 선택 분석 조건을 확인해 주세요.');
export function analyzeComprehensiveChart(input){
 // Estimates read condition-review routes and, when targets exist, touqing month reviews.
 if(input?.includeReadingEstimates===true){
  if(input.includeInterpretationConditionReview===false||(input.targets!==undefined&&input.includeTouqingReview===false))throw invalid();
  input={...input,includeInterpretationConditionReview:true,...(input.targets!==undefined?{includeTouqingReview:true}:{})};
 }
 if(input?.includeInterpretationNarration===true){
  if(input.includeInterpretationInteractions!==undefined&&input.includeInterpretationInteractions!==true)throw invalid();
  input={...input,includeInterpretationInteractions:true};
 }
 if(input?.includeInterpretationInteractions===true){
  if(input.includeInterpretationLayers!==undefined&&input.includeInterpretationLayers!==true)throw invalid();
  input={...input,includeInterpretationLayers:true};
 }
 if(input?.includeInterpretationLayers===true){
  if(input.includeInterpretationPlan!==undefined&&input.includeInterpretationPlan!==true)throw invalid();
  input={...input,includeInterpretationPlan:true};
 }
 if(input?.includeInterpretationPlan===true){
  if(input.includeInterpretationBrief!==undefined&&input.includeInterpretationBrief!==true)throw invalid();
  input={...input,includeInterpretationBrief:true};
 }
 if(input?.includeInterpretationBrief===true){
  if(['includeInterpretationConditionSensitivity','includeInterpretationContext'].some(k=>input[k]===false))throw invalid();
  input={...input,includeInterpretationConditionSensitivity:input.includeInterpretationConditionSensitivity===undefined?true:input.includeInterpretationConditionSensitivity,includeInterpretationContext:input.includeInterpretationContext===undefined?true:input.includeInterpretationContext};
 }
 if(!input||input.policy!==COMPREHENSIVE_CHART_VERSION||!validTarget(input.birth)||!['verified-chart','provisional-chart'].includes(input.birthBasis)||
 input.target!==undefined||(input.targets!==undefined&&(!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>120||input.targets.some(t=>!validTarget(t))))||
 (input.preciseTemporalTargets!==undefined&&(input.targets!==undefined||input.cycleTarget!==undefined||!Array.isArray(input.preciseTemporalTargets)||input.preciseTemporalTargets.length<1||input.preciseTemporalTargets.length>120||input.preciseTemporalTargets.some(t=>!validTarget(t))))||
 (input.cycleTarget!==undefined&&!validTarget(input.cycleTarget))||
 (input.age!==undefined&&(!Number.isInteger(input.age)||input.age<1||input.age>120))||
 (input.gender!==undefined&&!['남','여'].includes(input.gender))||
 (input.referencePositions!==undefined&&(!Array.isArray(input.referencePositions)||!input.referencePositions.length||new Set(input.referencePositions).size!==input.referencePositions.length||input.referencePositions.some(p=>!positions.includes(p))))||
 (input.referenceDetail!==undefined&&!['summary','full'].includes(input.referenceDetail))||
 (input.kinshipConvention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(input.kinshipConvention))||
 (input.classicalFormat!==undefined&&!['compact','full'].includes(input.classicalFormat))||
 (input.includeInterpretationNarration!==undefined&&typeof input.includeInterpretationNarration!=='boolean')||
 (input.includeInterpretationInteractions!==undefined&&typeof input.includeInterpretationInteractions!=='boolean')||
 (input.includeInterpretationLayers!==undefined&&typeof input.includeInterpretationLayers!=='boolean')||
 (input.includeInterpretationPlan!==undefined&&typeof input.includeInterpretationPlan!=='boolean')||
 (input.includeReadingEstimates!==undefined&&typeof input.includeReadingEstimates!=='boolean')||
 (input.includeInterpretationBrief!==undefined&&typeof input.includeInterpretationBrief!=='boolean')||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean')||
 (input.includeInterpretationConditionSensitivity!==undefined&&typeof input.includeInterpretationConditionSensitivity!=='boolean')||
 (input.includeInterpretationConditionSensitivity===true&&(input.includeInterpretationConditionEvidence===false||input.includeInterpretationConditionReview===false||input.includeInterpretationScenarios===false||input.includeHypothesisSynthesis===false||input.includeParallelFormationReview===false||input.includeTemporalMethodSynthesis===false||input.includeBodyUseTransition===false))||
 (input.includeInterpretationConditionEvidence!==undefined&&typeof input.includeInterpretationConditionEvidence!=='boolean')||
 (input.includeInterpretationConditionEvidence===true&&(input.includeInterpretationConditionReview===false||input.includeInterpretationScenarios===false||input.includeHypothesisSynthesis===false||input.includeParallelFormationReview===false||input.includeTemporalMethodSynthesis===false||input.includeBodyUseTransition===false))||
 (input.includeInterpretationConditionReview!==undefined&&typeof input.includeInterpretationConditionReview!=='boolean')||
 (input.includeInterpretationConditionReview===true&&(input.includeInterpretationScenarios===false||input.includeHypothesisSynthesis===false||input.includeParallelFormationReview===false||input.includeTemporalMethodSynthesis===false||input.includeBodyUseTransition===false))||
 (input.includeInterpretationScenarios!==undefined&&typeof input.includeInterpretationScenarios!=='boolean')||
 (input.includeInterpretationScenarios===true&&(input.includeHypothesisSynthesis===false||input.includeParallelFormationReview===false||input.includeTemporalMethodSynthesis===false||input.includeBodyUseTransition===false))||
 (input.includeTemporalMethodSynthesis!==undefined&&typeof input.includeTemporalMethodSynthesis!=='boolean')||
 (input.includeTemporalMethodSynthesis===true&&input.includeBodyUseTransition===false)||
 (input.includeBodyUseTransition!==undefined&&typeof input.includeBodyUseTransition!=='boolean')||
 (input.includeFamilyPerspectives!==undefined&&typeof input.includeFamilyPerspectives!=='boolean')||
 (input.includeInterpretationContext!==undefined&&typeof input.includeInterpretationContext!=='boolean')||
 (input.includeParallelFormationReview!==undefined&&typeof input.includeParallelFormationReview!=='boolean')||
 (input.includeHypothesisSynthesis!==undefined&&typeof input.includeHypothesisSynthesis!=='boolean')||
 (input.includeHypothesisSynthesis===true&&input.includeParallelFormationReview===false)||
 (input.includeLifeEventHypotheses!==undefined&&typeof input.includeLifeEventHypotheses!=='boolean')||
 (input.includeBranchContactReview!==undefined&&typeof input.includeBranchContactReview!=='boolean')||
 (input.includeTouqingReview!==undefined&&typeof input.includeTouqingReview!=='boolean')||
 (input.includeTouqingReview===true&&input.targets===undefined)||
 (input.includeBranchContactReview===true&&input.targets===undefined)||
 (input.includeLifeEventHypotheses===true&&input.includeBodyUseTransition===false))throw invalid();
 // Accept only supported options; callers cannot supply evidence or prepared charts.
 const {birth,birthBasis,targets,cycleTarget,age,gender,kinshipConvention,referencePositions,referenceDetail,classicalFormat,includeNonMatches,includeBodyUseTransition,includeFamilyPerspectives,includeInterpretationContext,includeLifeEventHypotheses,includeParallelFormationReview,includeHypothesisSynthesis,includeTemporalMethodSynthesis,includeInterpretationScenarios:explicitScenarios,includeBranchContactReview,includeTouqingReview,includeInterpretationConditionReview:explicitConditionReview,includeInterpretationConditionEvidence:explicitConditionEvidence,includeInterpretationConditionSensitivity}=input;
 const includeInterpretationConditionEvidence=explicitConditionEvidence||includeInterpretationConditionSensitivity;
 const includeInterpretationConditionReview=explicitConditionReview||includeInterpretationConditionEvidence;
 const includeInterpretationScenarios=explicitScenarios||includeInterpretationConditionReview;
 const options={birth,birthBasis,gender,kinshipConvention,convention:kinshipConvention,referencePositions,referenceDetail};
 const prepared=prepareChartKnowledge({...options,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true,captureFormationScope:includeParallelFormationReview===true||includeHypothesisSynthesis===true||includeInterpretationScenarios===true});
 const unified=buildUnifiedExplanation({...options,targets,policy:UNIFIED_EXPLANATION_VERSION},true,prepared);
 const cycles=projectAuxiliaryCycles(prepared.saju,{birth,birthBasis,age,gender,target:cycleTarget});
 const classicalPatterns=projectClassicalPatterns(prepared,{birthBasis,format:classicalFormat,includeNonMatches});
 // Additive modules: preserve legacy envelopes unless explicitly requested.
 const familyPerspectives=!(includeFamilyPerspectives||(includeLifeEventHypotheses&&kinshipConvention&&includeFamilyPerspectives!==false))?null:projectFamilyPerspectives(unified,{birthBasis,convention:kinshipConvention});
 const bodyUseTransition=(includeBodyUseTransition||includeLifeEventHypotheses||includeInterpretationScenarios||(includeTemporalMethodSynthesis&&targets!==undefined))?analyzeBodyUseTransition({policy:BODY_USE_TRANSITION_VERSION,birth,birthBasis,gender,targets,referencePositions,transitLayers:['daeun','seun','wolun','ilun']}):null;
 const status=birthBasis==='provisional-chart'?'restricted':!unified.chart.completeHour||cycles.status==='partial'||classicalPatterns.status==='partial'?'partial':'diagnostic';
 if(unified.chart.completeHour!==cycles.completeHour||cycles.completeHour!==classicalPatterns.completeHour)throw Error('comprehensive chart scope mismatch');
 const result={version:COMPREHENSIVE_CHART_VERSION,status,birthBasis,completeHour:unified.chart.completeHour,
  modules:{unified,cycles,classicalPatterns,...(familyPerspectives?{familyPerspectives}:{}),...(bodyUseTransition?{bodyUseTransition}:{})},
  moduleStatuses:{unified:unified.natal.packet.status,cycles:cycles.status,classicalPatterns:classicalPatterns.status,...(familyPerspectives?{familyPerspectives:familyPerspectives.status}:{}),...(bodyUseTransition?{bodyUseTransition:bodyUseTransition.status}:{})},
  requested:{temporalFrames:targets?.length??0,minorLuck:age!==undefined,cycleTarget:cycleTarget!==undefined},
  selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['one-request-local-native-preparation','module-statuses-not-a-single-judgment','shared-observations-not-independent-confirmation','neutral-chart-retained-on-provisional-basis','no-implicit-age-gender-or-target','derived-pillar-not-natal-anchor','no-event-prediction']};
 if(input.preciseTemporalTargets!==undefined){
  const frames=input.preciseTemporalTargets.map(target=>evaluateTemporalContext({chart:prepared.saju,birth:birth.period!=null?{...prepared.birth,period:birth.period}:prepared.birth,birthBasis,gender,target,policy:'temporal-context-v2'}));
  const status=frames.every(f=>f.status==='unavailable')?'unavailable':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic';
  result.modules.preciseTemporal={policy:'temporal-context-v2',status,frames,limitations:['precise-observations-only','legacy-temporal-interpretation-not-recalculated']};
  result.moduleStatuses.preciseTemporal=status;
  const domainBundle=projectDomainBundle(prepared.bundle);
  const judgmentFrames=frames.map(frame=>{
   const judgment=projectTemporalJudgmentFromContext({chart:prepared.saju,temporal:frame,domainBundle});
   return {target:frame.calendar.target,status:judgment.status,
    daeun:structuredClone(frame.daeun.activeTransition),
    interpretation:projectTemporalKnowledge(judgment),
    ziping:structuredClone(projectZipingTransitPattern(prepared.saju,frame,birthBasis))};
  });
  const judgmentStatus=judgmentFrames.every(f=>f.status==='unavailable')?'unavailable':judgmentFrames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic';
  result.modules.preciseTemporalJudgment={policy:'temporal-context-v2',status:judgmentStatus,frames:judgmentFrames,selectionAuthority:false,actualImpact:null,limitations:['conditional-formation-and-useful-role-review','no-confirmed-pattern-change','legacy-temporal-interpretation-not-recalculated']};
  result.moduleStatuses.preciseTemporalJudgment=judgmentStatus;
  const preciseNarration=projectPreciseTemporalNarration(result);
  result.modules.preciseTemporalNarration=preciseNarration;result.moduleStatuses.preciseTemporalNarration=preciseNarration.status;
  result.requested.preciseTemporalFrames=frames.length;
 }
 if(includeParallelFormationReview||includeHypothesisSynthesis||includeInterpretationScenarios){const review=projectParallelFormationReview(prepared,unified,classicalPatterns,{birthBasis});result.modules.parallelFormationReview=review;result.moduleStatuses.parallelFormationReview=review.status;}
 if(includeHypothesisSynthesis||includeInterpretationScenarios){const hypotheses=projectHypothesisSynthesis(result,{formationScope:prepared.bundle.formationScope});result.modules.hypothesisSynthesis=hypotheses;result.moduleStatuses.hypothesisSynthesis=hypotheses.status;}
 if(includeLifeEventHypotheses){const events=projectLifeEventHypotheses(result);result.modules.lifeEventHypotheses=events;result.moduleStatuses.lifeEventHypotheses=events.status;}
 // Opt-in since V9 auto-attached it to every targeted request and broke the legacy envelope.
 if(includeTouqingReview){const review=projectTouqingReview(result);result.modules.touqingReview=review;result.moduleStatuses.touqingReview=review.status;const formationReview=projectTouqingFormationReview(result);result.modules.touqingFormationReview=formationReview;result.moduleStatuses.touqingFormationReview=formationReview.status;}
 if(includeTemporalMethodSynthesis||(includeInterpretationScenarios&&targets!==undefined)){const review=projectTemporalMethodSynthesis(result);result.modules.temporalMethodSynthesis=review;result.moduleStatuses.temporalMethodSynthesis=review.status;}
 if(includeInterpretationScenarios){const review=projectInterpretationScenarios(result);result.modules.interpretationScenarios=review;result.moduleStatuses.interpretationScenarios=review.status;}
 if(includeBranchContactReview){const contacts=analyzeBranchContactReview({birth,birthBasis,gender,kinshipConvention,targets});result.modules.branchContactReview=contacts;result.moduleStatuses.branchContactReview=contacts.status;}
 if(includeInterpretationConditionReview){const review=projectInterpretationConditionReview(result);result.modules.interpretationConditionReview=review;result.moduleStatuses.interpretationConditionReview=review.status;}
 if(includeInterpretationConditionEvidence){const review=projectInterpretationConditionEvidence(result,prepared.bundle);result.modules.interpretationConditionEvidence=review;result.moduleStatuses.interpretationConditionEvidence=review.status;}
 if(includeInterpretationConditionSensitivity){const review=projectInterpretationConditionSensitivity(result);result.modules.interpretationConditionSensitivity=review;result.moduleStatuses.interpretationConditionSensitivity=review.status;}
 if(input.includeReadingEstimates){const estimates=projectReadingEstimates(result,{birth,birthBasis,gender,targets});result.modules.readingEstimates=estimates;result.moduleStatuses.readingEstimates=estimates.status;}
 if(includeInterpretationContext){const context=projectInterpretationContext(result);result.modules.interpretationContext=context;result.moduleStatuses.interpretationContext=context.status;}
 if(input.includeInterpretationBrief){const brief=projectInterpretationBrief(result);result.modules.interpretationBrief=brief;result.moduleStatuses.interpretationBrief=brief.status;}
 if(input.includeInterpretationPlan){const plan=projectInterpretationPlan(result.modules.interpretationBrief);result.modules.interpretationPlan=plan;result.moduleStatuses.interpretationPlan=plan.status;}
 if(input.includeInterpretationLayers){const layers=projectInterpretationLayers(result.modules.interpretationBrief,result.modules.interpretationPlan,result.modules.classicalPatterns);result.modules.interpretationLayers=layers;result.moduleStatuses.interpretationLayers=layers.status;}
 if(input.includeInterpretationInteractions){const interactions=projectInterpretationInteractions(result);result.modules.interpretationInteractions=interactions;result.moduleStatuses.interpretationInteractions=interactions.status;}
 if(input.includeInterpretationNarration){const narration=projectInterpretationNarration(result);result.modules.interpretationNarration=narration;result.moduleStatuses.interpretationNarration=narration.status;}
 return result;
}
export function analyzeInterpretationBrief(input){
 if(!input||(input.includeInterpretationBrief!==undefined&&input.includeInterpretationBrief!==true))throw invalid();
 return analyzeComprehensiveChart({...input,includeInterpretationBrief:true}).modules.interpretationBrief;
}


export function analyzeInterpretationPlan(input){
 if(!input||(input.includeInterpretationPlan!==undefined&&input.includeInterpretationPlan!==true))throw invalid();
 const r=analyzeComprehensiveChart({...input,includeInterpretationPlan:true});
 return {brief:r.modules.interpretationBrief,plan:r.modules.interpretationPlan};
}

export function analyzeInterpretationLayers(input){
 if(!input||(input.includeInterpretationLayers!==undefined&&input.includeInterpretationLayers!==true))throw invalid();
 const r=analyzeComprehensiveChart({...input,includeInterpretationLayers:true});
 return {brief:r.modules.interpretationBrief,plan:r.modules.interpretationPlan,layers:r.modules.interpretationLayers};
}

export function analyzeInterpretationInteractions(input){
 if(!input||(input.includeInterpretationInteractions!==undefined&&input.includeInterpretationInteractions!==true))throw invalid();
 const r=analyzeComprehensiveChart({...input,includeInterpretationInteractions:true});
 return {brief:r.modules.interpretationBrief,plan:r.modules.interpretationPlan,layers:r.modules.interpretationLayers,interactions:r.modules.interpretationInteractions};
}

export function analyzeInterpretationNarration(input){
 if(!input||(input.includeInterpretationNarration!==undefined&&input.includeInterpretationNarration!==true))throw invalid();
 const r=analyzeComprehensiveChart({...input,includeInterpretationNarration:true});
 return {brief:r.modules.interpretationBrief,plan:r.modules.interpretationPlan,layers:r.modules.interpretationLayers,interactions:r.modules.interpretationInteractions,narration:r.modules.interpretationNarration,...(r.modules.preciseTemporalNarration?{modules:{preciseTemporal:r.modules.preciseTemporal,preciseTemporalJudgment:r.modules.preciseTemporalJudgment,preciseTemporalNarration:r.modules.preciseTemporalNarration}}:{})};
}
