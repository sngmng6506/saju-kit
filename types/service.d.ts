import type {BirthInput,BirthBasis,Gender,TemporalInstant,Pillar} from './index.js';
import type {InterpretationStatus,InterpretationDomain} from './interpretation.js';
import type {ChartProfile,KnowledgeResult,KnowledgeDetail} from './knowledge.js';
import type {EducationResult} from './education.js';
import type {HourInterval} from './hour-exploration.js';
export const CHART_SERVICE_VERSION:'chart-service-v1-preview';
export const HYPOTHETICAL_CHART_VERSION:'hypothetical-chart-v1-preview';
export const EXPLANATION_DATA_VERSION:'explanation-data-v1-preview';
export const DETAIL_CATALOG_VERSION:'detail-catalog-v1-preview';
export type ServiceModule='structure'|'profile'|'knowledge'|'education'|'explanation'|'detailEducation'|'relationship'|'deepReading'|'reference';
export type ExplanationTopic='overview'|'pattern'|'useful'|'temporal'|InterpretationDomain;
export const explanationTopics:readonly ExplanationTopic[];
export interface DetailConcept {id:string;category:string;label:string;definition:string;parentConceptId:string;details:Record<string,unknown>;scope:'traditional-concept';empiricallyValidated:false}
export function getDetailConcept(id:string):DetailConcept|null;
export function listDetailConcepts():DetailConcept[];
export interface DetailEducation {version:'detail-education-v1-preview';concepts:(DetailConcept&{examples:{kind:'observation'|'conditional-judgment';data:unknown}[];exampleStatus:'available'|'restricted'|'not-projected'})[];selectedConceptIds:string[];empiricallyValidated:false;limitations:string[]}
export interface ExplanationData {version:typeof EXPLANATION_DATA_VERSION;topic:ExplanationTopic;judgmentStatus:InterpretationStatus;scope:'restricted'|'conditional-symbolic-description';pillars:Record<'year'|'month'|'day'|'hour',Pillar|null>;common:Record<string,unknown>|null;topicData:Record<string,unknown>|null;temporal:Record<string,unknown>|null;actualOutcome:null;empiricallyValidated:false;independentlyValidated:false;limitations:string[]}
export type KinshipConvention='classical-male-chart'|'classical-female-chart';
export type RelationshipTopic='romance'|'marriage'|'parents'|'siblings'|'children'|'family';
export interface RelationshipKnowledge {version:'relationship-knowledge-v1-preview';topic:RelationshipTopic;label:string;convention:KinshipConvention|null;status:'restricted'|'diagnostic'|'partial';palaces:Record<string,unknown>[];sources:Record<string,unknown>[];actorLinks:Record<string,unknown>[];context:Record<string,unknown>|null;actualFamily:null;relationshipQuality:null;empiricallyValidated:false;limitations:string[]}
export type ReferencePosition='year'|'month'|'day'|'hour';
export type ReferenceDetail='summary'|'full';
export interface ReferenceService {version:'reference-service-v1-preview';detail:ReferenceDetail;status:'restricted'|'diagnostic'|'partial';completeHour:boolean;canonicalReference:'day';selectedPositions:ReferencePosition[];actors:Record<string,unknown>[];sources:Record<string,unknown>[];views:Record<string,unknown>[];graph:Record<string,unknown>|null;comparisons:Record<string,unknown>[];kinship:Record<string,unknown>|null;full:Record<string,unknown>|null;selectionAuthority:false;empiricallyValidated:false;limitations:string[]}
interface Options {referenceDetail?:ReferenceDetail;referencePositions?:ReferencePosition[];kinshipConvention?:KinshipConvention;relationshipTopic?:RelationshipTopic;include?:ServiceModule[];detail?:KnowledgeDetail;domains?:InterpretationDomain[];conceptIds?:string[];detailConceptIds?:string[];topic?:ExplanationTopic}
export interface ChartServiceInput extends Options {birth:BirthInput;birthBasis:BirthBasis;policy:typeof CHART_SERVICE_VERSION;target?:TemporalInstant;gender?:Gender|null}
export interface HypotheticalChartInput extends Options {birth:Omit<BirthInput,'hh'|'mm'>;candidateId:string;policy:typeof HYPOTHETICAL_CHART_VERSION}
export interface DeepReading {version:'deep-reading-v1-preview';status:ChartProfile['status'];headline:string;pattern:Record<string,unknown>|null;useful:Record<string,unknown>|null;objectives:Record<string,unknown>[];routes:{id:string;candidateId:string;ruleId:string;witnessId:string;kind:string;state:string;group:string;label:string;meaning:string|null;participants:Record<string,unknown>;conditions:unknown[];source:unknown;threat:unknown;effective:null}[];groups:Record<string,string[]>;recoveryLinks:{recoveryId:string;threatId:string|null;status:'linked'|'ambiguous'|'unresolved';threatState:string|null;recoveryState:string;effective:null}[];alternatives:Record<string,unknown>[];conditions:{routeId:string;index:number;condition:unknown;routeState:string;satisfied:null}[];empiricallyValidated:false;actualOutcome:null;limitations:string[]}
interface Modules {structure:Record<string,unknown>;profile:ChartProfile;knowledge:KnowledgeResult;education:EducationResult;explanation:ExplanationData;detailEducation:DetailEducation;relationship:RelationshipKnowledge;deepReading:DeepReading;reference:ReferenceService}
export interface ChartServiceResult {version:typeof CHART_SERVICE_VERSION;birthBasis:BirthBasis;completeHour:boolean;pillars:Record<'year'|'month'|'day'|'hour',Pillar|null>;included:ServiceModule[];judgmentStatus:InterpretationStatus|null;modules:Partial<Modules>;empiricallyValidated:false;limitations:string[]}
export interface HypotheticalProvenance {kind:'hypothetical-hour-candidate';candidateId:string;birthTimeVerified:false;calculationBasis:'fully-specified-hypothetical-chart';intervals:HourInterval[]}
type Marked<T>=T&{provenance:HypotheticalProvenance;limitations:string[]};
type MarkedKnowledge=Marked<KnowledgeResult>&{result:Marked<KnowledgeResult['result']>};
export interface HypotheticalChartResult extends Omit<ChartServiceResult,'version'|'birthBasis'|'modules'> {version:typeof HYPOTHETICAL_CHART_VERSION;birthBasis:'hypothetical-chart';birthTimeVerified:false;provenance:HypotheticalProvenance;modules:Partial<{[K in keyof Modules]:K extends 'knowledge'?MarkedKnowledge:Marked<Modules[K]>}>}
export function analyzeChartService(input:ChartServiceInput):ChartServiceResult;
export function analyzeHypotheticalChart(input:HypotheticalChartInput):HypotheticalChartResult;

export const REFERENCE_TRANSIT_SERVICE_VERSION:'reference-transit-service-v1-preview';
export const REFERENCE_TRANSIT_TIMELINE_VERSION:'reference-transit-timeline-v1-preview';
interface ReferenceTemporalOptions {birth:BirthInput;birthBasis:BirthBasis;gender?:Gender|null;referencePositions?:ReferencePosition[];convention?:KinshipConvention}
export interface ReferenceTransitServiceInput extends ReferenceTemporalOptions {policy:typeof REFERENCE_TRANSIT_SERVICE_VERSION;target:TemporalInstant;referenceDetail?:ReferenceDetail}
export interface ReferenceTransitServiceResult {version:typeof REFERENCE_TRANSIT_SERVICE_VERSION;detail:ReferenceDetail;status:'unavailable'|'partial'|'diagnostic';completeHour:boolean;calendar:Record<string,unknown>;daeun:Record<string,unknown>;canonicalReference:'day';referencePositions:ReferencePosition[];actors:Record<string,unknown>[];arrivals:Record<string,unknown>[];references:Record<string,unknown>[];pairs:Record<string,unknown>[];graph:Record<string,unknown>|null;groups:Record<string,unknown>[];families:Record<string,unknown>[];kinship:Record<string,unknown>|null;full:Record<string,unknown>|null;selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export interface ReferenceTransitTimelineInput extends ReferenceTemporalOptions {policy:typeof REFERENCE_TRANSIT_TIMELINE_VERSION;targets:TemporalInstant[]}
export interface ReferenceTimelineFeature {id:string;kind:'edge'|'path'|'group'|'kinship-arrival';[key:string]:unknown}
export interface ReferenceTimelineFrame {target:TemporalInstant;status:'unavailable'|'partial'|'diagnostic';daeun:Record<string,unknown>;calendar:Record<string,unknown>;anchors:{position:ReferencePosition;available:boolean;anchorId:string|null}[];features:ReferenceTimelineFeature[];kinship:Record<string,unknown>|null}
export interface ReferenceTimelineTransition {from:TemporalInstant;to:TemporalInstant;status:'unavailable'|'partial'|'diagnostic';appeared:string[];disappeared:string[];retained:string[];modified:string[];effectiveChange:null}
export interface ReferenceTransitTimelineResult {version:typeof REFERENCE_TRANSIT_TIMELINE_VERSION;scope:'sampled-observation-difference';referencePositions:ReferencePosition[];frames:ReferenceTimelineFrame[];transitions:ReferenceTimelineTransition[];selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzeReferenceTransitService(input:ReferenceTransitServiceInput):ReferenceTransitServiceResult;
export function analyzeReferenceTransitTimeline(input:ReferenceTransitTimelineInput):ReferenceTransitTimelineResult;

export const CHART_PAIR_SERVICE_VERSION:'chart-pair-service-v1-preview';
export type ChartPairSide='left'|'right';
export interface ChartPairParticipant {birth:BirthInput;birthBasis:BirthBasis;gender?:Gender|null}
export interface ChartPairServiceInput {left:ChartPairParticipant;right:ChartPairParticipant;policy:typeof CHART_PAIR_SERVICE_VERSION;target?:TemporalInstant;detail?:ReferenceDetail;referencePositions?:ReferencePosition[]}
export interface ChartPairRoleCoverage {status:'restricted'|'observed'|'identity-unresolved'|'no-selected-role-observed';observed:number;unresolved:number}
export interface ChartPairFunctionalView {side:ChartPairSide;sourceSide:ChartPairSide;judgmentStatus:InterpretationStatus;profile:ChartProfile;scope:string;actualImpact:null;elementMatches:Record<string,unknown>[];roleInteractions:Record<string,unknown>[];unresolvedRoleIds:string[];roleCoverage:ChartPairRoleCoverage}
export interface ChartPairServiceResult {version:typeof CHART_PAIR_SERVICE_VERSION;detail:ReferenceDetail;status:'restricted'|'diagnostic'|'partial';completeHour:Record<ChartPairSide,boolean>;referencePositions:ReferencePosition[];actors:Record<string,unknown>[];pairs:Record<string,unknown>[];references:Record<string,unknown>[];contacts:Record<string,unknown>|null;graph:Record<string,unknown>|null;functional:Record<ChartPairSide,ChartPairFunctionalView>|null;temporal:Record<string,unknown>|null;full:Record<string,unknown>|null;selectionAuthority:false;empiricallyValidated:false;relationshipQuality:null;compatibilityScore:null;limitations:string[]}
export function analyzeChartPairService(input:ChartPairServiceInput):ChartPairServiceResult;

export const AUXILIARY_SERVICE_VERSION:'auxiliary-service-v1-preview';
export interface AuxiliaryServiceInput {birth:BirthInput;birthBasis:BirthBasis;policy:typeof AUXILIARY_SERVICE_VERSION;target?:TemporalInstant;gender?:Gender|null;convention?:KinshipConvention;detail?:ReferenceDetail;referencePositions?:ReferencePosition[]}
export interface AuxiliaryServiceResult {version:typeof AUXILIARY_SERVICE_VERSION;detail:ReferenceDetail;status:'restricted'|'diagnostic'|'partial';completeHour:boolean;referencePositions:ReferencePosition[];canonicalReference:'day';judgmentStatus:InterpretationStatus;scope:string;judgment:Record<string,unknown>;actors:Record<string,unknown>[];palaces:Record<string,unknown>[];lifeStages:{references:Record<string,unknown>[];dayRelative:string[];ownPillar:string[]};shinsal:{status:string;sources:Record<string,unknown>[];rules:Record<string,unknown>[];observations:Record<string,unknown>[];targetGroups:Record<string,unknown>[];voidBranches:string[]|null;links:Record<string,unknown>[]};kinship:Record<string,unknown>[];roles:Record<string,unknown>[];unresolvedRoleIds:string[];functionalLinks:Record<string,unknown>[];temporal:Record<string,unknown>|null;full:Record<string,unknown>|null;selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzeAuxiliaryService(input:AuxiliaryServiceInput):AuxiliaryServiceResult;

export const INTERPRETATION_SYNTHESIS_SERVICE_VERSION:'interpretation-synthesis-service-v1-preview';
export interface InterpretationSynthesisServiceInput {birth:BirthInput;birthBasis:BirthBasis;policy:typeof INTERPRETATION_SYNTHESIS_SERVICE_VERSION;target?:TemporalInstant;gender?:Gender|null;convention?:KinshipConvention;detail?:ReferenceDetail}
export interface InterpretationSynthesisServiceResult {version:typeof INTERPRETATION_SYNTHESIS_SERVICE_VERSION;detail:ReferenceDetail;status:'restricted'|'ordinary'|'special'|'family-unresolved';judgmentStatus:InterpretationStatus;judgment:Record<string,unknown>;priority:Record<string,unknown>;units:Record<string,unknown>[];routes:DeepReading['routes'];objectives:Record<string,unknown>[];actors:Record<string,unknown>[];conflictReview:Record<string,unknown>[];recoveryLinks:DeepReading['recoveryLinks'];conditions:DeepReading['conditions'];special:Record<string,unknown>|null;alternatives:Record<string,unknown>[];methodReview:Record<string,unknown>|null;domains:Record<string,unknown>|null;auxiliary:Record<string,unknown>|null;temporal:Record<string,unknown>|null;full:Record<string,unknown>|null;selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeInterpretationSynthesisService(input:InterpretationSynthesisServiceInput):InterpretationSynthesisServiceResult;

export const FOCUSED_EXPLANATION_VERSION:'focused-explanation-v1-preview';
export type FocusedExplanationTopic=ExplanationTopic|'shinsal'|'lifeStages'|'kinship'|'methods';
export const focusedExplanationTopics:readonly FocusedExplanationTopic[];
export interface FocusedExplanationInput extends Omit<InterpretationSynthesisServiceInput,'policy'|'detail'> {policy:typeof FOCUSED_EXPLANATION_VERSION;topics?:FocusedExplanationTopic[]}
export interface FocusedExplanationResult {version:typeof FOCUSED_EXPLANATION_VERSION;sourceVersion:typeof INTERPRETATION_SYNTHESIS_SERVICE_VERSION;topics:FocusedExplanationTopic[];status:InterpretationSynthesisServiceResult['status'];judgmentStatus:InterpretationStatus;pillars:Record<'year'|'month'|'day'|'hour',Pillar|null>;core:Pick<InterpretationSynthesisServiceResult,'judgment'|'units'|'routes'|'objectives'|'actors'|'conflictReview'|'recoveryLinks'|'conditions'|'special'|'alternatives'|'priority'>;methods:Record<string,unknown>|null;domains:Record<string,unknown>|null;auxiliary:Record<string,unknown>|null;temporal:Record<string,unknown>|null;coverage:Record<string,unknown>;selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeFocusedExplanation(input:FocusedExplanationInput):FocusedExplanationResult;

export const PREPARED_INTERPRETATION_VERSION:'prepared-interpretation-v1-preview';
export interface PreparedInterpretationInput extends Omit<FocusedExplanationInput,'policy'|'topics'> {policy:typeof PREPARED_INTERPRETATION_VERSION}
export interface PreparedInterpretation {readonly version:typeof PREPARED_INTERPRETATION_VERSION;readonly disposed:boolean;readonly hasTarget:boolean;explain(topics?:FocusedExplanationTopic[]):FocusedExplanationResult;dispose():void}
export function prepareInterpretation(input:PreparedInterpretationInput):PreparedInterpretation;

export const QUESTION_ROUTING_VERSION:'question-routing-v1-preview';
export interface QuestionRoutingInput {policy:typeof QUESTION_ROUTING_VERSION;question:string;language?:'auto'|'ko'|'ja'|'en';hasTarget?:boolean}
export interface QuestionRoutingResult {version:typeof QUESTION_ROUTING_VERSION;status:'suggested'|'clarification-required'|'requires-pair'|'outside-scope'|'target-confirmation-required';candidateTopics:FocusedExplanationTopic[];topics:FocusedExplanationTopic[];matches:{topic:FocusedExplanationTopic;language:'ko'|'ja'|'en';term:string}[];flags:string[];requiresTarget:boolean;hasTarget:boolean;selectionAuthority:false;limitations:string[]}
export function routeExplanationQuestion(input:QuestionRoutingInput):QuestionRoutingResult;

export const EXPLANATION_CONTRACT_VERSION:'explanation-contract-v1-preview';
export type ExplanationClaimKind='judgment'|'structural'|'conditional'|'symbolic'|'temporal'|'limitation';
export interface ExplanationEvidenceReference {id:string;kind:ExplanationClaimKind;path:(string|number)[]}
export interface ExplanationContract {version:typeof EXPLANATION_CONTRACT_VERSION;language:'ko'|'ja'|'en';status:FocusedExplanationResult['status'];instructions:string[];packet:FocusedExplanationResult;references:ExplanationEvidenceReference[];responseShape:Record<string,unknown>;allowedKinds:ExplanationClaimKind[];selectionAuthority:false;semanticValidation:false}
export interface ExplanationClaim {kind:ExplanationClaimKind;text:string;evidenceIds:string[]}
export interface ExplanationResponse {claims:ExplanationClaim[];limitationsAcknowledged:true}
export interface ExplanationResponseValidation {valid:boolean;issues:{code:string;index:number|null}[];semanticValidation:false;requiresSemanticReview:true}
export function createExplanationContract(input:{policy:typeof EXPLANATION_CONTRACT_VERSION;packet:FocusedExplanationResult;language?:'ko'|'ja'|'en'}):ExplanationContract;
export function validateExplanationResponse(contract:ExplanationContract,response:unknown):ExplanationResponseValidation;

export const EXPLANATION_SESSION_VERSION:'explanation-session-v1-preview';
export interface ExplanationSessionInput extends Omit<PreparedInterpretationInput,'policy'> {policy:typeof EXPLANATION_SESSION_VERSION;language?:'ko'|'ja'|'en'}
export interface ExplanationTurn {readonly sequence:number}
export type ExplanationSessionQuestionResult={status:'ready';turn:ExplanationTurn;contract:ExplanationContract;route:QuestionRoutingResult|null}|{status:'needs-review';turn:null;contract:null;route:QuestionRoutingResult};
export interface ExplanationSession {readonly version:typeof EXPLANATION_SESSION_VERSION;readonly disposed:boolean;readonly hasTarget:boolean;ask(question:string):ExplanationSessionQuestionResult;select(topics:FocusedExplanationTopic[]):Extract<ExplanationSessionQuestionResult,{status:'ready'}>;validate(turn:ExplanationTurn,response:unknown):ExplanationResponseValidation;finish(turn:ExplanationTurn):boolean;dispose():void}
export function createExplanationSession(input:ExplanationSessionInput):ExplanationSession;

export const EXPLANATION_COVERAGE_VERSION:'explanation-coverage-v1-preview';
export interface ExplanationCoverageGroup {id:string;level:'required'|'conditional'|'optional';evidenceIds:string[]}
export interface ExplanationCoverage {version:typeof EXPLANATION_COVERAGE_VERSION;groups:ExplanationCoverageGroup[];selectionAuthority:false;semanticValidation:false}
export interface ExplanationCoverageReview extends Omit<ExplanationCoverage,'groups'> {groups:(ExplanationCoverageGroup&{citedIds:string[];missingIds:string[]})[];structural:ExplanationResponseValidation;missingRequired:string[];requiredGroupsReferenced:boolean;requiresSemanticReview:true}
export function buildExplanationCoverage(contract:ExplanationContract):ExplanationCoverage;
export function reviewExplanationCoverage(contract:ExplanationContract,response:unknown):ExplanationCoverageReview;

export const EXPLANATION_REPAIR_VERSION:'explanation-repair-v1-preview';
export interface ExplanationRepairRequest {mode:'complete-missing-groups'|'regenerate';nextAttempt:1;missingGroups:{id:string;evidenceIds:string[]}[];structuralIssues:{code:string;index:number|null}[];instructions:string[]}
export type ExplanationRepairPlan={version:typeof EXPLANATION_REPAIR_VERSION;attempt:0|1;maxRepairs:1;review:ExplanationCoverageReview;semanticValidation:false;requiresSemanticReview:true}&({status:'repair-requested';request:ExplanationRepairRequest}|{status:'ready-for-semantic-review'|'incomplete';request:null});
export function planExplanationRepair(contract:ExplanationContract,response:unknown,options?:{attempt?:0|1}):ExplanationRepairPlan;

export const COMPOUND_EXPLANATION_VERSION:'compound-explanation-v1-preview';
export interface CompoundExplanationInput extends Omit<InterpretationSynthesisServiceInput,'policy'> {policy:typeof COMPOUND_EXPLANATION_VERSION}
export interface CompoundRouteRef {routeId:string;state:string}
export interface CompoundSupportLoss {groupId:string;targetId:string|null;state:'all-observed-alternatives-lost';lost:CompoundRouteRef[];remaining:CompoundRouteRef[]}
export interface CompoundRecoveryLoss {threat:CompoundRouteRef;state:'all-observed-alternatives-lost';lost:CompoundRouteRef[];remaining:CompoundRouteRef[]}
export interface CompoundDependency {actorId:string;anchorAlias:boolean;roles:(CompoundRouteRef&{role:string;kind:string})[];supportLosses:CompoundSupportLoss[];recoveryLosses:CompoundRecoveryLoss[];necessityConfirmed:null}
export type CompoundPairGroup={kind:'support';groupId:string;targetId:string|null;routes:CompoundRouteRef[]}|{kind:'recovery';threat:CompoundRouteRef;routes:CompoundRouteRef[]};
export interface CompoundPairDependency {actorIds:string[];groups:CompoundPairGroup[];necessityConfirmed:null}
export interface CompoundAllocationSample {support:number;rescues:number[];obligations:Record<string,number[]>;netEffectConfirmed:null}
export interface CompoundAllocation {status:string;assumption?:unknown;searchStatus?:string;exhaustive:boolean;feasibleCount?:number;stopReason:string|null;frontier:CompoundAllocationSample[];frontierScope:unknown;selectedPlan:null}
export interface CompoundCandidate {candidateId:string;dependencies:CompoundDependency[];pairDependencies:CompoundPairDependency[];allocation:{observed:CompoundAllocation|null;supportedOnly:CompoundAllocation|null};routeDictionary:CompoundRouteRef[];obligationDictionary:unknown[];effective:null}
export interface CompoundExplanationResult {version:typeof COMPOUND_EXPLANATION_VERSION;packet:InterpretationSynthesisServiceResult;compound:{version:typeof COMPOUND_EXPLANATION_VERSION;scope:'natal-selected-ordinary-candidates';status:'diagnostic'|'out-of-scope';candidates:CompoundCandidate[];selectionAuthority:false;effective:null;limitations:string[]}}
export function analyzeCompoundExplanation(input:CompoundExplanationInput):CompoundExplanationResult;

export const DOMAIN_EXPLANATION_VERSION:'domain-explanation-v1-preview';
export type DomainExplanationTopic='wealth'|'career'|'social'|'relationships'|'disposition'|'learning';
export interface DomainExplanationInput extends Omit<CompoundExplanationInput,'policy'> {policy:typeof DOMAIN_EXPLANATION_VERSION}
export interface DomainRouteContext {routeId:string;candidateId:string;ruleId:string;domains:DomainExplanationTopic[];mechanism:string;label:string;meaning:string;kind:string;state:string;stateMeaning:string;functionMeaning:string;conditions:unknown[];threat:unknown;source:unknown;mappingAuthority:'editorial-topic-association';effective:null;actualOutcome:null}
export interface DomainCompoundIndex {routeIds:string[];dependencies:number[];pairDependencies:number[];observedPlans:number[];supportedPlans:number[]}
export interface DomainExplanationCandidate {candidateId:string;routes:DomainRouteContext[];domains:Partial<Record<DomainExplanationTopic,DomainCompoundIndex>>;effective:null}
export interface DomainExplanationResult {version:typeof DOMAIN_EXPLANATION_VERSION;packet:CompoundExplanationResult['packet'];compound:CompoundExplanationResult['compound'];domainContext:{scope:'natal-selected-ordinary-candidates';status:'diagnostic'|'out-of-scope';candidates:DomainExplanationCandidate[];selectionAuthority:false;actualOutcome:null;limitations:string[]}}
export function analyzeDomainExplanation(input:DomainExplanationInput):DomainExplanationResult;

export const TEMPORAL_EXPLANATION_VERSION:'temporal-explanation-v1-preview';
export interface TemporalExplanationInput extends Omit<DomainExplanationInput,'policy'|'target'> {policy:typeof TEMPORAL_EXPLANATION_VERSION;target:TemporalInstant}
export interface TemporalDomainRow {kind:'existing'|'single'|'joint';layers:string[];natalRouteId:string|null;evidence:Record<string,unknown>;domains:DomainExplanationTopic[];actualImpact:null}
export interface TemporalDependencyLink {candidateId:string;kind:'single'|'pair';dependencyIndex:number;contacts:{rowIndex:number;signalIndices:number[]}[];necessityConfirmed:null;actualImpact:null}
export type TemporalAlternativeLink={rowIndex:number;candidateId:string;requiredTransitLayers:string[];actualImpact:null;replacementConfirmed:null;dependencies:{kind:'single'|'pair';index:number}[]}&({kind:'rescue-threat';threat:{kind:'natal';routeId:string}|{kind:'temporal';rowIndex:number}|null}|{kind:'same-rule-target-support';natalRouteIds:string[]});
export interface TemporalExplanationResult extends Omit<DomainExplanationResult,'version'> {version:typeof TEMPORAL_EXPLANATION_VERSION;temporalContext:{scope:'selected-ordinary-temporal-context';status:'diagnostic'|'out-of-scope';rows:TemporalDomainRow[];domains:Partial<Record<DomainExplanationTopic,{existing:number[];single:number[];joint:number[]}>>;unmapped:number[];dependencies:TemporalDependencyLink[];alternatives:TemporalAlternativeLink[];actualImpact:null;selectionAuthority:false;limitations:string[]}}
export function analyzeTemporalExplanation(input:TemporalExplanationInput):TemporalExplanationResult;

export const TEMPORAL_EXPLANATION_TIMELINE_VERSION:'temporal-explanation-timeline-v1-preview';
export interface TemporalExplanationTimelineInput extends Omit<TemporalExplanationInput,'policy'|'target'> {policy:typeof TEMPORAL_EXPLANATION_TIMELINE_VERSION;targets:TemporalInstant[]}
export interface TemporalTimelineDelta {appeared:string[];disappeared:string[];retained:string[];modified:string[]}
export interface TemporalTimelineComparison extends TemporalTimelineDelta {status:'diagnostic'|'out-of-scope';effectiveChange:null}
export interface TemporalTimelineFrame {target:TemporalInstant;packet:Partial<TemporalExplanationResult['packet']>;compound?:TemporalExplanationResult['compound'];domainContext?:TemporalExplanationResult['domainContext'];temporalContext:TemporalExplanationResult['temporalContext'];status:'diagnostic'|'out-of-scope';features:{id:string;rowIndex:number;kind:TemporalDomainRow['kind'];candidateId:string;domains:DomainExplanationTopic[]}[];rescues:{id:string;candidateId:string;rescueId:string;threat:{kind:'natal'|'temporal';id:string}|null;domains:DomainExplanationTopic[];actualImpact:null}[]}
export interface TemporalExplanationTimelineResult {version:typeof TEMPORAL_EXPLANATION_TIMELINE_VERSION;sourceVersion:typeof TEMPORAL_EXPLANATION_VERSION;scope:'sampled-observation-difference';shared:{packet:Partial<TemporalExplanationResult['packet']>;compound?:TemporalExplanationResult['compound'];domainContext?:TemporalExplanationResult['domainContext']};frames:TemporalTimelineFrame[];transitions:(TemporalTimelineComparison&{fromIndex:number;toIndex:number;domains:Partial<Record<DomainExplanationTopic,TemporalTimelineDelta>>;layerSets:Record<string,TemporalTimelineDelta>;rescues:TemporalTimelineComparison})[];selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzeTemporalExplanationTimeline(input:TemporalExplanationTimelineInput):TemporalExplanationTimelineResult;

export const MULTI_PERSPECTIVE_EXPLANATION_VERSION:'multi-perspective-explanation-v1-preview';
export interface MultiPerspectiveExplanationInput extends Omit<DomainExplanationInput,'policy'|'target'> {policy:typeof MULTI_PERSPECTIVE_EXPLANATION_VERSION;referencePositions?:ReferencePosition[];referenceDetail?:ReferenceDetail;kinshipConvention?:KinshipConvention}
export type PerspectiveRelation='self'|'generationReceived'|'generationGiven'|'controlReceived'|'controlGiven'|'peer';
export interface PerspectiveParticipant {role:string;actorId:string;status:'bound'|'unbound';relation:PerspectiveRelation|null;relativeTenGod:string|null;canonicalTenGod:string|null}
export interface PerspectiveRoute {routeId:string;candidateId:string;kind:string;state:string;participants:PerspectiveParticipant[];anchorRoles:string[];effective:null}
export interface PerspectiveRouteView {position:ReferencePosition;available:boolean;anchorId:string|null;routes:PerspectiveRoute[]}
export interface PerspectiveContextBase {status:ReferenceService['status'];canonicalReference:'day';selectionAuthority:false;actualImpact:null}
export interface PerspectiveRouteContext extends PerspectiveContextBase {views:PerspectiveRouteView[]}
export interface PerspectiveFunctionalDetail {generationReceived:string[];controlReceived:string[];generationGiven:string[];controlGiven:string[];peer:string[];roots:unknown[];month:unknown;forceProfile:unknown;pathIds:string[];sharedRootIds:string[];routeGroups:Record<string,{direct:string[];contextual:string[]}>;actorGroups:Partial<Record<PerspectiveRelation,Record<string,{routeId:string;candidateId:string;role:string;kind:string;state:string}[]>>>;effective:null}
export interface PerspectiveFunctionalContext extends PerspectiveContextBase {limitations:string[];views:{position:ReferencePosition;available:boolean;anchorId:string|null;context:PerspectiveFunctionalDetail|null}[];sharedRoots:{actorId:string;uses:{anchorId:string;match:unknown;role:unknown;clashExposed:unknown}[];independentSupplyConfirmed:null}[];routeCrossIndex:{routeId:string;candidateId:string;kind:string;state:string;views:{position:ReferencePosition;anchorId:string;anchorRoles:string[];participantRelations:PerspectiveParticipant[]}[];effective:null}[]}
export interface MultiPerspectiveExplanationResult extends Omit<DomainExplanationResult,'version'> {version:typeof MULTI_PERSPECTIVE_EXPLANATION_VERSION;reference:ReferenceService;routeContext:PerspectiveRouteContext;functionalContext:PerspectiveFunctionalContext}
export function analyzeMultiPerspectiveExplanation(input:MultiPerspectiveExplanationInput):MultiPerspectiveExplanationResult;

export const PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION:'perspective-synthesis-explanation-v1-preview';
export interface PerspectiveSynthesisExplanationInput extends Omit<MultiPerspectiveExplanationInput,'policy'> {policy:typeof PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION}
export interface PerspectiveLabel {relation:PerspectiveRelation|null;tenGod:string|null}
export interface PerspectiveSynthesisBase extends PerspectiveContextBase {limitations:string[];tensions:{candidateId:string;actorId:string;positiveRouteId:string;positiveRole:string;positiveState:string;damageRouteId:string;damageState:string;effectiveInterference:null;views:{position:ReferencePosition;positiveRoles:string[];damageRoles:string[];actorRelation:PerspectiveRelation|null}[]}[];recoveries:{candidateId:string;recoveryId:string;threatId:string;status:'linked';threatState:string|null;recoveryState:string;effective:null;views:{position:ReferencePosition;rescueRoles:string[];threatRoles:string[]}[]}[]}
export interface CompactPerspectiveSynthesis extends PerspectiveSynthesisBase {viewPositions:ReferencePosition[];evidence:{routeId:string;candidateId:string;nativeState:string;anchorRoles:string[][];participants:{role:string;actorId:string;views:(PerspectiveLabel&{bound:boolean})[]}[]}[];pairIndex:{left:number;right:number;sharedRootIds:string[]}[]}
export interface ExpandedPerspectiveSynthesis extends PerspectiveSynthesisBase {pairs:{left:ReferencePosition;right:ReferencePosition;sharedRootIds:string[];routes:{routeId:string;candidateId:string;nativeState:string;leftAnchorRoles:string[];rightAnchorRoles:string[];participants:{role:string;actorId:string;left:PerspectiveLabel;right:PerspectiveLabel;relationChanged:boolean|null;tenGodChanged:boolean|null}[];judgmentDisagreement:false}[]}[]}
export interface PerspectiveSynthesisExplanationResult extends Omit<MultiPerspectiveExplanationResult,'version'> {version:typeof PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION;synthesis:CompactPerspectiveSynthesis}
export function analyzePerspectiveSynthesisExplanation(input:PerspectiveSynthesisExplanationInput):PerspectiveSynthesisExplanationResult;
export function expandPerspectiveSynthesis(compact:CompactPerspectiveSynthesis):ExpandedPerspectiveSynthesis;

export const UNIFIED_EXPLANATION_VERSION:'unified-explanation-v1-preview';
export interface UnifiedExplanationInput extends Omit<PerspectiveSynthesisExplanationInput,'policy'> {policy:typeof UNIFIED_EXPLANATION_VERSION;targets?:TemporalInstant[]}
export interface UnifiedExplanationResult {version:typeof UNIFIED_EXPLANATION_VERSION;scope:'integrated-native-evidence';chart:{pillars:ChartServiceResult['pillars'];completeHour:boolean;structure:Record<string,unknown>};natal:PerspectiveSynthesisExplanationResult;temporal:TemporalExplanationTimelineResult|null;natalReferences:{packet:(keyof InterpretationSynthesisServiceResult)[];sections:('compound'|'domainContext')[]};selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeUnifiedExplanation(input:UnifiedExplanationInput):UnifiedExplanationResult;
export function restoreUnifiedTemporal(result:UnifiedExplanationResult):TemporalExplanationTimelineResult|null;

export const UNIFIED_EVIDENCE_VERSION:'unified-evidence-v1-preview';
export interface UnifiedEvidenceReference {id:string;kind:ExplanationClaimKind;path:(string|number)[];scope?:'shared-temporal'|'frame'|'transition';frameIndex?:number;fromIndex?:number;toIndex?:number}
export interface UnifiedEvidenceIndex {version:typeof UNIFIED_EVIDENCE_VERSION;sourceVersion:typeof UNIFIED_EXPLANATION_VERSION;status:InterpretationSynthesisServiceResult['status'];references:UnifiedEvidenceReference[];selectionAuthority:false;semanticValidation:false;limitations:string[]}
export function createUnifiedEvidenceIndex(result:UnifiedExplanationResult):UnifiedEvidenceIndex;
export function resolveUnifiedEvidence(result:UnifiedExplanationResult,index:UnifiedEvidenceIndex,id:string):unknown;

export const UNIFIED_TOPIC_VERSION:'unified-topic-v1-preview';
export type UnifiedExplanationTopic='overview'|'pattern'|'useful'|DomainExplanationTopic|'perspectives'|'temporal';
export const unifiedExplanationTopics:readonly UnifiedExplanationTopic[];
export interface UnifiedTopicEvidence {version:typeof UNIFIED_TOPIC_VERSION;sourceVersion:typeof UNIFIED_EXPLANATION_VERSION;topic:UnifiedExplanationTopic;status:InterpretationSynthesisServiceResult['status'];frameIndices:number[];candidateIds:string[];topicRouteIds:string[];evidence:(UnifiedEvidenceReference&{reasons:string[];value:unknown})[];selectionAuthority:false;semanticValidation:false;limitations:string[]}
export function selectUnifiedTopicEvidence(result:UnifiedExplanationResult,options:{policy:typeof UNIFIED_TOPIC_VERSION;topic:UnifiedExplanationTopic;frameIndices?:number[]}):UnifiedTopicEvidence;

export const FLOW_EXPLANATION_VERSION:'flow-explanation-v1-preview';
export interface FlowExplanationInput extends Omit<UnifiedExplanationInput,'policy'|'targets'> {policy:typeof FLOW_EXPLANATION_VERSION}
export interface FlowRepresentativeRef {groupIndex:number;representativeIndex:number}
export interface FlowExplanationResult {version:typeof FLOW_EXPLANATION_VERSION;sourceVersion:typeof UNIFIED_EXPLANATION_VERSION;status:InterpretationSynthesisServiceResult['status'];unified:UnifiedExplanationResult;flow:{version:string;status:'restricted'|'partial'|'diagnostic';nodes:unknown[];occurrences:unknown[];edges:unknown[];groups:unknown[];pressureReviews:unknown[];coverage:{totalChains:number;focusedChains:number;representatives:number;uniqueRepresentativeChains?:number};selectionAuthority:false;effectiveFlow:null;limitations:string[]};routeLinks:{routeId:string;candidateId:string;kind:string;state:string;roles:{role:string;actorId:string|null;bound:boolean}[];representativeRefs:(FlowRepresentativeRef&{sharedActorIds:string[]})[];pressureRefs:{index:number;occurrenceEdgeIds:string[]}[];scope:'participant-context-only';effective:null}[];usefulContext:{nativeUseful:unknown;nativeAssistant:unknown;elementMatchedActorIds:string[];preferredAssistantObserved:boolean|null;specialFamily:string|null;actualSupport:null}|null;palaceContext:{position:ReferencePosition;available:boolean;actorIds:string[];routeIds:string[];representativeRefs:FlowRepresentativeRef[];effective:null}[];selectionAuthority:false;effectiveFlow:null;limitations:string[]}
export function analyzeFlowExplanation(input:FlowExplanationInput):FlowExplanationResult;

export const PALACE_EXPLANATION_VERSION:'palace-explanation-v1-preview';
export interface PalaceExplanationInput extends Omit<UnifiedExplanationInput,'policy'> {policy:typeof PALACE_EXPLANATION_VERSION;convention?:KinshipConvention}
export interface PalaceExplanationResult {version:typeof PALACE_EXPLANATION_VERSION;status:InterpretationSynthesisServiceResult['status'];unified:UnifiedExplanationResult;palaceContext:{version:string;status:string;palaces:unknown[];unboundParticipants:unknown[];frames:unknown[];selectionAuthority:false;actualImpact:null;limitations:string[]};relationContext:{version:string;status:string;edges:unknown[];pairs:unknown[];routeBindings:unknown[];recoveries:unknown[];tensions:unknown[];selectionAuthority:false;actualImpact:null;limitations:string[]};kinship:{version:string;status:string;kinshipStatus:string;sources:unknown[];contrasts:unknown[];actualFamily:null;relationshipQuality:null;selectionAuthority:false;limitations:string[]};temporalContext:{frames:unknown[];transitions:unknown[];limitations:string[]};selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzePalaceExplanation(input:PalaceExplanationInput):PalaceExplanationResult;

export const SOURCE_EXPLANATION_VERSION:'source-explanation-v1-preview';
export interface SourceExplanationInput {policy:typeof SOURCE_EXPLANATION_VERSION;birth:UnifiedExplanationInput['birth'];birthBasis:UnifiedExplanationInput['birthBasis']}
export interface SourceExplanationResult {version:typeof SOURCE_EXPLANATION_VERSION;status:'restricted'|'diagnostic'|'native-evidence-unavailable';inventory:unknown;views:Record<string,unknown>|null;actors:{actorId:string;role:string;layer:string;tendencyFrontier:boolean;seasonalRefs:{groupId:string;stem:string;scope:'exact-visible'|'exact-hidden'}[];actualFavorability:null}[];edges:{edgeId:string;from:string;to:string;kind:string;tendencyRefs:{actorId:string;orientation:string}[];roleRefs:{role:string;orientation:string}[];clauseRefs:string[];nativeProofScope:string;modeledState:string|null;meaning:string;actualEffect:null}[];routes:unknown[];summary:{sharedObservationEdges:number;seasonalContactContexts:number;maskLossContexts:number;logicalConflictStatus:'not-established';confirmedConflicts:null}|null;selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeSourceExplanation(input:SourceExplanationInput):SourceExplanationResult;

export const NAYIN_TAIYUAN_VERSION:'nayin-taiyuan-v1-preview';
export const MINGGONG_SHENGONG_VERSION:'minggong-shengong-v1-preview';
export const MINOR_LUCK_VERSION:'minor-luck-v1-preview';
export interface AuxiliaryCycleInput {birth:UnifiedExplanationInput['birth'];birthBasis:UnifiedExplanationInput['birthBasis']}
export interface NayinValue {index:number;pairIndex:number;name:string;hanja:string;element:string;effective:null}
export function lookupNayin(pillar:{stem:string;branch:string;text:string}):NayinValue;
export function analyzeNayinTaiyuan(input:AuxiliaryCycleInput&{policy:typeof NAYIN_TAIYUAN_VERSION}):{version:typeof NAYIN_TAIYUAN_VERSION;status:string;pillars:unknown[];relations:unknown[];taiyuan:unknown[];selectionAuthority:false;actualOutcome:null;limitations:string[]};
export function analyzeMinggongShengong(input:AuxiliaryCycleInput&{policy:typeof MINGGONG_SHENGONG_VERSION}):{version:typeof MINGGONG_SHENGONG_VERSION;status:string;views:unknown[];selectionAuthority:false;actualOutcome:null;limitations:string[]};
export function analyzeMinorLuck(input:AuxiliaryCycleInput&{policy:typeof MINOR_LUCK_VERSION;age:number;gender?:'남'|'여'}):{version:typeof MINOR_LUCK_VERSION;status:string;age:number;ageBasis:'explicit-traditional-age-ordinal';views:unknown[];selectionAuthority:false;actualImpact:null;limitations:string[]};

export const MULTI_GONGMANG_VERSION:'multi-gongmang-v1-preview';
export interface XunVoid {xunHead:Pillar;voidBranches:Pillar['branch'][]}
export function lookupXunVoid(pillar:Pillar):XunVoid;
export interface GongmangReference {position:ReferencePosition;scope:'canonical-day'|'classical-year-context'|'structural-extension';available:boolean;anchor:Pillar|null;xun:XunVoid|null;targets:{position:ReferencePosition;branch:Pillar['branch']|null;matched:boolean|null}[]}
export type GongmangLayer='daeun'|'seun'|'wolun'|'ilun';
export interface MultiGongmangResult {version:typeof MULTI_GONGMANG_VERSION;status:'restricted'|'partial'|'diagnostic';canonicalReference:'day';completeHour:boolean;source:string;references:GongmangReference[];pairs:{left:ReferencePosition;right:ReferencePosition;leftToRight:boolean|null;rightToLeft:boolean|null;mutual:boolean|null;scope:'classical-year-day-context'|'structural-pair-observation'}[];temporal:{status:string;layers:{id:GongmangLayer;pillar:Pillar|null;status:string;reason:string|null}[];contacts:{reference:ReferencePosition;layer:GongmangLayer;matched:boolean|null;natalVoidContacts:{position:ReferencePosition;sameBranch:boolean|null;relationTypes:string[]|null}[];cancellationConfirmed:null;actualImpact:null}[];actualImpact:null}|null;selectionAuthority:false;empiricallyValidated:false;actualImpact:null;cancellationConfirmed:null;limitations:string[]}
export function analyzeMultiGongmang(input:AuxiliaryCycleInput&{policy:typeof MULTI_GONGMANG_VERSION;target?:TemporalInstant;gender?:Gender}):MultiGongmangResult;

export const AUXILIARY_CYCLES_VERSION:'auxiliary-cycles-v1-preview';
export interface AuxiliaryCyclesInput extends AuxiliaryCycleInput {policy:typeof AUXILIARY_CYCLES_VERSION;age?:number;gender?:Gender;target?:TemporalInstant}
export interface AuxiliaryCyclesResult {version:typeof AUXILIARY_CYCLES_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;canonicalReference:'day';modules:{nayinTaiyuan:ReturnType<typeof analyzeNayinTaiyuan>;minggongShengong:ReturnType<typeof analyzeMinggongShengong>;minorLuck:ReturnType<typeof analyzeMinorLuck>|null;gongmang:MultiGongmangResult;shinsal:{version:string;status:string;targetGroups:Record<string,unknown>[];observations:Record<string,unknown>[];rules:Record<string,unknown>[];voidBranches:Pillar['branch'][]|null;limitations:string[];[key:string]:unknown};lifeStages:{version:string;status:string;references:Record<string,unknown>[];dayRelative:string[];ownPillar:string[];limitations:string[];[key:string]:unknown}};statuses:Record<'nayinTaiyuan'|'minggongShengong'|'minorLuck'|'gongmang'|'shinsal'|'lifeStages',string>;natalLinks:{position:ReferencePosition;nayinPosition:ReferencePosition;starGroupIds:string[];stageCellIds:string[];voidReferencePositions:ReferencePosition[];canonicalVoidGroupId:string|null;actualImpact:null}[];derivedLinks:{path:(string|number)[];natalMatches:{position:ReferencePosition;samePillar:boolean}[];references:{position:ReferencePosition;voidMatched:boolean|null;lifeStage:unknown}[];actualImpact:null}[];selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzeAuxiliaryCycles(input:AuxiliaryCyclesInput):AuxiliaryCyclesResult;

export const NAMED_PATTERNS_VERSION:'named-patterns-v1-preview';
export type NamedPatternStatus='structural-match'|'undetermined'|'not-matched';
export interface NamedPatternClause {id:string;kind:'stem'|'branch'|'pillar'|'element';values:string[];position?:ReferencePosition}
export interface NamedPatternVariant {id:string;required:NamedPatternClause[];context:NamedPatternClause[];unresolved:string[]}
export interface NamedPatternCatalogEntry {id:string;name:string;hanja:string;category:'stem-imagery'|'element-formation';source:{type:'classical-text'|'modern-convention';work:string;url:string;locator:string};notation:'modern-label'|'classical-phrase'|'editorial-label'|'classical-heading';aliases:string[];imagery:string;traditionalMeaning:string;variants:NamedPatternVariant[]}
export interface NamedPatternEvidence {id:string;state:'observed'|'absent'|'unknown';witnesses:{position:ReferencePosition;field:'stem'|'branch'|'pillar';value:string}[]}
export interface NamedPatternMatch extends Omit<NamedPatternCatalogEntry,'variants'> {status:NamedPatternStatus;variants:{id:string;status:NamedPatternStatus;required:NamedPatternEvidence[];context:NamedPatternEvidence[];unresolved:string[];actualFormation:null}[];actualFormation:null}
export function listNamedPatterns():NamedPatternCatalogEntry[];
export function getNamedPattern(id:string):NamedPatternCatalogEntry|null;
export function analyzeNamedPatterns(input:AuxiliaryCycleInput&{policy:typeof NAMED_PATTERNS_VERSION;includeNonMatches?:boolean}):{version:typeof NAMED_PATTERNS_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;catalogSize:number;patterns:NamedPatternMatch[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]};

export const SEASONAL_STEM_PATTERNS_VERSION:'seasonal-stem-patterns-v1-preview';
export interface SeasonalStemClause extends NamedPatternClause {expect?:'absent'}
export interface SeasonalStemVariant extends NamedPatternVariant {required:SeasonalStemClause[]}
export interface SeasonalStemCatalogEntry extends NamedPatternCatalogEntry {variants:SeasonalStemVariant[]}
export interface SeasonalStemEvidence extends NamedPatternEvidence {expect?:'absent'}
export interface SeasonalStemMatch extends Omit<NamedPatternMatch,'variants'> {variants:{id:string;status:NamedPatternStatus;required:SeasonalStemEvidence[];context:NamedPatternEvidence[];unresolved:string[];actualFormation:null}[]}
export function listSeasonalStemPatterns():SeasonalStemCatalogEntry[];
export function getSeasonalStemPattern(id:string):SeasonalStemCatalogEntry|null;
export function analyzeSeasonalStemPatterns(input:AuxiliaryCycleInput&{policy:typeof SEASONAL_STEM_PATTERNS_VERSION;includeNonMatches?:boolean}):{version:typeof SEASONAL_STEM_PATTERNS_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;catalogSize:number;patterns:SeasonalStemMatch[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]};

export const WHOLE_CHART_PATTERNS_VERSION:'whole-chart-patterns-v1-preview';
export interface WholeChartPatternEntry {id:string;name:string;hanja:string;category:'whole-chart-formation';notation:'classical-heading'|'classical-phrase';source:{type:'classical-text';work:string;url:string;locator:string};imagery:string;traditionalMeaning:string;rule:'same-stems'|'same-branches'|'same-pillars'|'alternating-stems'|'double-harmony'|'four-branch-set'|'two-elements-four-four'|'one-element-group';branches?:Pillar['branch'][];element?:string}
export interface WholeChartPatternMatch extends WholeChartPatternEntry {status:NamedPatternStatus|'review-candidate';evidence:Record<string,unknown>;unresolved:string[];actualFormation:null}
export function listWholeChartPatterns():WholeChartPatternEntry[];
export function getWholeChartPattern(id:string):WholeChartPatternEntry|null;
export function analyzeWholeChartPatterns(input:AuxiliaryCycleInput&{policy:typeof WHOLE_CHART_PATTERNS_VERSION;includeNonMatches?:boolean}):{version:typeof WHOLE_CHART_PATTERNS_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;catalogSize:number;patterns:WholeChartPatternMatch[];links:{from:string;to:string;kind:'implies-structural-match';independentEvidence:false}[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]};

export const FUNCTIONAL_PATTERNS_VERSION:'functional-patterns-v1-preview';
export interface FunctionalPatternEntry {id:string;name:string;hanja:string;category:'ten-god-functional';notation:'classical-context-label'|'classical-phrase';source:{type:'classical-text';work:string;locator:string;url:string};roles:string[][];edges:[number,number,'generate'|'control'][];bindings:{ruleId:string;roles:string[]}[];traditionalMeaning:string;unresolved:string[]}
export interface FunctionalPatternActor {id:string;position:ReferencePosition;stem:Pillar['stem'];layer:'visible'|'hidden';hiddenRole:string|null;tenGod:string}
export interface FunctionalPatternRouteRef {candidateId:string;ruleId:string;witnessId:string;kind:string;state:string;conditions:unknown[];source:string;threat:unknown}
export interface FunctionalPatternMatch extends FunctionalPatternEntry {status:NamedPatternStatus|'native-route-linked';coexistence:NamedPatternStatus;roleInventory:{role:number;tenGods:string[];actorIds:string[]}[];witnesses:{participantIds:string[];routeRefs:FunctionalPatternRouteRef[];kind:'native-route'|'native-bound-compound';motifId?:string;effective:null}[];actualFormation:null}
export function listFunctionalPatterns():FunctionalPatternEntry[];
export function getFunctionalPattern(id:string):FunctionalPatternEntry|null;
export function analyzeFunctionalPatterns(input:AuxiliaryCycleInput&{policy:typeof FUNCTIONAL_PATTERNS_VERSION;includeNonMatches?:boolean}):{version:typeof FUNCTIONAL_PATTERNS_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;catalogSize:number;nativeScope:string;actors:FunctionalPatternActor[];patterns:FunctionalPatternMatch[];links:{routeKey:string;patternIds:string[];independentEvidence:false}[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]};

export const PATTERN_LITERATURE_VERSION:'pattern-literature-v1-preview';
export interface PatternLiteratureSource {work:string;type:'classical-text'|'modern-convention';edition:string;url:string;locator:string}
export interface PatternLiteratureEntry {id:string;family:'named'|'seasonal'|'whole-chart'|'functional';name:string;hanja:string;legacyNotation:string;legacySource:{work:string;type:string;url:string;locator:string};legacyMeaning:string;imagery:string|null;review:{source:PatternLiteratureSource;nameStatus:'attested-name'|'attested-variant'|'context-only'|'modern-attested';stance:'conditional-positive'|'conditional-caution'|'conditional'|'mixed'|'descriptive';summary:string;limits:string[];excerpt:string|null;translation:string|null;notes:{kind:string;summary:string;source?:PatternLiteratureSource;alternateMonth?:string}[];scope:'selective-electronic-passage-review';reviewedOn:string;fullRuleVerified:false;editionCollationComplete:false;translationKind:'editorial-korean-gloss'|null;historicalEvaluationOnly:true};display:{nameAttribution:string;mayAttributeNameToClassicalText:boolean;mayQuoteExcerpt:boolean;mayClaimFormation:false;mayClaimPersonalOutcome:false};actualOutcome:null}
export function listPatternLiterature():PatternLiteratureEntry[];
export function getPatternLiterature(id:string):PatternLiteratureEntry|null;

export const CLASSICAL_PATTERNS_VERSION:'classical-patterns-v1-preview';
export type ClassicalPatternStatus=NamedPatternStatus|'native-route-linked'|'review-candidate';
export type ClassicalPatternFamily=PatternLiteratureEntry['family'];
export type ClassicalPatternAnalysis=NamedPatternMatch|SeasonalStemMatch|WholeChartPatternMatch|FunctionalPatternMatch;
export interface ClassicalPatternRow {id:string;family:ClassicalPatternFamily;status:ClassicalPatternStatus;analysis:ClassicalPatternAnalysis;literature:PatternLiteratureEntry;presentation:PatternLiteratureEntry['display']&{level:'native-route-review'|'coexistence-only'|'observed-structure'|'partial-structure-review'|'pending'|'not-observed';nativeStates:string[];mayDescribeObservedStructure:boolean;mayDescribeHistoricalEvaluation:true};actualFormation:null}
export type ClassicalSharedField='name'|'hanja'|'source'|'notation'|'traditionalMeaning'|'imagery';
export interface ClassicalCompactRow extends Omit<ClassicalPatternRow,'analysis'> {analysis:Record<string,unknown>;sharedFields:ClassicalSharedField[]}
export interface ClassicalPatternBase {version:typeof CLASSICAL_PATTERNS_VERSION;literatureVersion:typeof PATTERN_LITERATURE_VERSION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;chart:{pillars:Record<ReferencePosition,Pillar|null>}|null;catalogSize:number;summary:{evaluated:number;returned:number;counts:Record<ClassicalPatternStatus,number>};modules:Record<ClassicalPatternFamily,{version:string;status:string;catalogSize:number;limitations:string[]}>;nativeScope:string;actors:FunctionalPatternActor[];links:{kind:'implies-structural-match'|'shared-native-route'|'related-not-equivalent';patternIds:string[];routeKey?:string;independentEvidence:false}[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export interface ClassicalFullResult extends ClassicalPatternBase {format:'full';patterns:ClassicalPatternRow[]}
export interface ClassicalCompactResult extends ClassicalPatternBase {format:'compact';patterns:ClassicalCompactRow[];routeDictionary:FunctionalPatternRouteRef[]}
export type ClassicalPatternInput=AuxiliaryCycleInput&{policy:typeof CLASSICAL_PATTERNS_VERSION;includeNonMatches?:boolean;format?:'compact'|'full'};
export function analyzeClassicalPatterns(input:ClassicalPatternInput&{format:'full'}):ClassicalFullResult;
export function analyzeClassicalPatterns(input:ClassicalPatternInput&{format?:'compact'}):ClassicalCompactResult;
export function analyzeClassicalPatterns(input:ClassicalPatternInput):ClassicalFullResult|ClassicalCompactResult;
export function expandClassicalPatterns(result:ClassicalFullResult|ClassicalCompactResult):ClassicalFullResult;

export const COMPREHENSIVE_CHART_VERSION:'comprehensive-chart-v1-preview';
export interface ComprehensiveChartInput {birth:BirthInput;birthBasis:BirthBasis;policy:typeof COMPREHENSIVE_CHART_VERSION;targets?:TemporalInstant[];cycleTarget?:TemporalInstant;age?:number;gender?:Gender;kinshipConvention?:KinshipConvention;referencePositions?:ReferencePosition[];referenceDetail?:ReferenceDetail;classicalFormat?:'compact'|'full';includeNonMatches?:boolean}
export interface ComprehensiveChartResult {version:typeof COMPREHENSIVE_CHART_VERSION;status:'restricted'|'partial'|'diagnostic';birthBasis:BirthBasis;completeHour:boolean;modules:{unified:UnifiedExplanationResult;cycles:AuxiliaryCyclesResult;classicalPatterns:ClassicalFullResult|ClassicalCompactResult};moduleStatuses:{unified:string;cycles:string;classicalPatterns:string};requested:{temporalFrames:number;minorLuck:boolean;cycleTarget:boolean};selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeComprehensiveChart(input:ComprehensiveChartInput):ComprehensiveChartResult;

export const COMPREHENSIVE_TOPIC_VERSION:'comprehensive-topic-v1-preview';
export type ComprehensiveTopic=UnifiedExplanationTopic|'classical'|'cycles'|'shinsal';
export const comprehensiveTopics:readonly ComprehensiveTopic[];
export type ComprehensiveCycleModule=keyof AuxiliaryCyclesResult['modules'];
export interface ComprehensiveTopicReference {id:string;source:'comprehensive'|'unified'|'cycles'|'classical'|'classical-expanded';path:(string|number)[];kind:ExplanationClaimKind;valueIndex:number;reasons:string[]}
export interface ComprehensiveTopicPacket {version:typeof COMPREHENSIVE_TOPIC_VERSION;sourceVersion:typeof COMPREHENSIVE_CHART_VERSION;topic:ComprehensiveTopic;status:ComprehensiveChartResult['status'];judgmentStatus:InterpretationSynthesisServiceResult['status'];frameIndices:number[];coverage:{patternIds:string[];cycleModules:ComprehensiveCycleModule[];candidateIds:string[];topicRouteIds:string[];referenceCount:number;valueCount:number};references:ComprehensiveTopicReference[];values:unknown[];links:{kind:string;evidenceIds:string[];independentEvidence:false;patternId?:string;routeId?:string;patternIds?:string[];routeKey?:string}[];selectionAuthority:false;semanticValidation:false;actualOutcome:null;limitations:string[]}
export function selectComprehensiveTopicEvidence(result:ComprehensiveChartResult,options:{policy:typeof COMPREHENSIVE_TOPIC_VERSION;topic:ComprehensiveTopic;patternIds?:string[];cycleModules?:ComprehensiveCycleModule[];frameIndices?:number[]}):ComprehensiveTopicPacket;
export function resolveComprehensiveTopicEvidence(packet:ComprehensiveTopicPacket,id:string):unknown;

export const STEM_PERSPECTIVES_VERSION:'stem-perspectives-v1-preview';
export interface StemPerspectiveOptions {policy:typeof STEM_PERSPECTIVES_VERSION;referencePositions?:ReferencePosition[];includeNonMatches?:boolean}
export interface StemPerspectiveActor {id:string;position:ReferencePosition;layer:'visible'|'hidden';stem:Pillar['stem'];element:string;yinYang:string;hiddenRole:string|null}
export interface StemPerspectiveRelation {targetId:string;self:false;tenGod:string;elementRelation:{type:'same'|'generate'|'control';direction:'none'|'left-to-right'|'right-to-left'}}
export interface StemPerspectiveEdge {id:string;from:string;to:string;kind:'generate'|'control';relative:Record<string,unknown>;sourceLocalControlNodes:string[];possibleLocalProtection:Record<string,unknown>[];blockers:string[];screen:string;effective:null}
export interface StemPerspectiveMotif {id:string;analogueLabel:string;hanja:string;scope:'relative-role-analogue';roleInventory:{role:number;tenGods:string[];actorIds:string[]}[];requiredEdges:[number,number,'generate'|'control'][];coexistence:'observed'|'not-observed'|'undetermined';status:'directed-structure-observed'|'coexistence-only'|'not-observed'|'undetermined';witnesses:{participantIds:string[];edgeIds:string[];anchorEdgeIds:string[];sharedPhysicalSlot:boolean;allEdgeScreensMet:boolean;effective:null}[];sourcePatternId:string;mayAttributeClassicalFormation:false;actualFormation:null}
export interface StemPerspectiveContext {month:Record<string,unknown>;rootPresence:Record<string,boolean|null>;roots:Record<string,unknown>[];forceProfile:Record<string,unknown>;diagnostics:Record<string,boolean|null>;peerActorIds:string[];supportEdgeIds:string[];pressureEdgeIds:string[];outputEdgeIds:string[];controlEdgeIds:string[];supportState:string;pressureState:string;pressureReviews:{pressureEdgeId:string;pathIds:string[];pathState:string;effectiveRecovery:null}[];contacts:Record<string,unknown>[];branchGroups:Record<string,unknown>[];effectiveForce:null}
export interface StemPerspectiveView {position:ReferencePosition;available:boolean;anchorId:string|null;label:string;traditionalRole:string;question:string;scope:'canonical-relative-structure'|'extended-relative-structure';anchor:(StemPerspectiveActor&{canonicalTenGod:string})|null;relations:StemPerspectiveRelation[];context:StemPerspectiveContext|null;motifs:StemPerspectiveMotif[];lifeStages:{position:ReferencePosition;branch:Pillar['branch'];stage:string;effective:null}[];voidContext:{scope:string;xun:{xunHead:Pillar;voidBranches:Pillar['branch'][]};targets:{position:ReferencePosition;branch:Pillar['branch']|null;matched:boolean|null}[];actualImpact:null}|null}
export interface StemPerspectiveResult {version:typeof STEM_PERSPECTIVES_VERSION;status:'restricted'|'partial'|'diagnostic';canonicalReference:'day';completeHour:boolean;selectedPositions:ReferencePosition[];actors:StemPerspectiveActor[];edges:StemPerspectiveEdge[];paths:Record<string,unknown>[];views:StemPerspectiveView[];pairs:{left:ReferencePosition;right:ReferencePosition;leftRelativeTenGod:string;rightRelativeTenGod:string;elementRelation:StemPerspectiveRelation['elementRelation'];directedEdgeId:string|null;sharedRootIds:string[];pathIds:string[];comparison:Record<string,unknown>|null;effectiveInterference:null}[];sharedRoots:Record<string,unknown>[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeStemPerspectives(input:StemPerspectiveOptions&{birth:BirthInput;birthBasis:BirthBasis}):StemPerspectiveResult;
export function projectStemPerspectives(result:ComprehensiveChartResult,options:StemPerspectiveOptions):StemPerspectiveResult;

export const STEM_PERSPECTIVE_EVIDENCE_VERSION:'stem-perspective-evidence-v1-preview';
export interface StemPerspectiveWitnessGroup {screen:'screen-met'|'unresolved'|'requires-review';sharedPhysicalSlot:boolean;witnessCount:number;requiredEdgeIds:string[];anchorEdgeIds:string[];requiredBlockers:string[];anchorBlockers:string[];example:StemPerspectiveMotif['witnesses'][number];effective:null}
export interface StemPerspectiveMotifSummary extends Omit<StemPerspectiveMotif,'witnesses'> {witnessCount:number;evidenceGroups:StemPerspectiveWitnessGroup[];independentWitnessCount:null}
export interface StemPerspectiveEvidenceView extends Omit<StemPerspectiveView,'motifs'> {reviewGuidance:{focus:string;scope:string;question:string;label:string;traditionalRole:string;mayClaimPersonalOutcome:false;mayClaimClassicalFormation:false};review?:{substantialUnexposedRootIds:string[];clashExposedRootIds:string[];residualRootIds:string[];pressureWithObservedPathIds:string[];pressureWithoutObservedPathIds:string[];pressurePathUndeterminedIds:string[];blockedEdgeIds:string[];effectiveBalance:null};coverage:{returnedMotifs:number;counts:Record<StemPerspectiveMotif['status'],number>};motifs:StemPerspectiveMotifSummary[]}
export interface StemPerspectiveEvidenceResult extends Omit<StemPerspectiveResult,'version'|'views'> {version:typeof STEM_PERSPECTIVE_EVIDENCE_VERSION;sourceVersion:typeof STEM_PERSPECTIVES_VERSION;views:StemPerspectiveEvidenceView[];sharedEdgeRoles:{edgeId:string;uses:{position:ReferencePosition;role:'support'|'pressure'|'output'|'control'}[];independentEvidence:false;judgmentConflict:false}[];sharedMotifEdgeIds:string[]}
export function summarizeStemPerspectives(source:StemPerspectiveResult,options:{policy:typeof STEM_PERSPECTIVE_EVIDENCE_VERSION}):StemPerspectiveEvidenceResult;
export function selectStemPerspectiveEvidence(result:ComprehensiveChartResult,options:{policy:typeof STEM_PERSPECTIVE_EVIDENCE_VERSION;referencePositions?:ReferencePosition[];includeNonMatches?:boolean;canonicalTopic?:ComprehensiveTopic}):StemPerspectiveEvidenceResult&{judgmentStatus:InterpretationSynthesisServiceResult['status'];canonicalContext:ComprehensiveTopicPacket|null};

export const STEM_PERSPECTIVE_TIMELINE_VERSION:'stem-perspective-timeline-v1-preview';
export type StemTransitLayer='daeun'|'seun'|'wolun'|'ilun';
export interface StemTemporalMotif {id:string;analogueLabel:string;scope:'relative-role-analogue';roles:StemPerspectiveMotif['roleInventory'];requiredEdges:StemPerspectiveMotif['requiredEdges'];status:StemPerspectiveMotif['status'];natalWitnessCount:number;transitWitnessCount:number;observedOnlyWithArrivals:boolean;minimalTransitLayerSets:StemTransitLayer[][];necessaryTransitLayers:StemTransitLayer[];multiLayerOnly:boolean;evidenceGroups:{requiredTransitLayers:StemTransitLayer[];sharedPhysicalSlot:boolean;witnessCount:number;actorIds:string[];edgeIds:string[];example:{participantIds:string[];edgeIds:string[]};effective:null}[];actualFormation:null}
export interface StemTemporalView {position:ReferencePosition;available:boolean;anchorId:string|null;motifs:StemTemporalMotif[]}
export interface StemTemporalFrame {target:TemporalInstant;calendar:Record<string,unknown>;daeun:ReferenceTransitServiceResult['daeun'];status:ReferenceTransitServiceResult['status'];availableLayers:StemTransitLayer[];arrivals:Record<string,unknown>[];transitNodes:Record<string,unknown>[];newEdges:Record<string,unknown>[];newPaths:Record<string,unknown>[];pairs:Record<string,unknown>[];branchGroups:Record<string,unknown>|null;views:(StemTemporalView&{relations:Record<string,unknown>[];pairIds:string[];change:Record<string,unknown>|null})[];actualImpact:null}
export interface StemPerspectiveTimelineResult {version:typeof STEM_PERSPECTIVE_TIMELINE_VERSION;canonicalReference:'day';scope:'sampled-relative-structure';status:'restricted'|'partial'|'diagnostic';completeHour:boolean;referencePositions:ReferencePosition[];natal:{actors:StemPerspectiveActor[];graph:Record<string,unknown>;views:StemTemporalView[]}|null;frames:StemTemporalFrame[];transitions:{from:TemporalInstant;to:TemporalInstant;status:StemTemporalFrame['status'];layerChanges:{layer:StemTransitLayer;before:string|null;after:string|null}[];motifChanges:{position:ReferencePosition;motifId:string;before:Record<string,unknown>;after:Record<string,unknown>;effectiveChange:null}[];effectiveChange:null}[];selectionAuthority:false;empiricallyValidated:false;actualImpact:null;limitations:string[]}
export function analyzeStemPerspectiveTimeline(input:{birth:BirthInput;birthBasis:BirthBasis;policy:typeof STEM_PERSPECTIVE_TIMELINE_VERSION;targets:TemporalInstant[];gender?:Gender|null;referencePositions?:ReferencePosition[]}):StemPerspectiveTimelineResult;

export const PALACE_STARS_VERSION:'palace-stars-v1-preview';
export const PALACE_STARS_CONVENTION:'nangwol-eight-palaces-v1';
export interface PalaceStarSource {work:string;author:string;type:'modern-school';locator:string;url:string}
export interface PalaceStarDefinition {position:ReferencePosition;layer:'stem'|'branch';id:string;name:string;starName:string;palaceStars:string[];focus:string;source:PalaceStarSource;comparison:{attributedTo:string;reportedStars:string[];basis:'secondary-attribution-only';source:PalaceStarSource}|null}
export interface PalaceStarOccupant {id:string;stem:Pillar['stem'];hiddenRole:string|null;canonicalTenGod:string;schoolTenGod:string;schoolReference:'fixed-geng-subject'|'actual-day-stem';referenceStem:Pillar['stem'];matchesPalaceStar:boolean;actualTrait:null}
export interface PalaceStarResult {version:typeof PALACE_STARS_VERSION;convention:typeof PALACE_STARS_CONVENTION;completeHour:boolean;canonicalReference:'day';hiddenStemsBasis:string;sources:{school:PalaceStarSource;subject:PalaceStarSource;example:PalaceStarSource};status:'restricted'|'partial'|'diagnostic';palaces:(PalaceStarDefinition&{available:boolean;occupants:PalaceStarOccupant[];principalActorId:string|null})[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export interface PalaceStarOptions {policy:typeof PALACE_STARS_VERSION;convention:typeof PALACE_STARS_CONVENTION}
export function listPalaceStarDefinitions():PalaceStarDefinition[];
export function analyzePalaceStars(input:PalaceStarOptions&{birth:BirthInput;birthBasis:BirthBasis}):PalaceStarResult;
export function projectPalaceStars(result:ComprehensiveChartResult,options:PalaceStarOptions):PalaceStarResult;

export const PALACE_STAR_KNOWLEDGE_VERSION:'palace-star-knowledge-v1-preview';
export interface PalaceStarKnowledgeCell {id:string;palaceId:string;palaceName:string;star:string;theme:string;symbolicAxis:string;reviewQuestion:string;palaceSource:PalaceStarSource;provenance:'original-editorial-composition';sourceCellVerified:false;mayAttributeCellToAuthor:false;actualTrait:null}
export interface PalaceStarKnowledgeOptions {policy:typeof PALACE_STAR_KNOWLEDGE_VERSION;convention:typeof PALACE_STARS_CONVENTION;palaceIds?:string[];includeCanonicalContext?:boolean}
export interface PalaceStarKnowledgeOccupant extends PalaceStarOccupant {knowledgeId:string;forceActorId:string;physicalTenGod:string;interpretiveTenGod:string;edgeIds:{support:string[];pressure:string[];output:string[];control:string[]};nativeRouteIds:string[];actualEffect:null}
export interface PalaceStarKnowledgeResult {version:typeof PALACE_STAR_KNOWLEDGE_VERSION;sourceVersion:typeof PALACE_STARS_VERSION;convention:typeof PALACE_STARS_CONVENTION;status:PalaceStarResult['status'];completeHour:boolean;canonicalJudgmentStatus:InterpretationSynthesisServiceResult['status'];selectedPalaceIds:string[];palaces:(PalaceStarDefinition&{available:boolean;occupants:PalaceStarKnowledgeOccupant[];principalActorId:string|null;contactIds:string[];disruptionIds:string[]})[];knowledge:PalaceStarKnowledgeCell[];actors:Record<string,unknown>[];forceEvidence:{actorId:string;observation:Record<string,unknown>;profile:Record<string,unknown>}[];edges:StemPerspectiveEdge[];interaction:Record<string,unknown>|null;nativeRoutes:Record<string,unknown>[];canonicalContext:ComprehensiveTopicPacket|null;selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function listPalaceStarKnowledge():PalaceStarKnowledgeCell[];
export function getPalaceStarKnowledge(palaceId:string,star:string):PalaceStarKnowledgeCell|null;
export function analyzePalaceStarKnowledge(input:PalaceStarKnowledgeOptions&{birth:BirthInput;birthBasis:BirthBasis}):PalaceStarKnowledgeResult;
export function projectPalaceStarKnowledge(result:ComprehensiveChartResult,input:PalaceStarKnowledgeOptions):PalaceStarKnowledgeResult;

export const BODY_USE_VERSION:'body-use-v1-preview';
export const BODY_USE_CONVENTION:'ditiansui-eight-contexts-v1';
export type BodyUseContextId='day-month'|'month-favorable'|'chart-hidden'|'chart-transformation'|'transformation-chart'|'chart-transit'|'favorable-helper'|'pattern-day';
export interface BodyUseSource {work:string;section:string;edition:string;url:string}
export interface BodyUseDefinition {id:BodyUseContextId;body:string;use:string;summary:string;requirements:string[];source:BodyUseSource;interpretationScope:'editorial-context-screen-not-source-complete-rule';actualSelection:null}
export interface BodyUseOptions {policy:typeof BODY_USE_VERSION;convention:typeof BODY_USE_CONVENTION;contextIds?:BodyUseContextId[]}
export interface BodyUseContext extends BodyUseDefinition {status:'context-available'|'conditional-candidate'|'not-assessed'|'not-observed'|'undetermined'|'target-required';bodyActorIds:string[];useActorIds:string[];details:Record<string,unknown>;obligations:{id:string;state:'unresolved';satisfied:null}[];actualApplicability:null;actualUse:null}
export interface BodyUseResult {version:typeof BODY_USE_VERSION;convention:typeof BODY_USE_CONVENTION;status:'restricted'|'partial'|'diagnostic';completeHour:boolean;selectedContextIds:BodyUseContextId[];canonicalJudgmentStatus:InterpretationSynthesisServiceResult['status'];sourcePolicy:{source:BodyUseSource;commentary:BodyUseSource;originalUseDistinction:string;commentaryUseDistinction:string;editionCollationComplete:false};actors:Record<string,unknown>[];edges:StemPerspectiveEdge[];formationContacts:Record<string,unknown>[];native:Record<string,unknown>|null;contexts:BodyUseContext[];selectionAuthority:false;selectedContextId:null;selectedBody:null;selectedUse:null;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function listBodyUseContexts():BodyUseDefinition[];
export function getBodyUseContext(id:BodyUseContextId):BodyUseDefinition|null;
export function analyzeBodyUse(input:BodyUseOptions&{birth:BirthInput;birthBasis:BirthBasis}):BodyUseResult;
export function projectBodyUse(result:ComprehensiveChartResult,options:BodyUseOptions):BodyUseResult;

export const BODY_USE_REVIEW_VERSION:'body-use-review-v1-preview';
export interface BodyUseReviewOptions extends Omit<BodyUseOptions,'policy'> {policy:typeof BODY_USE_REVIEW_VERSION}
export interface BodyUsePressureReview {pressureEdgeId:string;paths:{kind:'protection'|'mediation';helperActorId:string;edgeIds:string[];effective:null}[];pathState:'observed'|'not-observed'|'undetermined';effectiveRecovery:null}
export interface BodyUsePairReview {id:string;bodyActorId:string;useActorId:string;relation:StemPerspectiveRelation['elementRelation'];sharedPhysicalSlot:boolean;directEdgeId:string|null;comparison:Record<string,unknown>;bodySupportEdgeIds:string[];useSupportEdgeIds:string[];pressureEdgeIds:string[];pressureWithPathIds:string[];pressureWithoutObservedPathIds:string[];sourceCases:{id:'use-exceeds-body'|'body-use-opposition'|'body-use-stagnation';source:string;exampleScope:string;predicates:Record<string,unknown>;actualState:null}[];actualEffect:null}
export interface BodyUseReviewScenario {id:string;assumption:string;bodyActorIds:string[];useActorIds:string[];pairIds:string[];conditionSatisfied:null;actualEffect:null}
export interface BodyUseReviewResult {version:typeof BODY_USE_REVIEW_VERSION;convention:typeof BODY_USE_CONVENTION;status:BodyUseResult['status'];completeHour:boolean;selectedContextIds:BodyUseContextId[];body:BodyUseResult;profiles:Record<string,Record<string,unknown>>;pressureReviews:BodyUsePressureReview[];pairs:BodyUsePairReview[];contexts:{id:BodyUseContextId;status:BodyUseContext['status'];scenarios:BodyUseReviewScenario[];virtualCandidates:Record<string,unknown>[];obligations:BodyUseContext['obligations'];actualApplicability:null}[];darkSpirit:Record<string,unknown>|null;selectionAuthority:false;selectedContextId:null;selectedBody:null;selectedUse:null;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeBodyUseReview(input:BodyUseReviewOptions&{birth:BirthInput;birthBasis:BirthBasis}):BodyUseReviewResult;
export function projectBodyUseReview(result:ComprehensiveChartResult,options:BodyUseReviewOptions):BodyUseReviewResult;

export const INTEGRATED_PERSPECTIVES_VERSION:'integrated-perspectives-v1-preview';
export interface IntegratedPerspectiveOptions {policy:typeof INTEGRATED_PERSPECTIVES_VERSION;palaceConvention:typeof PALACE_STARS_CONVENTION;bodyUseConvention:typeof BODY_USE_CONVENTION;palaceIds?:string[];referencePositions?:ReferencePosition[];contextIds?:BodyUseContextId[]}
export interface IntegratedActorLink {actorId:string;canonicalTenGod:string;palace:{palaceId:string;knowledgeId:string;schoolTenGod:string;schoolReference:PalaceStarOccupant['schoolReference']}|null;perspectives:{position:ReferencePosition;role:'anchor'|'relative-actor';relativeTenGod:string|null;motifs:{motifId:string;roleIndices:number[];witnessCount:number}[]}[];bodyContexts:{contextId:BodyUseContextId;scenarios:{scenarioId:string;roles:('body'|'use')[]}[];virtualCandidates:{formationId:string;role:'combination-participant'|'virtual-element-context'}[]}[];directRouteIds:string[];independentEvidence:false}
export interface IntegratedExpandedModules {palace:PalaceStarKnowledgeResult;stem:StemPerspectiveEvidenceResult;bodyUse:BodyUseReviewResult}
export interface IntegratedPerspectivesResult {version:typeof INTEGRATED_PERSPECTIVES_VERSION;status:BodyUseResult['status'];completeHour:boolean;canonicalReference:'day';canonicalJudgmentStatus:BodyUseResult['canonicalJudgmentStatus'];modules:{palace:Omit<PalaceStarKnowledgeResult,'edges'|'nativeRoutes'>&{edgeIndices:number[];routeIndices:number[]};stem:Omit<StemPerspectiveEvidenceResult,'edges'>&{edgeIndices:number[]};bodyUse:Omit<BodyUseReviewResult,'body'>&{body:Omit<BodyUseResult,'edges'|'native'>&{edgeIndices:number[];native:(Record<string,unknown>&{routeIndices:number[]})|null}}};evidence:{edges:StemPerspectiveEdge[];routes:Record<string,unknown>[]};actorIndex:IntegratedActorLink[];selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export interface IntegratedActorEvidence {version:typeof INTEGRATED_PERSPECTIVES_VERSION;status:BodyUseResult['status'];completeHour:boolean;actor:Record<string,unknown>;link:IntegratedActorLink;palace:{definition:Record<string,unknown>;occupant:PalaceStarKnowledgeOccupant;knowledge:PalaceStarKnowledgeCell;force:PalaceStarKnowledgeResult['forceEvidence'][number];interaction:PalaceStarKnowledgeResult['interaction']}|null;perspectives:(IntegratedActorLink['perspectives'][number]&{anchorView:StemPerspectiveEvidenceView|null;relation:StemPerspectiveRelation|null;motifReviews:{membership:IntegratedActorLink['perspectives'][number]['motifs'][number];motif:StemPerspectiveMotifSummary}[]})[];stemPaths:StemPerspectiveEvidenceResult['paths'];stemSharedRoots:StemPerspectiveEvidenceResult['sharedRoots'];bodyUse:{contexts:BodyUseReviewResult['contexts'];definitions:BodyUseContext[];pairs:BodyUsePairReview[];pressureReviews:BodyUsePressureReview[];formationContacts:BodyUseResult['formationContacts']};canonical:BodyUseResult['native'];actors:BodyUseResult['actors'];profiles:BodyUseReviewResult['profiles'];edges:StemPerspectiveEdge[];scopeLimitations:{palace:string[];stem:string[];bodyUse:string[]};selectionAuthority:false;empiricallyValidated:false;actualOutcome:null;limitations:string[]}
export function analyzeIntegratedPerspectives(input:IntegratedPerspectiveOptions&{birth:BirthInput;birthBasis:BirthBasis}):IntegratedPerspectivesResult;
export function projectIntegratedPerspectives(result:ComprehensiveChartResult,options:IntegratedPerspectiveOptions):IntegratedPerspectivesResult;
export function expandIntegratedPerspectives(result:IntegratedPerspectivesResult):IntegratedExpandedModules;
export function selectIntegratedActorEvidence(result:IntegratedPerspectivesResult,options:{policy:typeof INTEGRATED_PERSPECTIVES_VERSION;actorId:string}):IntegratedActorEvidence|null;

export {PALACE_ENTRY_VERSION, analyzePalaceEntry, projectPalaceEntry, listPalaceEntrySituations} from './palace-entry.js';
export type { PalaceEntryOptions, PalaceEntryResult, PalaceEntrySituation, PalaceEntrySituationId } from './palace-entry.js';

export {PALACE_CHANGES_VERSION, analyzePalaceChanges, projectPalaceChanges} from './palace-changes.js';
export type { PalaceChange, PalaceChangeReview, PalaceChangesOptions, PalaceChangesResult } from './palace-changes.js';

export {PALACE_ROTATIONS_VERSION, analyzePalaceRotations, projectPalaceRotations, listPalaceRotationSources} from './palace-rotations.js';
export type { PalaceRotationOptions, PalaceRotationSources, PalaceRotationsResult } from './palace-rotations.js';

export {PALACE_PILLAR_PERIODS_VERSION, analyzePalacePillarPeriods, projectPalacePillarPeriods, listPalacePillarPeriods} from './palace-pillar-periods.js';
export type { PalacePillarPeriod, PalacePillarPeriodObservation, PalacePillarPeriodsOptions, PalacePillarPeriodsResult } from './palace-pillar-periods.js';

export {GEUNMYOHWASIL_VERSION, GEUNMYOHWASIL_TEACHING_AGE_SCHEME, analyzeGeunmyohwasil, projectGeunmyohwasil} from './geunmyohwasil.js';
export type { GeunmyohwasilOptions, GeunmyohwasilResult, GeunmyohwasilStage } from './geunmyohwasil.js';
