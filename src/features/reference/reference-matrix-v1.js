import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_MATRIX_VERSION='reference-matrix-v1-preview';
const positions=['year','month','day','hour'];
export function analyzeReferenceMatrix({saju,policy}={}){
 if(policy!==REFERENCE_MATRIX_VERSION)throw new SajuError('reference-policy','다중 기준 분석 정책을 명시해 주세요.');
 const p=validateNatalPillars(saju);
 const actors=positions.flatMap(position=>{
  const v=p[position];if(!v)return [];
  return [{id:'visible:'+position,position,layer:'visible',stem:v.stem,...stemInfo(v.stem),hiddenRole:null},
   ...getHiddenStems(v.branch).map(h=>({id:'hidden:'+position+':'+h.stem,position,layer:'hidden',stem:h.stem,...stemInfo(h.stem),hiddenRole:h.role}))];
 });
 const references=positions.map(position=>{
  const a=actors.find(x=>x.id==='visible:'+position);
  if(!a)return {position,available:false,anchorId:null,relations:[]};
  return {position,available:true,anchorId:a.id,relations:actors.map(x=>({targetId:x.id,self:x.id===a.id,tenGod:tenGodForStem(a.stem,x.stem),elementRelation:elementRelation(a.element,x.element)}))};
 });
 return {version:REFERENCE_MATRIX_VERSION,completeHour:p.hour!==null,actors,references,canonicalReference:'day',scope:'relative-stem-correspondence',empiricallyValidated:false,limitations:['non-day-ten-gods-are-relative-analogues','no-rebased-pattern-or-useful-god','same-stem-not-same-occurrence','no-effective-strength-or-personality-inference']};
}
