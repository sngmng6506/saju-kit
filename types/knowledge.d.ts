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
