import {getSaju} from '../../core/calendar.js';
import {tenGodForStem} from '../../core/natal.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from './reference-matrix-v1.js';
export const REFERENCE_TRANSIT_VERSION='reference-transit-v1-preview';
function category(rel){
 const {type,direction}=rel;
 return type==='same'?'peer':type==='generate'?(direction==='left-to-right'?'generationGiven':'generationReceived'):(direction==='left-to-right'?'controlGiven':'controlReceived');
}
export function analyzeReferenceTransit(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_VERSION||!input.birth)throw new SajuError('reference-transit-policy','다중 관점 운세 정책과 출생 정보를 확인해 주세요.');
 return projectReferenceTransit(getSaju(input.birth),input);
}
// Internal: the chart must be derived from this request's birth input.
export function projectReferenceTransit(chart,input){
 const birth={...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'};
 const temporal=evaluateTemporalContext({chart,birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:TEMPORAL_CONTEXT_VERSION});
 const base={version:REFERENCE_TRANSIT_VERSION,status:temporal.status,completeHour:temporal.completeHour,canonicalReference:'day',calendar:temporal.calendar,daeun:{status:temporal.daeun.status,reason:temporal.daeun.reason,band:temporal.daeun.band},selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:[...temporal.limitations,'non-day-relative-ten-gods-not-rebased-judgment','transit-relationship-not-confirmed-effect','no-transit-root-or-effective-force-inference']};
 if(!temporal.observations)return {...base,actors:[],arrivals:[],references:[],pairs:[],groups:null};
 const matrix=analyzeReferenceMatrix({saju:chart,policy:REFERENCE_MATRIX_VERSION});
 const day=chart.pillars.day.stem;
 const arrivals=temporal.observations.layers.flatMap(l=>[
  {id:'transit:'+l.id+':visible',transitLayer:l.id,layer:'visible',stem:l.stem.stem,...stemInfo(l.stem.stem),hiddenRole:null,canonicalTenGod:l.stem.tenGod},
  ...l.branch.hiddenStems.map(h=>({id:'transit:'+l.id+':hidden:'+h.stem,transitLayer:l.id,layer:'hidden',stem:h.stem,...stemInfo(h.stem),hiddenRole:h.role,canonicalTenGod:h.tenGod}))
 ]);
 const references=matrix.references.map(r=>{
  if(!r.available)return {position:r.position,available:false,anchorId:null,relations:[],pairIds:[]};
  const anchor=matrix.actors.find(a=>a.id===r.anchorId);
  return {position:r.position,available:true,anchorId:r.anchorId,canonicalTenGod:tenGodForStem(day,anchor.stem),relations:arrivals.map(a=>{
   const relation=elementRelation(anchor.element,a.element);
   return {arrivalId:a.id,relativeTenGod:tenGodForStem(anchor.stem,a.stem),canonicalTenGod:a.canonicalTenGod,elementRelation:relation,category:category(relation),effective:null};
  }),pairIds:temporal.observations.pairs.filter(p=>p.right===r.position).map(p=>p.left+':'+p.right)};
 });
 return {...base,actors:matrix.actors,arrivals,references,pairs:temporal.observations.pairs.map(p=>({...p,id:p.left+':'+p.right})),groups:temporal.observations.groups};
}
