import type {Branch,ChartInput} from './index.js';
export type HourModule = 'sensitivity'|'interpretation'|'witness'|'rescueCoverage'|'jointCoverage';
export type HourDetail = 'summary'|'detailed';
export interface HourCoverage {rows:number;partialObserved:number;allCompletions:number;someCompletions:number;partialOnly:number;invariantContext:number;varyingContext:number}
export interface HourInterpretationMeta {patternStatus:string;synthesisStatus:string;familyHypothesis:string|null;balanceStatus:string;climateStatus:string}
export interface HourAllocationSummary {status:string;allocationStatus:string;exhaustive:boolean;stopReason:string|null;sampleCount:number;multiRescueSharedSampleCount:number;supportRescueSharedSampleCount:number;multiRescueSharing:string;netEffectConfirmed:null}
export interface HourJointCandidate {candidateId:string;status:string;threatCount:number;coveredThreatCount:number;supportCount:number;allThreatsHaveObservedAlternative:boolean|null;modes:Record<'observed'|'supportedOnly',HourAllocationSummary>|null;resolutionConfirmed:null}
export interface HourSummaryModules {
 sensitivity:{actions:HourCoverage;killingComparisons:HourCoverage};
 interpretation:{coverage:HourCoverage;byType:Record<string,HourCoverage>;partial:HourInterpretationMeta;completions:HourInterpretationMeta[];selectedPattern:null;usefulElement:null};
 witness:{coverage:HourCoverage;byKind:Record<string,HourCoverage>};
 rescueCoverage:{threats:number;byCoverage:Record<string,number>;partialThreats:number;partialWithAlternative:number;resolutionConfirmed:null};
 jointCoverage:{partial:HourJointCandidate[];completions:{branch:Branch;candidates:HourJointCandidate[]}[];resolutionConfirmed:null};
}
/** Detailed proof rows deliberately require narrowing; no unvalidated effect type. */
interface HourDetailedBase {version:string;scope:string;selectionAuthority:false}
export interface HourDetailedModules {
 sensitivity:HourDetailedBase & {completionBranches:Branch[];completionCount:12;actions:unknown[];killingComparisons:unknown[];effective:null};
 interpretation:HourDetailedBase & {completionBranches:Branch[];partial:HourInterpretationMeta;completions:HourInterpretationMeta[];rows:unknown[];selectedPattern:null;usefulElement:null;effective:null};
 witness:HourDetailedBase & {completionBranches:Branch[];rows:unknown[];effective:null};
 rescueCoverage:HourDetailedBase & {completionBranches:Branch[];threats:unknown[];effective:null};
 jointCoverage:HourDetailedBase & {partial:unknown[];completions:{branch:Branch;candidates:unknown[]}[];resolutionConfirmed:null};
}
export interface HourExecution {patternBuilds:13;synthesisBuilds:0|13}
interface HourBundleBase {scope:'fixed-three-pillar-structural-completions';execution:HourExecution;selectionAuthority:false;effective:null}
export interface HourSummaryBundle extends HourBundleBase {version:'hour-analysis-summary-research-v1';detailLevel:'summary-only';completionBranches:Branch[];results:Partial<HourSummaryModules>}
export interface HourDetailedBundle extends HourBundleBase {version:'hour-analysis-research-v1';results:Partial<HourDetailedModules>}
export interface HourAnalysisInput {saju:ChartInput;birthBasis:'verified-chart';policy:'hour-analysis-v1';modules?:readonly HourModule[];detail?:HourDetail}
interface HourEnvelope {version:'hour-analysis-v1';scope:'fixed-three-pillar-structural-completions';selectionAuthority:false;effective:null;limitations:string[]}
export type HourAnalysisResult = HourEnvelope & ({detail:'summary';result:HourSummaryBundle}|{detail:'detailed';result:HourDetailedBundle});
export const HOUR_ANALYSIS_VERSION:'hour-analysis-v1';
export function analyzeHourUncertainty(input:HourAnalysisInput & {detail?:'summary'}):Extract<HourAnalysisResult,{detail:'summary'}>;
export function analyzeHourUncertainty(input:HourAnalysisInput & {detail:'detailed'}):Extract<HourAnalysisResult,{detail:'detailed'}>;
export function analyzeHourUncertainty(input:HourAnalysisInput):HourAnalysisResult;
