import type {BirthInput,BirthBasis,Gender,TemporalInstant} from './index.js';
import type {InterpretationStatus,InterpretationDomain} from './interpretation.js';
export const CHART_KNOWLEDGE_VERSION:'chart-knowledge-v12-preview';
export type KnowledgeDetail='profile'|'summary'|'compact'|'full';
export interface KnowledgeInput {birth:BirthInput;birthBasis:BirthBasis;policy:typeof CHART_KNOWLEDGE_VERSION;target?:TemporalInstant;gender?:Gender|null;detail?:KnowledgeDetail;domains?:InterpretationDomain[]}
type Data=Record<string,unknown>;
interface Boundary {empiricallyValidated:false;independentlyValidated:false;limitations:string[]}
export interface ChartProfile extends Boundary {version:'chart-profile-v1-preview';judgmentStatus:InterpretationStatus;status:'restricted'|'conditional-profile'|'family-unresolved';headline:string;sections:{id:string;title:string;text:string;references:Data[]}[];structure:Data|null;useful:Data|null;mechanisms:Data|null;domains:Data[];temporal:Data|null}
export interface KnowledgeSummary extends Boundary {version:'knowledge-summary-v1-preview';headline:string;status:ChartProfile['status'];sections:{id:string;title:string;text:string}[];structure:Data|null;useful:Data|null;mechanisms:Data|null;tenGods:Data[];domains:Data[];temporal:Data|null}
export interface KnowledgeCompact extends Boundary {version:'knowledge-compact-v1-preview';profile:ChartProfile;tenGodKnowledge:Data;usefulRoleKnowledge:Data;mechanismKnowledge:Data;domainKnowledge:Data;temporalKnowledge:Data|null;patternKnowledge:Data}
export interface KnowledgeFull extends Omit<KnowledgeCompact,'version'> {version:typeof CHART_KNOWLEDGE_VERSION;status:InterpretationStatus;judgment:Data}
type Envelope<D extends KnowledgeDetail,R>={version:typeof CHART_KNOWLEDGE_VERSION;detail:D;scope:'natal'|'temporal';status:InterpretationStatus;selectedDomains:InterpretationDomain[];result:R};
export type KnowledgeResult=Envelope<'profile',ChartProfile>|Envelope<'summary',KnowledgeSummary>|Envelope<'compact',KnowledgeCompact>|Envelope<'full',KnowledgeFull>;
export function analyzeKnowledge(input:KnowledgeInput & {detail?:'summary'}):Envelope<'summary',KnowledgeSummary>;
export function analyzeKnowledge(input:KnowledgeInput & {detail:'profile'}):Envelope<'profile',ChartProfile>;
export function analyzeKnowledge(input:KnowledgeInput & {detail:'compact'}):Envelope<'compact',KnowledgeCompact>;
export function analyzeKnowledge(input:KnowledgeInput & {detail:'full'}):Envelope<'full',KnowledgeFull>;
export function analyzeKnowledge(input:KnowledgeInput):KnowledgeResult;

export const TEN_GOD_NAVIGATION_VERSION:'ten-god-navigation-v1-preview';
export type NavigationTenGod='비견'|'겁재'|'식신'|'상관'|'정재'|'편재'|'정관'|'편관'|'정인'|'편인';
export interface TenGodMechanismNavigation {
 version:typeof TEN_GOD_NAVIGATION_VERSION;
 knowledge:{tenGod:NavigationTenGod;group:string;meaning:string;constructiveThemes:string;pressureThemes:string;scope:'general-symbolic-context'};
 mechanisms:{ruleId:string;label:string;meaning:string;scope:'traditional-structural-description';conceptId:string;matchedScopes:{tenGods:NavigationTenGod[];scope:'specific-ten-god'|'ten-god-group'}[];actualEffect:null}[];
 scope:'editorial-navigation';empiricallyValidated:false;limitations:string[];
}
export function getTenGodMechanismNavigation(tenGod:string):TenGodMechanismNavigation|null;

export const PATTERN_NAVIGATION_VERSION:'pattern-navigation-v1-preview';
export type PatternReviewClause={kind:'present'|'visible'|'absent';gods:NavigationTenGod[]}|{kind:'contextual';name:string}|{kind:'month-disruption-absent'};
export interface PatternKnowledgeNavigation {
 version:typeof PATTERN_NAVIGATION_VERSION;
 knowledge:{family:string;label:string;structuralMeaning:string;maintenanceThemes:string;pressureThemes:string;scope:'general-doctrinal-context';source:string|null;independentlyValidated:false};
 conceptId:string;
 anchorTenGods:{tenGod:NavigationTenGod;conceptId:string;knowledge:TenGodMechanismNavigation['knowledge']}[];
 motifCoverage:'textual-review-motifs'|'not-in-motif-catalog';
 motifMechanismLinks:{motifId:string;status:'editorially-related'|'not-linked';mechanisms:{ruleId:string;conceptId:string;knowledge:{label:string;meaning:string;scope:'traditional-structural-description'}}[];equivalenceConfirmed:false}[];
 motifs:{kind:'support'|'damage'|'rescue';id:string;clauses:PatternReviewClause[];source:string;actualEffect:null}[];
 scope:'editorial-navigation';selectionAuthority:false;empiricallyValidated:false;limitations:string[];
}
export function getPatternKnowledgeNavigation(family:string):PatternKnowledgeNavigation|null;

export const FUNCTIONAL_OBJECTIVE_NAVIGATION_VERSION:'functional-objective-navigation-v1-preview';
export interface FunctionalObjectiveNavigation {
 version:typeof FUNCTIONAL_OBJECTIVE_NAVIGATION_VERSION;
 description:{objectiveId:string;label:string;meaning:string;scope:'traditional-structural-description'};
 tenGodScopes:NavigationTenGod[][];
 relatedMotifs:{family:string;motifId:string}[];
 mechanisms:PatternKnowledgeNavigation['motifMechanismLinks'][number]['mechanisms'];
 scope:'editorial-navigation';effective:null;selectionAuthority:false;empiricallyValidated:false;limitations:string[];
}
export function listFunctionalObjectiveNavigation():FunctionalObjectiveNavigation[];
export function getFunctionalObjectiveNavigation(objectiveId:string):FunctionalObjectiveNavigation|null;

export const USEFUL_METHOD_NAVIGATION_VERSION:'useful-method-navigation-v1-preview';
export interface UsefulMethodNavigation {
 version:typeof USEFUL_METHOD_NAVIGATION_VERSION;
 reviewMethods:{id:'balance'|'climate'|'pattern'|'mediation'|'remedy';label:string;nativeMeaning:string;meaning:string;evidenceFields:string[]}[];
 usefulRoleMethods:{id:string;meaning:string}[];
 usefulRoleReasons:{id:string;meaning:string}[];
 scope:'editorial-navigation';methodOrder:null;selectionAuthority:false;empiricallyValidated:false;limitations:string[];
}
export function getUsefulMethodNavigation():UsefulMethodNavigation;

export const KNOWLEDGE_PROVENANCE_VERSION:'knowledge-provenance-v1-preview';
export type KnowledgeProvenanceQuery={kind:'ten-god'|'pattern'|'mechanism'|'objective';id:string}|{kind:'motif';id:string;family:string};
export interface KnowledgeProvenance {
 version:typeof KNOWLEDGE_PROVENANCE_VERSION;query:KnowledgeProvenanceQuery;
 direct:{path:string;field:string;source:string|null;attribution:'repository-source-reference'|'repository-description';independentlyReverified:false}[];
 related:{family:string;motifId:string;source:string;relationship:'editorially-related';entailmentConfirmed:false}[];
 independentlyReverified:false;empiricallyValidated:false;rightsCleared:false;limitations:string[];
}
export function getKnowledgeProvenance(query:KnowledgeProvenanceQuery):KnowledgeProvenance|null;

export const KNOWLEDGE_GRAPH_VERSION:'knowledge-graph-v1-preview';
export type KnowledgeGraphKind='ten-god'|'pattern'|'motif'|'mechanism'|'objective'|'review-method'|'useful-role-method'|'useful-role-reason';
export type KnowledgeGraphQuery={kind:Exclude<KnowledgeGraphKind,'motif'>;id:string}|{kind:'motif';id:string;family:string};
export interface KnowledgeGraphNode {key:string;kind:KnowledgeGraphKind;id:string;label:string;family?:string;data:Data}
export interface KnowledgeGraphEdge {from:string;to:string;relation:'related-mechanism'|'anchor-classification'|'review-motif'|'clause-reference'|'editorial-mechanism'|'related-ten-god'|'editorial-motif';context:Data|null;entailmentConfirmed:false}
export interface KnowledgeGraph {
 version:typeof KNOWLEDGE_GRAPH_VERSION;nodes:KnowledgeGraphNode[];edges:KnowledgeGraphEdge[];
 scope:'editorial-navigation';selectionAuthority:false;empiricallyValidated:false;limitations:string[];
}
export interface KnowledgeNeighbors extends Omit<KnowledgeGraph,'nodes'> {node:KnowledgeGraphNode;neighbors:KnowledgeGraphNode[]}
export function getKnowledgeGraph():KnowledgeGraph;
export function getKnowledgeNeighbors(query:KnowledgeGraphQuery):KnowledgeNeighbors|null;

export const CHART_KNOWLEDGE_BINDING_VERSION:'chart-knowledge-binding-v1-preview';
type BindingPacket=import('./service.js').InterpretationSynthesisServiceResult|import('./service.js').FocusedExplanationResult;
export interface ChartKnowledgeEvidence {kind:'ten-god'|'pattern'|'mechanism'|'objective';id:string;evidenceKind:'actor'|'candidate'|'route'|'objective'|'special-family';evidenceId:string;state:string|null;actualEffect:null}
export interface ChartKnowledgeBinding {
 version:typeof CHART_KNOWLEDGE_BINDING_VERSION;sourceVersion:BindingPacket['version'];status:BindingPacket['status'];scope:'natal-catalog-binding';
 nodes:KnowledgeGraphNode[];bindings:(ChartKnowledgeEvidence & {nodeKey:string})[];unmapped:ChartKnowledgeEvidence[];
 selectionAuthority:false;empiricallyValidated:false;limitations:string[];
}
export function bindChartKnowledge(packet:BindingPacket):ChartKnowledgeBinding;
