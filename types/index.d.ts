/** Public saju-kit ESM contract. Detailed research-only fields require narrowing. */
import type {UsefulElementAuthorityV4Input, UsefulElementAuthorityV4Result} from './useful-element-authority-v4.js';

export type {
  UsefulElementAuthorityV4Input, UsefulElementAuthorityV4Result, UsefulElementCalendarPredicate,
  UsefulElementClimateCandidate, UsefulElementFiveMethodReview, UsefulElementMethodComparison,
  UsefulElementMethodEvidence, UsefulElementMethodSummary, UsefulElementStructuralPredicate,
} from './useful-element-authority-v4.js';

export type Stem = '갑'|'을'|'병'|'정'|'무'|'기'|'경'|'신'|'임'|'계';
export type Branch = '자'|'축'|'인'|'묘'|'진'|'사'|'오'|'미'|'신'|'유'|'술'|'해';
export type Element = 'wood'|'fire'|'earth'|'metal'|'water';
export type Position = 'year'|'month'|'day'|'hour';
export type TenGod = '비견'|'겁재'|'식신'|'상관'|'편재'|'정재'|'편관'|'정관'|'편인'|'정인';
export type BirthBasis = 'verified-chart'|'provisional-chart';
export type Timezone = 'Asia/Seoul'|'Asia/Tokyo';
export type Gender = '남'|'여';
export type Direction = 'strong'|'weak'|null;
export interface CivilDate { y:number; m:number; d:number }
export interface LunarDate { year:number; month:number; day:number; leap:boolean }
export type BirthInput = CivilDate & ({hh:number;mm:number}|{hh?:null;mm?:null}) & {
 calendar?:'solar'|'lunar';leapMonth?:boolean;timezone?:Timezone;
 options?:{trueSolarTime?:false;dayBoundary?:false;tzCorrection?:false};
};
export type SolarBirth = BirthInput & {calendar?:'solar';leapMonth?:false};
export interface Pillar {stem:Stem;branch:Branch;text:string}
export interface Pillars {year:Pillar;month:Pillar;day:Pillar;hour:Pillar|null}
export interface ChartInput {pillars:Pillars}
export interface SajuChart extends ChartInput {solar:CivilDate;lunar:LunarDate;hourOmitted:string|null}
export interface StemInfo {element:Element;yinYang:'yang'|'yin'}
export interface HiddenStem extends StemInfo {stem:Stem;role:'residual'|'middle'|'principal'}
export interface ElementRelation {type:'same'|'generate'|'control';direction:'none'|'left-to-right'|'right-to-left'}
export interface RelationSignal {type:string;members?: (Stem|Branch)[];associatedElement?:Element|null;transformationConfirmed?:null;matched?:Branch[];missing?:Branch[];includesCardinal?:boolean;from?:Branch;to?:Branch;group?:string}
export interface PairRelation {left:Position;right:Position;stems:Stem[];branches:Branch[];stemSignals:RelationSignal[];branchSignals:RelationSignal[];stemElementRelation:ElementRelation;branchElementRelation:ElementRelation}
export interface NatalPillarStructure {stem:StemInfo & {tenGod:TenGod};branch:{element:Element;hiddenStems:(HiddenStem & {tenGod:TenGod})[]}}
export interface NatalStructure {dayMaster:StemInfo & {stem:Stem};pillars:Record<Exclude<Position,'hour'>,NatalPillarStructure> & {hour:NatalPillarStructure|null};elementCounts:Record<Element,number>;metadata:{basis:'visible-stems-and-branches-v1';completeHour:boolean;hiddenStemsBasis:string}}
export interface NatalContext {version:'natal-context-v1';completeHour:boolean;hiddenStemsBasis:string;dayMaster:StemInfo & {stem:Stem};month:{branch:Branch;season:'spring'|'summer'|'autumn'|'winter';branchElement:Element;principalStem:Stem;principalElement:Element;principalTenGod:TenGod;principalToDay:ElementRelation;hiddenStems:{stem:Stem;role:HiddenStem['role'];element:Element;tenGod:TenGod}[]};rootEvidence:{position:Position;stem:Stem;matches:{position:Position;branch:Branch;stem:Stem;role:HiddenStem['role'];match:'exact-stem'|'same-element'}[]}[];projectionEvidence:{position:Position;branch:Branch;stem:Stem;role:HiddenStem['role'];matches:{position:Position;stem:Stem;match:'exact-stem'|'same-element'}[]}[]}
export interface NatalRelations {version:'natal-relations-v1';relationPolicy:string;completeHour:boolean;positions:Position[];pairs:(PairRelation & {distance:number;adjacent:boolean})[];groups:(RelationSignal & {occurrences:{position:Position;branch:Branch}[]})[]}
export interface CrossChartRelations {version:'cross-chart-relations-v1';relationPolicy:string;completeHour:{left:boolean;right:boolean};pairs:(PairRelation & {repeatedBranch:boolean})[]}
export interface DayRelations {version:'day-relations-v1';scope:'day';left:Pillar;right:Pillar;signals:(RelationSignal|{type:'element.same'|'element.generate'|'element.control';direction:ElementRelation['direction'];left:Element;right:Element})[]}
export interface DecadeBand extends Pillar {fromAge:number;toAge:number;fromYear:number;toYear:number}
export interface DaeunInput {saju:ChartInput;birth:SolarBirth;gender:Gender}
export interface DaeunResult {direction:'순행'|'역행';startAge:number;days:number;ageSystem:'세는나이';pillars:DecadeBand[]}
export interface MinuteDaeun extends DaeunResult {minutes:number;precision:'minute'|'period'|'unknown';startAgeRange:[number,number]}
export interface AnnualPillar {year:number;pillar:Pillar;startsAt:CivilDate & {hh:number;mm:number}}
export interface YearSignal {key:string;source:string;target:string;relation:string;details:Record<string,unknown>}
export interface YearSignals {year:number;seun:AnnualPillar;daeun:DecadeBand|null;signals:YearSignal[]}
export interface MovementDisplay {score:number;icon:string;comment:string;scoreLabel:string;version:string;caveat:string;contributions:{key:string;target:string;basis:unknown;points:number;[key:string]:unknown}[]}
export interface YearExplanation {year:number;seunPillar:string;items:(YearSignal & {title:string;description:string})[];notes:string[];interpretation:string}
export interface TimelineInput {saju:ChartInput;daeun:DaeunResult;endAge?:number}
export interface YearTimeline {birthYear:number;startAge:number;endAge:number;ageSystem:'세는나이';fromYear:number;toYear:number;years:(YearSignals & {age:number;display:MovementDisplay;explanation:Pick<YearExplanation,'items'|'notes'|'interpretation'>})[];metadata:Record<string,unknown>}
export interface PolicyInput<P extends string> {saju:ChartInput;birthBasis:BirthBasis;policy:P}
export interface StrengthResult {version:'strength-multiaxis-v4';status:string;completeHour:boolean;direction:Direction;decision:{direction:Direction;grounds:string[];conflicts:string[];evidence?:unknown}|null;seasonRobustness:{required:boolean;passed:boolean|null;sharedGrounds:string[];neutralDirection:Direction;neutralGrounds:string[];neutralConflicts:string[]};[key:string]:unknown}
export interface FamilyHypothesis {family:string;candidateIds:string[];anchorStems:Stem[];grounds:string[];confirmed:false}
export interface ConditionalRoute {ruleId:string;witnessId:string;hypothesis:'supported'|'opposed'|'conflicting'|'unresolved';screen:string;unresolvedConditions:string[];requires:string[];effective:null}
export interface ConditionalPattern {version:'pattern-conditional-interpretation-v1';status:string;completeHour:boolean;selectionAuthority:false;selectedPattern:null;formed:null;broken:null;rescued:null;assistantGod:null;familyHypothesis:FamilyHypothesis|null;candidates:{candidateId:string;family:string;anchorIds:string[];status:string;formationRoutes:ConditionalRoute[];breakageRoutes:ConditionalRoute[];rescueRoutes:{threat:{ruleId:string;witnessId:string};alternatives:ConditionalRoute[];resolutionConfirmed:null;[key:string]:unknown}[];regulationRoutes:ConditionalRoute[];exceptionRoutes:ConditionalRoute[];assistants:{occurrenceId:string;classification:string;observedRouteDependencyKeys:string[];necessityConfirmed:null;assistantConfirmed:null}[];jointPlan:unknown;selectionAuthority:false;formed:null;broken:null;rescued:null;assistantConfirmed:null}[];limitations?:string[]}
export interface ResourcePeerChangeObservation {
 originalCandidateId:string;originalProjectionIds:string[];originalProjectionObserved:boolean|null;
 sourceAudit:{schoolAgreement:'not-audited';claims:{id:string;evidenceGrade:'A'|'C';editionStatus:'concordant'|'not-applicable';claim:string;sources:string[]}[]};
 groups:{formationId:string;candidateId:string|null;classification:'complete-three'|'cardinal-three-pair';sourceClauseIds:string[]}[];
 wealthOfficerPairs:{wealthActorId:string;officerActorId:string;actualGeneration:null}[];
 transformationConfirmed:null;wealthOfficerUseConfirmed:null;
}
export interface PatternResult {version:'pattern-outcome-decision-v10';status:string;completeHour:boolean;selectedPattern:null;formed:null;broken:null;rescued:null;assistantGod:null;usefulElement:null;selectionAuthority:false;confirmed:false;efficacyReview?:{mechanismReview:{monthChange:{resourcePeerChange:ResourcePeerChangeObservation|null;[key:string]:unknown};[key:string]:unknown};[key:string]:unknown}|null;decisionReview:{status:'abstained'|'unavailable'|'invalid-evidence';selectionAuthority:false;confirmed:false;conditionalInterpretation:ConditionalPattern;[key:string]:unknown};[key:string]:unknown}
export interface SynthesisMethods {pattern:{status:string;familyHypothesis:FamilyHypothesis|null;candidateIds:string[]};balance:{status:string;branches:{assumedDirection:Exclude<Direction,null>;candidateElements:Element[]}[]};climate:{status:string;baselineGroups:{id:string;stems:Stem[]}[];alternatives:{id:string;when:unknown;stems:Stem[];conditionResolved:false}[]};mediation:{status:string;pairs:{from:Element;to:Element;via:Element;routeCount:number}[]};remedy:{status:string;motifs:{id:string;remedyElement:Element;observedRemedyCount:number}[]}}
export interface SynthesisComparison {balanceDirection:Direction;patternDirection:Direction;state:'unresolved'|'same-direction-hypothesis'|'different-direction-hypotheses';confirmedDirection:null}
export interface ConditionalSynthesisBase {version:'synthesis-conditional-interpretation-v1';completeHour:boolean;selectionAuthority:false;selectedMethod:null;usefulElement:null;favorableElements:null;unfavorableElements:null;methodOrder:null;scenarios:{candidateId:string;family:string;assumedDirection:Direction;selectedElement:null;precedenceConfirmed:null;elements:{element:Element;contexts:{method:string;role:string;refs:unknown[]}[];usefulnessConfirmed:null;[key:string]:unknown}[];[key:string]:unknown}[]}
export type ConditionalSynthesis = ConditionalSynthesisBase & (
 {status:'conditional'|'partial';methods:SynthesisMethods;strengthComparison:SynthesisComparison;limitations:string[]}
 | {status:'unavailable'|'invalid-evidence';methods:null;strengthComparison:null}
);
export interface SynthesisResult {version:'useful-element-synthesis-v1';status:'diagnostic'|'partial'|'unavailable'|'invalid-evidence';completeHour:boolean;usefulElement:null;favorableElements:null;unfavorableElements:null;selectionAuthority:false;confirmed:false;selectionReview:{conditionalInterpretation:ConditionalSynthesis;[key:string]:unknown};[key:string]:unknown}
export interface TransitInput extends PolicyInput<'useful-element-transit-v4'> {birth:SolarBirth;gender:Gender;fromYear:number;toYear:number;daeunPolicy:'legacy-day-v1'|'movement-minute-v6'}
export interface TransitResult {version:'useful-element-transit-v4';status:'diagnostic'|'unavailable';reason?:string;usefulElement:null;favorableElements:null;unfavorableElements:null;score:null;confirmed:false;daeun:DaeunResult|null;years:{year:number;seun:AnnualPillar;daeun:DecadeBand|null;score:null;confirmed:false;[key:string]:unknown}[];[key:string]:unknown}
export type ModuleEnvelope<P extends string,R,S extends string=string> = {policy:P;status:S;result:R};
export interface AnalysisModules {natal:ModuleEnvelope<'natal-observations-v1',{structure:NatalStructure;context:NatalContext;relations:NatalRelations},'observed'|'partial'>;strength:ModuleEnvelope<'strength-multiaxis-v4',StrengthResult>;pattern:ModuleEnvelope<'pattern-outcome-decision-v10',PatternResult>;usefulElement:ModuleEnvelope<'useful-element-synthesis-v1',SynthesisResult,SynthesisResult['status']>;transit:ModuleEnvelope<'useful-element-transit-v4',TransitResult,TransitResult['status']>;temporal:ModuleEnvelope<'temporal-context-v1',TemporalContext,TemporalContext['status']>;shinsal:ModuleEnvelope<'shinsal-observations-v1',ShinsalResult,ShinsalResult['status']>}
export type AnalysisModule = keyof AnalysisModules;
type HasModule<M extends readonly unknown[],K> = M extends readonly [infer H,...infer T] ? [H] extends [K] ? true : HasModule<T,K> : false;
type Guaranteed<M extends readonly AnalysisModule[]> = {[K in M[number]]:[HasModule<M,K>] extends [true]?K:never}[M[number]];
type TemporalPolicy = 'temporal-context-v1'|'temporal-context-v2';
type AnalysisModulesFor<P extends TemporalPolicy> = Omit<AnalysisModules,'temporal'> & {temporal:P extends 'temporal-context-v2'?ModuleEnvelope<'temporal-context-v2',PreciseTemporalContext,PreciseTemporalContext['status']>:AnalysisModules['temporal']};
export type AnalysisResult<M extends readonly AnalysisModule[],P extends TemporalPolicy='temporal-context-v1'> = {version:'saju-analysis-v1';metadata:{birthBasis:BirthBasis;completeHour:boolean;timezone:Timezone;requestedModules:M[number][];selectionAuthority:false};chart:SajuChart;modules:Partial<Pick<AnalysisModulesFor<P>,M[number]>> & Pick<AnalysisModulesFor<P>,Guaranteed<M>>;limitations:string[]};
type AnalysisBase = {birth:BirthInput & {period?:{start:[number,number];end:[number,number]}};policy?:'saju-analysis-v1'};
type HasDuplicate<M extends readonly AnalysisModule[]> = M extends readonly [infer H extends AnalysisModule,...infer T extends readonly AnalysisModule[]] ? [H] extends [Guaranteed<T>] ? true : HasDuplicate<T> : false;
type AnalysisRequest<M extends readonly AnalysisModule[],P extends TemporalPolicy='temporal-context-v1'> = AnalysisBase & {modules:M} &
 ([M] extends [readonly []] ? never : [HasDuplicate<M>] extends [true] ? never : unknown) &
 (Exclude<M[number],'natal'> extends never ? {birthBasis?:BirthBasis} : {birthBasis:BirthBasis}) &
 ('transit' extends M[number] ? {gender:Gender;transit:{fromYear:number;toYear:number}} : {gender?:Gender;transit?:{fromYear:number;toYear:number}}) &
 ('temporal' extends M[number] ? {temporal:{target:TemporalInstant;policy?:P}} : {temporal?:{target:TemporalInstant;policy?:P}});
export function analyzeSaju(input:AnalysisBase & {modules?:undefined;birthBasis?:BirthBasis;gender?:Gender;transit?:{fromYear:number;toYear:number}}):AnalysisResult<readonly ['natal']>;
export function analyzeSaju<const M extends readonly AnalysisModule[]>(input:AnalysisRequest<M,'temporal-context-v2'> & {temporal:{target:TemporalInstant;policy:'temporal-context-v2'}}):AnalysisResult<M,'temporal-context-v2'>;
export function analyzeSaju<const M extends readonly AnalysisModule[]>(input:AnalysisRequest<M>):AnalysisResult<M>;
export function analyzeSaju<const M extends readonly AnalysisModule[]>(input:AnalysisRequest<M,TemporalPolicy>):AnalysisResult<M,TemporalPolicy>;
export class SajuError extends Error {constructor(code:string,message:string);code:string}
export function getSaju(input:BirthInput):SajuChart;
export function getDayPillar(input:CivilDate):Pillar;
export function lunarToSolar(year:number,month:number,day:number,leap?:boolean):CivilDate;
export function solarToLunar(y:number,m:number,d:number):LunarDate;
export function solarTermInstant(year:number,index:number):CivilDate & {hh:number;mm:number;key:string};
export function stemInfo(stem:Stem):StemInfo;
export function branchElement(branch:Branch):Element;
export function elementRelation(left:Element,right:Element):ElementRelation;
export function stemCombination(left:Stem,right:Stem):RelationSignal|null;
export function branchPairRelations(left:Branch,right:Branch):RelationSignal[];
export function branchRelationsV2(left:Branch,right:Branch):RelationSignal[];
export function analyzeBranchGroups(branches:Branch[]):RelationSignal[];
export function analyzeBranchGroupsV2(branches:Branch[]):RelationSignal[];
export function getHiddenStems(branch:Branch):HiddenStem[];
export function tenGodForStem(day:Stem,target:Stem):TenGod;
export function findHiddenStemOccurrences(input:{saju:ChartInput;stem:Stem}):{position:Position;branch:Branch;stem:Stem;role:HiddenStem['role']}[];
export function analyzeNatalStructure(input:{saju:ChartInput}):NatalStructure;
export function analyzeNatalContext(input:{saju:ChartInput}):NatalContext;
export function analyzeNatalRelations(input:{saju:ChartInput}):NatalRelations;
export function analyzeCrossChartRelations(input:{left:ChartInput;right:ChartInput}):CrossChartRelations;
export function analyzeCompatibility(input:{left:Pillar;right:Pillar;scope?:'day'}):DayRelations;
export function lifeStage(stem:Stem,branch:Branch):'장생'|'목욕'|'관대'|'건록'|'제왕'|'쇠'|'병'|'사'|'묘'|'절'|'태'|'양';
export function daeunDirection(input:{yearStem:Stem;gender:Gender}):DaeunResult['direction'];
export function daeunSu(days:number):number;
export function getDaeun(input:DaeunInput):DaeunResult;
export function getSeun(year:number):AnnualPillar;
export function branchRelation(left:Branch,right:Branch):'clash'|'combine'|null;
export function getYeokmaBranch(branch:Branch):Branch;
export function getYearSignals(input:{saju:ChartInput;daeun:DaeunResult;year:number}):YearSignals;
export function explainYearSignals(result:YearSignals):YearExplanation;
export function summarizeMovementSignals(signals:YearSignal[]):MovementDisplay;
export function getYearTimeline(input:TimelineInput):YearTimeline;
export function analyzeMultiaxisStrengthV4(input:PolicyInput<'strength-multiaxis-v4'>):StrengthResult;
export function analyzePatternOutcomeV10(input:PolicyInput<'pattern-outcome-decision-v10'>):PatternResult;
export function analyzeUsefulElementSynthesis(input:PolicyInput<'useful-element-synthesis-v1'> & {birth?:BirthInput}):SynthesisResult;
export function analyzeUsefulElementTransitV4(input:TransitInput):TransitResult;
export const SAJU_ANALYSIS_VERSION:'saju-analysis-v1';
export const MULTIAXIS_V4_VERSION:'strength-multiaxis-v4';
export const PATTERN_OUTCOME_V10_VERSION:'pattern-outcome-decision-v10';
export const USEFUL_ELEMENT_SYNTHESIS_VERSION:'useful-element-synthesis-v1';
export const USEFUL_ELEMENT_TRANSIT_V4_VERSION:'useful-element-transit-v4';
export const movementV6:{
 getDaeun(input:DaeunInput & {birth:SolarBirth & {period?:{start:[number,number];end:[number,number]}}}):MinuteDaeun;
 daeunSu:typeof daeunSu;daeunDirection:typeof daeunDirection;daeunSuMinutes(minutes:number):number;
 branchRelation:typeof branchRelation;getSeun:typeof getSeun;getYeokmaBranch:typeof getYeokmaBranch;getJisalBranch(branch:Branch):Branch;
 getYearSignals:typeof getYearSignals;explainYearSignals:typeof explainYearSignals;summarizeMovementSignals:typeof summarizeMovementSignals;getYearTimeline:typeof getYearTimeline;
 getCombinationSignals(...args:unknown[]):unknown;COMBINATION_GROUPS:unknown;MOVEMENT_INDEX_VERSION:string;MOVEMENT_SIGNAL_WEIGHTS:unknown;
 analyzeMovementTimeline(years:{year:number;display:{score:number}}[]):{minRaw:number;maxRaw:number;hasContrast:boolean;relative:number[];threshold:number;highlights:{fromYear:number;toYear:number;startIndex:number;endIndex:number;peakIndex:number;peakYear:number;peakRaw:number;peakRelative:number;sum:number}[]};
};

// Historical research surface: names remain importable, detailed contracts are opaque.
export const HIDDEN_STEMS_VERSION:string;
export const MOVEMENT_INDEX_VERSION:string;
export const EXTENDED_RELATIONS_VERSION:string;
export function analyzeDayMasterStrength(...args:unknown[]):unknown;
export const STRENGTH_POLICY_VERSION:string;
export function analyzeElementStructure(...args:unknown[]):unknown;
export function analyzeOrdinaryStrength(...args:unknown[]):unknown;
export const ORDINARY_STRENGTH_POLICY_VERSION:string;
export function analyzeInteractionContext(...args:unknown[]):unknown;
export function analyzeInteractionSensitivity(...args:unknown[]):unknown;
export const INTERACTION_SENSITIVITY_VERSION:string;
export function analyzeRootDynamics(...args:unknown[]):unknown;
export const LIFE_STAGE_VERSION:string;
export function analyzeStructuralStrength(...args:unknown[]):unknown;
export const STRUCTURAL_STRENGTH_VERSION:string;
export function analyzeQuantitativeStrength(...args:unknown[]):unknown;
export const QUANTITATIVE_STRENGTH_VERSION:string;
export function analyzeMultiaxisStrength(...args:unknown[]):unknown;
export const MULTIAXIS_STRENGTH_VERSION:string;
export function analyzeSupportNetwork(...args:unknown[]):unknown;
export function analyzeMultiaxisStrengthV2(...args:unknown[]):unknown;
export const MULTIAXIS_V2_VERSION:string;
export function analyzeResourceAccess(...args:unknown[]):unknown;
export const RESOURCE_ACCESS_VERSION:string;
export function analyzeRouteBudget(...args:unknown[]):unknown;
export const ROUTE_BUDGET_VERSION:string;
export function analyzeOutputCapacity(...args:unknown[]):unknown;
export const OUTPUT_CAPACITY_VERSION:string;
export function analyzeMultiaxisStrengthV3(...args:unknown[]):unknown;
export const MULTIAXIS_V3_VERSION:string;
export function analyzeStrengthDecision(...args:unknown[]):unknown;
export const STRENGTH_DECISION_VERSION:string;
export function analyzeFormationEvidence(...args:unknown[]):unknown;
export const FORMATION_EVIDENCE_VERSION:string;
export function analyzeMonthCommand(...args:unknown[]):unknown;
export function monthCommandSources(...args:unknown[]):unknown;
export const MONTH_COMMAND_VERSION:string;
export function analyzeMonthCommandSensitivity(...args:unknown[]):unknown;
export const COMMAND_SENSITIVITY_VERSION:string;
export function analyzeBalanceUsefulElement(...args:unknown[]):unknown;
export const BALANCE_USEFUL_ELEMENT_VERSION:string;
export function analyzeBalancePriority(...args:unknown[]):unknown;
export const BALANCE_PRIORITY_VERSION:string;
export function analyzeBalanceRouteReview(...args:unknown[]):unknown;
export const BALANCE_ROUTE_REVIEW_VERSION:string;
export function analyzeClimateUsefulElement(...args:unknown[]):unknown;
export const CLIMATE_USEFUL_ELEMENT_VERSION:string;
export function analyzeMediationUsefulElement(...args:unknown[]):unknown;
export const MEDIATION_USEFUL_ELEMENT_VERSION:string;
export function analyzeRemedyEvidence(...args:unknown[]):unknown;
export const REMEDY_EVIDENCE_VERSION:string;
export function analyzeUsefulElementReview(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_REVIEW_VERSION:string;
export function analyzeClimateUsefulElementV2(...args:unknown[]):unknown;
export const CLIMATE_V2_VERSION:string;
export function analyzeUsefulElementAuthority(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_AUTHORITY_VERSION:string;
export function analyzeUsefulElementTransit(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_TRANSIT_VERSION:string;
export function analyzeClimateUsefulElementV3(...args:unknown[]):unknown;
export const CLIMATE_V3_VERSION:string;
export function analyzeUsefulElementAuthorityV2(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_AUTHORITY_V2_VERSION:string;
export function analyzeUsefulElementTransitV2(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_TRANSIT_V2_VERSION:string;
export function analyzeClimateUsefulElementV4(...args:unknown[]):unknown;
export const CLIMATE_V4_VERSION:string;
export function analyzeClimateUsefulElementV5(...args:unknown[]):unknown;
export const CLIMATE_V5_VERSION:string;
export function analyzeUsefulElementAuthorityV3(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_AUTHORITY_V3_VERSION:string;
export function analyzeUsefulElementTransitV3(...args:unknown[]):unknown;
export const USEFUL_ELEMENT_TRANSIT_V3_VERSION:string;
export function analyzePatternUsefulElement(...args:unknown[]):unknown;
export const PATTERN_USEFUL_ELEMENT_VERSION:string;
export function analyzePatternUsefulElementV2(...args:unknown[]):unknown;
export const PATTERN_V2_VERSION:string;
export function analyzePatternUsefulElementV3(...args:unknown[]):unknown;
export const PATTERN_V3_VERSION:string;
export function analyzeUsefulElementAuthorityV4(input:UsefulElementAuthorityV4Input):UsefulElementAuthorityV4Result;
export const USEFUL_ELEMENT_AUTHORITY_V4_VERSION:'useful-element-authority-v4';
export function analyzePatternUsefulElementV4(...args:unknown[]):unknown;
export const PATTERN_V4_VERSION:string;
export function analyzePatternUsefulElementV5(...args:unknown[]):unknown;
export const PATTERN_V5_VERSION:string;
export function analyzePatternUsefulElementV6(...args:unknown[]):unknown;
export const PATTERN_V6_VERSION:string;
export function analyzePatternUsefulElementV7(...args:unknown[]):unknown;
export const PATTERN_V7_VERSION:string;
export function analyzePatternUsefulElementV8(...args:unknown[]):unknown;
export const PATTERN_V8_VERSION:string;
export function analyzeStemForceEvidence(...args:unknown[]):unknown;
export const STEM_FORCE_VERSION:string;
export function analyzePatternUsefulElementV9(...args:unknown[]):unknown;
export const PATTERN_V9_VERSION:string;
export function observeRelativeForce(...args:unknown[]):unknown;
export const RELATIVE_FORCE_VERSION:string;
export function analyzePatternUsefulElementV10(...args:unknown[]):unknown;
export const PATTERN_V10_VERSION:string;
export function analyzePatternOutcome(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_VERSION:string;
export function analyzePatternOutcomeV2(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V2_VERSION:string;
export function analyzePatternOutcomeV3(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V3_VERSION:string;
export function analyzePatternOutcomeV4(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V4_VERSION:string;
export function analyzePatternOutcomeV5(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V5_VERSION:string;
export function analyzePatternOutcomeV6(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V6_VERSION:string;
export function analyzePatternOutcomeV7(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V7_VERSION:string;
export function analyzePatternOutcomeV8(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V8_VERSION:string;
export function analyzePatternOutcomeV9(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_V9_VERSION:string;
export function analyzePatternOutcomeAssistantExtension(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_ASSISTANT_EXTENSION_VERSION:string;
export function analyzePatternOutcomeIntegrated(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_INTEGRATED_VERSION:string;
export function analyzePatternOutcomeEfficacy(...args:unknown[]):unknown;
export const PATTERN_OUTCOME_EFFICACY_VERSION:string;

export type TemporalInstant = CivilDate & {hh:number;mm:number;timeBasis:'UTC+09:00'};
export interface Wolun {solarYear:number;month:number;pillar:Pillar;startsAt:CivilDate & {hh:number;mm:number};endsBefore:CivilDate & {hh:number;mm:number};timeBasis:'UTC+09:00'}
export interface Ilun {date:CivilDate;pillar:Pillar;dayBoundary:'civil-midnight';timeBasis:'UTC+09:00'}
export interface TemporalCalendar {version:'temporal-calendar-v1';target:TemporalInstant;seun:AnnualPillar & {endsBefore:CivilDate & {hh:number;mm:number}};wolun:Wolun;ilun:Ilun}
export type TransitLayerId = 'daeun'|'seun'|'wolun'|'ilun';
export interface TemporalObservations {completeHour:boolean;effectsConfirmed:false;layers:{id:TransitLayerId;pillar:Pillar;stem:StemInfo & {stem:Stem;tenGod:TenGod};branch:{branch:Branch;element:Element;hiddenStems:(HiddenStem & {tenGod:TenGod})[]}}[];pairs:{left:TransitLayerId;right:TransitLayerId|Position;stemCombination:RelationSignal|null;stemRelation:ElementRelation;branchRelation:ElementRelation;branchSignals:RelationSignal[];repeatedBranch:boolean;effectsConfirmed:false}[];groups:{natal:(RelationSignal & {occurrences:{id:Position;branch:Branch}[]})[];combined:(RelationSignal & {occurrences:{id:Position|TransitLayerId;branch:Branch}[];newMembership:boolean;requiredTransitLayers:TransitLayerId[];effectsConfirmed:false})[]}}
export interface TemporalContext {version:'temporal-context-v1';calendar:TemporalCalendar;completeHour:boolean;birthBasis:BirthBasis;status:'diagnostic'|'partial'|'unavailable';reason:string|null;effectsConfirmed:false;selectionAuthority:false;score:null;limitations:string[];daeun:{status:'not-requested'|'unavailable'|'outside-bands'|'observed';reason:string|null;band:DecadeBand|null;calculation:MinuteDaeun|null};observations:TemporalObservations|null}
export interface PreciseDecadeInterval {nominalBand:DecadeBand;startsAt:TemporalInstant;endsBefore:TemporalInstant}
export interface PreciseDaeunTransition {policy:'daeun-calendar-month-v1';timeBasis:'UTC+09:00';precision:'minute-input-estimate';elapsed:{years:number;months:number;days:number;hours:number;minutes:number};referenceJeol:TemporalInstant;firstStartsAt:TemporalInstant;bands:PreciseDecadeInterval[]}
export interface PreciseTemporalContext extends Omit<TemporalContext,'version'|'daeun'> {version:'temporal-context-v2';daeun:TemporalContext['daeun'] & {transition:PreciseDaeunTransition|null;activeTransition:PreciseDecadeInterval|null}}
export const TEMPORAL_CALENDAR_VERSION:'temporal-calendar-v1';
export const TEMPORAL_CONTEXT_VERSION:'temporal-context-v1';
export function getWolun(solarYear:number,month:number):Wolun;
export function getIlun(date:CivilDate):Ilun;
export function getTemporalPillars(target:TemporalInstant):TemporalCalendar;
export function analyzeTemporalContext(input:{birth:BirthInput;birthBasis:BirthBasis;target:TemporalInstant;gender?:Gender|null;policy:'temporal-context-v1'}):TemporalContext;
export function analyzeTemporalContext(input:{birth:BirthInput & {period?:{start:[number,number];end:[number,number]}};birthBasis:BirthBasis;target:TemporalInstant;gender?:Gender|null;policy:'temporal-context-v2'}):PreciseTemporalContext;

export type ShinsalId = 'geopsal'|'jaesal'|'cheonsal'|'jisal'|'nyeonsal'|'wolsal'|'mangsin'|'jangseong'|'banan'|'yeokma'|'yukhae'|'hwagae'|'cheonEul'|'munchang'|'taegeuk'|'yangin'|'baekho'|'goegang'|'gongmang';
export interface ShinsalRule {id:ShinsalId;ruleId:string;basisPosition:Position;basisField:'stem'|'branch'|'text';basisValue:string;targets:string[];matchField:'branch'|'text';positions:Position[];observedPositions:Position[];missingPositions:Position[];matches:Position[];status:'observed'|'partial'}
export interface ShinsalResult {version:'shinsal-observations-v1';birthBasis:BirthBasis;completeHour:boolean;selectionAuthority:false;effectsConfirmed:false;score:null;status:'observed'|'partial'|'unavailable';observedPositions:Position[];missingPositions:Position[];voidBranches:Branch[]|null;rules:ShinsalRule[];observations:{id:ShinsalId;label:string;aliases:string[];ruleId:string;basis:{position:Position;field:'stem'|'branch'|'text';value:string};target:{position:Position;field:'branch'|'text';value:string};effectsConfirmed:false}[];limitations:string[]}
export const SHINSAL_VERSION:'shinsal-observations-v1';
export function analyzeShinsal(input:PolicyInput<'shinsal-observations-v1'>):ShinsalResult;
