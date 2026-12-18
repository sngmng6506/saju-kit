import {birthLowerBoundUtc9} from '../../core/clock.js';

const basis='UTC+09:00';
const at=t=>Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm);
const stamp=ms=>{const d=new Date(ms);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes(),timeBasis:basis};};
function addMonths(t,months){
 const date=new Date(Date.UTC(t.y,t.m-1+months,1,t.hh,t.mm));
 const y=date.getUTCFullYear(),m=date.getUTCMonth()+1;
 return Date.UTC(y,m-1,Math.min(t.d,new Date(Date.UTC(y,m,0)).getUTCDate()),t.hh,t.mm);
}
// 3 source days = 12 calendar months; residual source minutes are
// scaled using a conventional 30-day month (120 elapsed minutes per minute).
// Each decade is 120 calendar months from the first transition, not a
// fixed number of days or a chained, potentially drifting clamp.
export function projectPreciseDaeun(birth,calculation){
 const origin=birthLowerBoundUtc9(birth,birth);
 const months=Math.floor(calculation.minutes/360);
 const residualMinutes=(calculation.minutes%360)*120;
 const first=stamp(addMonths(origin,months)+residualMinutes*60000);
 const boundary=i=>stamp(addMonths(first,i*120));
 return {policy:'daeun-calendar-month-v1',timeBasis:basis,precision:'minute-input-estimate',
  elapsed:{years:Math.floor(months/12),months:months%12,days:Math.floor(residualMinutes/1440),hours:Math.floor(residualMinutes%1440/60),minutes:residualMinutes%60},
  referenceJeol:stamp(at(origin)+(calculation.direction==='순행'?1:-1)*calculation.minutes*60000),
  firstStartsAt:first,
  bands:calculation.pillars.map((nominalBand,i)=>({nominalBand,startsAt:boundary(i),endsBefore:boundary(i+1)}))};
}
