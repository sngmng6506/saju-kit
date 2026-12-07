import {getSaju} from '../../core/calendar.js';
import {tenGodForStem} from '../../core/natal.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from '../reference/reference-matrix-v1.js';
export const CHART_PAIR_MATRIX_VERSION='chart-pair-matrix-v1-preview';
const sides=['left','right'];
const positions=['year','month','day','hour'];
export function analyzeChartPairMatrix(input){
 if(!input||input.policy!==CHART_PAIR_MATRIX_VERSION||sides.some(s=>!input[s]?.birth||!['verified-chart','provisional-chart'].includes(input[s].birthBasis)))throw new SajuError('chart-pair-input','두 명식의 출생 정보와 분석 정책을 확인해 주세요.');
 const charts=Object.fromEntries(sides.map(s=>[s,getSaju(input[s].birth)]));
 return projectChartPairMatrix(charts,input);
}
// Internal request-owned charts only. No rebasing either chart's judgment.
export function projectChartPairMatrix(charts,input){
 const matrix=Object.fromEntries(sides.map(s=>[s,analyzeReferenceMatrix({saju:charts[s],policy:REFERENCE_MATRIX_VERSION})]));
 const base={version:CHART_PAIR_MATRIX_VERSION,status:sides.some(s=>input[s].birthBasis==='provisional-chart')?'restricted':sides.every(s=>matrix[s].completeHour)?'diagnostic':'partial',completeHour:Object.fromEntries(sides.map(s=>[s,matrix[s].completeHour])),canonicalReference:'own-day',selectionAuthority:false,empiricallyValidated:false,relationshipQuality:null,compatibilityScore:null,limitations:['cross-chart-relative-ten-gods-not-natal-assignments','two-charts-not-one-natal-chart','no-interpersonal-causal-effect','no-combined-strength-or-pattern','no-relationship-outcome']};
 if(base.status==='restricted')return {...base,actors:[],pairs:[],references:[]};
 const bySide=Object.fromEntries(sides.map(side=>[side,matrix[side].actors.map(a=>({...a,id:side+':'+a.id,side,canonicalTenGod:tenGodForStem(charts[side].pillars.day.stem,a.stem)}))]));
 const pairs=bySide.left.flatMap(a=>bySide.right.map(b=>({id:JSON.stringify([a.id,b.id]),leftActorId:a.id,rightActorId:b.id,leftRelativeTenGod:tenGodForStem(a.stem,b.stem),rightRelativeTenGod:tenGodForStem(b.stem,a.stem),elementRelation:elementRelation(a.element,b.element),sameStem:a.stem===b.stem,effective:null})));
 const references=sides.flatMap(side=>positions.map(position=>{
  const anchor=bySide[side].find(a=>a.position===position&&a.layer==='visible');
  if(!anchor)return {side,position,available:false,anchorId:null,pairIds:[]};
  return {side,position,available:true,anchorId:anchor.id,pairIds:pairs.filter(p=>p[side+'ActorId']===anchor.id).map(p=>p.id)};
 }));
 return {...base,actors:[...bySide.left,...bySide.right],pairs,references};
}
