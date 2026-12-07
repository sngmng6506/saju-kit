import {analyzeChartPairPaths,CHART_PAIR_PATHS_VERSION} from './chart-pair-paths-v1.js';
import {analyzeReferenceTransit,REFERENCE_TRANSIT_VERSION} from '../reference/reference-transit-v1.js';
import {tenGodForStem} from '../../core/natal.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const CHART_PAIR_TEMPORAL_VERSION='chart-pair-temporal-v1-preview';
const sides=['left','right'];
const other=s=>s==='left'?'right':'left';
export function analyzeChartPairTemporal(input){
 if(!input||input.policy!==CHART_PAIR_TEMPORAL_VERSION||!input.target)throw new SajuError('chart-pair-temporal-policy','두 명식의 시간축 정책과 분석 시점을 확인해 주세요.');
 const result=analyzeChartPairPaths({...input,policy:CHART_PAIR_PATHS_VERSION});
 const base={...result,version:CHART_PAIR_TEMPORAL_VERSION,limitations:[...result.limitations,'common-calendar-layers-not-two-independent-arrivals','individual-daeun-not-shared','temporal-correspondence-not-interpersonal-effect','no-exact-daeun-transition','sampled-target-only']};
 if(!result.network)return {...base,temporal:null};
 const own=Object.fromEntries(sides.map(s=>[s,analyzeReferenceTransit({birth:input[s].birth,birthBasis:input[s].birthBasis,gender:input[s].gender,target:input.target,policy:REFERENCE_TRANSIT_VERSION})]));
 const arrivals=[];
 // The common calendar has one occurrence identity, even when the
 // relative ten-god differs between recipients.
 for(const s of sides)for(const a of own[s].arrivals){
  const shared=a.transitLayer!=='daeun';
  const id=(shared?'common':s)+':'+a.id;
  let row=arrivals.find(x=>x.id===id);
  if(!row){row={id,scope:shared?'common-calendar':'individual-daeun',sourceSide:shared?null:s,transitLayer:a.transitLayer,layer:a.layer,stem:a.stem,element:a.element,yinYang:a.yinYang,hiddenRole:a.hiddenRole,ownArrivalIds:{}};arrivals.push(row);}
  if(row.stem!==a.stem||row.element!==a.element)throw Error('common calendar mismatch');
  row.ownArrivalIds[s]=a.id;
 }
 const views=Object.fromEntries(sides.map(side=>{
  const f=result.functional[side],actors=result.actors.filter(a=>a.side===side),day=actors.find(a=>a.id===side+':visible:day');
  return [side,{status:own[side].status,daeun:own[side].daeun,judgmentScope:f.scope,arrivals:arrivals.map(a=>{
   const direction=a.sourceSide===null?'common-calendar':a.sourceSide===side?'own-daeun':'other-daeun';
   const match=f.elementMatches.find(e=>e.element===a.element);
   return {arrivalId:a.id,direction,relativeTenGod:tenGodForStem(day.stem,a.stem),elementDirections:match?[...match.directions]:[],roleRelations:f.roleInteractions.map(r=>{
    const actor=actors.find(x=>x.id===r.actorId);
    return {actorId:actor.id,stance:r.stance,elementRelation:elementRelation(actor.element,a.element),effective:null};
   }),anchorRelations:actors.filter(x=>x.layer==='visible').map(x=>({actorId:x.id,relativeTenGod:tenGodForStem(x.stem,a.stem),elementRelation:elementRelation(x.element,a.element)})),effective:null};
  })}];
 }));
 return {...base,temporal:{calendar:own.left.calendar,own,arrivals,views,actualImpact:null}};
}
