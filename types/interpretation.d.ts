import type {BirthInput,BirthBasis,Gender,TemporalInstant,Element,Stem,TenGod,TransitLayerId,Direction,TemporalContext} from './index.js';

export const INTERPRETATION_VERSION:'traditional-interpretation-v1-preview';
export type InterpretationDetail='summary'|'compact'|'full';
export type InterpretationScope='natal'|'temporal';
export type InterpretationStatus='interpreted'|'family-unresolved'|'special-preferred'|'partial'|'unavailable'|'diagnostic';
export type InterpretationDomain='wealth'|'career'|'social'|'relationships'|'disposition'|'learning';
export type InterpretationInput={birth:BirthInput;birthBasis:BirthBasis;policy:typeof INTERPRETATION_VERSION;target?:TemporalInstant;gender?:Gender|null;detail?:InterpretationDetail};
export interface InterpretationUseful {
 status:'preferred'|'unresolved'|'multiple-candidates';
 method:'pattern'|'balance'|'climate'|'pattern-functional'|'special-formation'|null;
 element:Element|null;reason:string;candidateElements:Element[];matchingClimateStems?:Stem[];
}
export interface InterpretationPattern {family:string;candidateIds:string[];reading:string;grounds:string[]}
export interface InterpretationFormation {family:string|null;status:string;ordinaryApplicability:'assumed'|'conditional'|'alternative-only'|'unavailable';candidates:{family:string;status:string}[]}
export interface InterpretationSummaryJudgment {
 formation:InterpretationFormation;pattern:InterpretationPattern|null;strength:Direction;useful:InterpretationUseful|null;
 assistantActorId:string|null;favorableElements:Element[];unfavorableElements:Element[];mixedElements:Element[];
 followingQuality:{family:string;qualityHypothesis:'genuine-candidate'|'false-follow-candidate'|null;status:string;actualQuality:null}[];
 huaqiAlternatives:{target:Element;status:'hypothetical-only';actualTransformation:null}[];ordinaryAlternativeAvailable:boolean;
}
export interface InterpretationDomainSummary {
 scope:string;status:string;themes:{role:string;theme:string;status:string}[];
 mechanisms:{mechanism:string;kind:string;state:string;evidenceRefs:number[]}[];
 objectives:{mechanism:string;priority:string;applicability:string|null;evidenceRefs:number[]}[];
 actualOutcome:null;
}
export interface InterpretationTemporalSummary {
 status:TemporalContext['status'];daeun:Pick<TemporalContext['daeun'],'status'|'reason'>;
 layers:{layer:TransitLayerId;pillar:string;arrivals:{stem:Stem;location:string;role:string|null;tenGod:TenGod;stance:string}[]}[];
 domains:Partial<Record<InterpretationDomain,{scope:string;layers:{layer:TransitLayerId;status:string;existingRuleIds:string[];newRuleIds:string[];specialDirections:string[]}[];jointRoutes:{ruleId:string;kind:string;novelty:string;requiredTransitLayers:TransitLayerId[]}[];actualOutcome:null}>>;
 specialFormation:{family:string;layer:TransitLayerId;status:string;natalQualityHypothesis:string|null;actualFormationChange:null}[];actualImpact:null;
}
interface PreviewBoundary {status:InterpretationStatus;empiricallyValidated:false;independentlyValidated:false;limitations:string[]}
export interface InterpretationSummary extends PreviewBoundary {
 version:'interpretation-summary-v1-preview';sourceVersion:string;natalStatus:InterpretationStatus;
 judgment:InterpretationSummaryJudgment;domains:Partial<Record<InterpretationDomain,InterpretationDomainSummary>>;
 temporal:InterpretationTemporalSummary|null;evidencePolicy:'summary-only-use-full-packet-for-conditions-and-witnesses';
}
export interface InterpretationCompact extends PreviewBoundary {
 version:'interpretation-packet-v1-preview';sourceVersion:string;natalStatus:InterpretationStatus;
 judgment:Record<string,unknown>;ordinaryAlternative:unknown;domains:Partial<Record<InterpretationDomain,Record<string,unknown>>>;temporal:Record<string,unknown>|null;
 evidence:{actors:Record<string,unknown>[];mechanisms:Record<string,unknown>[];objectives:Record<string,unknown>[];changes:Record<string,unknown>[];newRoutes:Record<string,unknown>[]};
}
export interface InterpretationNatalFull extends PreviewBoundary {version:'traditional-judgment-v11.5-preview';packet:Record<string,unknown>;ordinaryAlternative:unknown;domains:Partial<Record<InterpretationDomain,Record<string,unknown>>>}
export interface InterpretationTemporalFull extends PreviewBoundary {version:'traditional-judgment-v11.6-preview';natal:InterpretationNatalFull;temporal:Record<string,unknown>}
export type InterpretationResult =
 | {version:typeof INTERPRETATION_VERSION;detail:'summary';scope:InterpretationScope;status:InterpretationStatus;result:InterpretationSummary}
 | {version:typeof INTERPRETATION_VERSION;detail:'compact';scope:InterpretationScope;status:InterpretationStatus;result:InterpretationCompact}
 | {version:typeof INTERPRETATION_VERSION;detail:'full';scope:'natal';status:InterpretationStatus;result:InterpretationNatalFull}
 | {version:typeof INTERPRETATION_VERSION;detail:'full';scope:'temporal';status:InterpretationStatus;result:InterpretationTemporalFull};
export function analyzeInterpretation(input:InterpretationInput & {detail?:'summary'}):Extract<InterpretationResult,{detail:'summary'}>;
export function analyzeInterpretation(input:InterpretationInput & {detail:'compact'}):Extract<InterpretationResult,{detail:'compact'}>;
export function analyzeInterpretation(input:InterpretationInput & {detail:'full';target:TemporalInstant}):Extract<InterpretationResult,{detail:'full';scope:'temporal'}>;
export function analyzeInterpretation(input:InterpretationInput & {detail:'full';target?:undefined}):Extract<InterpretationResult,{detail:'full';scope:'natal'}>;
export function analyzeInterpretation(input:InterpretationInput):InterpretationResult;
