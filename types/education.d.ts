import type {BirthInput,BirthBasis,Gender,TemporalInstant} from './index.js';
import type {InterpretationStatus} from './interpretation.js';
export const CONCEPT_CATALOG_VERSION:'concept-catalog-v1-preview';
export const CHART_CONCEPTS_VERSION:'chart-concepts-v1-preview';
export interface Concept {id:string;label:string;definition:string;prerequisites:string[];relatedConcepts:string[];scope:'traditional-concept';empiricallyValidated:false}
export interface ChartConcept extends Concept {exampleStatus:'available'|'restricted'|'not-projected';examples:{kind:'observation'|'conditional-judgment';basis:string;data:unknown}[]}
export interface EducationInput {birth:BirthInput;birthBasis:BirthBasis;policy:typeof CHART_CONCEPTS_VERSION;target?:TemporalInstant;gender?:Gender|null;conceptIds?:string[]}
export interface EducationResult {version:typeof CHART_CONCEPTS_VERSION;completeHour:boolean;judgmentStatus:InterpretationStatus;concepts:ChartConcept[];selectedConceptIds:string[];empiricallyValidated:false;limitations:string[]}
export function getConcept(id:string):Concept|null;
export function listConcepts():Concept[];
export function getLearningPath(id:string):Concept[];
export function analyzeEducation(input:EducationInput):EducationResult;
