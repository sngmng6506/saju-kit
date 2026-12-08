import {SajuError} from '../../core/error.js';
import {getSaju,instantKey} from '../../core/calendar.js';
import {birthLowerBoundUtc9} from '../../core/clock.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {getDaeun} from '../movement-v6/daeun.js';
import {observeTransitLayers} from './evidence.js';
export const TEMPORAL_CONTEXT_VERSION='temporal-context-v1';
export function analyzeTemporalContext(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||!input.birth||typeof input.birth!=='object'||Array.isArray(input.birth))throw new SajuError('temporal-input','출생 정보가 필요합니다.');
 const chart=getSaju(input.birth);
 const birth={...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'};
 return evaluateTemporalContext({chart,birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:input.policy});
}
export function evaluateTemporalContext({chart,birth,birthBasis,target,gender,policy}){
 if(policy!==TEMPORAL_CONTEXT_VERSION)throw new SajuError('temporal-policy','시간축 관측 정책을 명시해야 합니다.');
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw new SajuError('strength-birth-basis','원국 확정 여부를 명시해야 합니다.');
 if(gender!=null&&!['남','여'].includes(gender))throw new SajuError('gender','대운 계산 구분이 올바르지 않습니다.');
 const calendar=getTemporalPillars(target),completeHour=chart.pillars.hour!==null;
 const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
 if(stamp(calendar.target)<stamp(birthLowerBoundUtc9(birth,birth)))throw new SajuError('temporal-before-birth','출생 시점 이전은 분석하지 않습니다.');
 const meta={version:TEMPORAL_CONTEXT_VERSION,calendar,completeHour,birthBasis,effectsConfirmed:false,selectionAuthority:false,score:null,limitations:['traditional-observations-only','no-exact-daeun-transition','day-civil-midnight-not-birth-day-boundary','group-membership-not-transformation','cross-layer-repetition-not-natal-self-punishment',birth.hh==null?'birth-date-only-lower-bound':'birth-minute-lower-bound']};
 const daeun={status:gender==null?'not-requested':'unavailable',reason:gender==null?null:'provisional-chart',band:null,calculation:null};
 if(birthBasis==='provisional-chart')return {...meta,status:'unavailable',reason:'provisional-chart',daeun,observations:null};
 if(gender!=null){
  if(!completeHour||birth.hh==null||birth.mm==null)daeun.reason='missing-exact-supported-hour';
  else{
   const calculation=getDaeun({saju:chart,birth,gender});
   const band=calculation.pillars.find(b=>b.fromYear<=target.y&&target.y<=b.toYear)??null;
   Object.assign(daeun,{status:band?'observed':'outside-bands',reason:band?null:target.y<calculation.pillars[0].fromYear?'before-first-band':'after-last-band',band,calculation});
  }
 }
 const layers=[...(daeun.band?[{id:'daeun',pillar:daeun.band}]:[]),{id:'seun',pillar:calendar.seun.pillar},{id:'wolun',pillar:calendar.wolun.pillar},{id:'ilun',pillar:calendar.ilun.pillar}];
 return {...meta,status:completeHour&&daeun.status!=='unavailable'?'diagnostic':'partial',reason:null,daeun,observations:observeTransitLayers(chart,layers,{crossLayerRepetitionOnly:true})};
}
