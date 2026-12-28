import {getConcept,listConcepts,CONCEPT_CATALOG_VERSION} from './concept-catalog-v1.js';
import {analyzeChartConcepts,CHART_CONCEPTS_VERSION} from './chart-concepts-v1.js';
import {SajuError} from '../../core/error.js';
export {getConcept,listConcepts,CONCEPT_CATALOG_VERSION,CHART_CONCEPTS_VERSION};
export function getLearningPath(id){
 if(!getConcept(id))throw new SajuError('concept-id','지원하지 않는 개념입니다.');
 const seen=new Set(),ordered=[];
 function visit(key){if(seen.has(key))return;const c=getConcept(key);for(const p of c.prerequisites)visit(p);seen.add(key);ordered.push(c);}
 visit(id);return ordered;
}
export function analyzeEducation(input){
 if(!input||input.policy!==CHART_CONCEPTS_VERSION)throw new SajuError('concept-input','교육 정책을 명시해야 합니다.');
 return projectEducationOutput(analyzeChartConcepts(input),input);
}
export function projectEducationOutput(result,input){
 const ids=input.conceptIds===undefined?listConcepts().map(c=>c.id):input.conceptIds;
 if(!Array.isArray(ids)||new Set(ids).size!==ids.length||[...ids].some(id=>!getConcept(id)))throw new SajuError('concept-id','개념 목록을 확인해 주세요.');
 const byId=new Map(result.concepts.map(c=>[c.id,c]));
 return {...result,concepts:ids.map(id=>byId.get(id)),selectedConceptIds:[...ids]};
}
