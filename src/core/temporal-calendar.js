import {SajuError} from './error.js';
import {getDayPillar,solarTermInstant,instantKey} from './calendar.js';
import {monthPillarForYear,pillarFromIndex} from './ganji.js';
export const TEMPORAL_CALENDAR_VERSION='temporal-calendar-v1';
const basis='UTC+09:00';
const term=(y,i)=>{const {key,...t}=solarTermInstant(y,i);return t;};
const key=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
const boundary=(y,m)=>m===12?term(y+1,0):term(y,2*m);
export function getWolun(solarYear,month){
 if(!Number.isInteger(solarYear)||solarYear<1899||solarYear>2100||!Number.isInteger(month)||month<1||month>12)throw new SajuError('month-range','절기 연도와 1~12 월운 순번을 지정해야 합니다.');
 return {solarYear,month,pillar:monthPillarForYear(solarYear,(month+1)%12),startsAt:boundary(solarYear,month),endsBefore:month===12?boundary(solarYear+1,1):boundary(solarYear,month+1),timeBasis:basis};
}
export function getIlun(date){
 const pillar=getDayPillar(date);
 return {date:{y:date.y,m:date.m,d:date.d},pillar,dayBoundary:'civil-midnight',timeBasis:basis};
}
export function getTemporalPillars(target){
 if(target?.timeBasis!==basis)throw new SajuError('temporal-time-basis','분석 대상은 UTC+09:00 기준으로 지정해야 합니다.');
 if(!Number.isInteger(target.hh)||target.hh<0||target.hh>23||!Number.isInteger(target.mm)||target.mm<0||target.mm>59)throw new SajuError('time','분석 대상 시각의 시와 분이 필요합니다.');
 const ilun=getIlun(target),at=key(target);
 const solarYear=at>=key(boundary(target.y,1))?target.y:target.y-1;
 const seun={year:solarYear,pillar:pillarFromIndex(solarYear-1984),startsAt:boundary(solarYear,1),endsBefore:boundary(solarYear+1,1)};
 const wolun=Array.from({length:12},(_,i)=>getWolun(solarYear,i+1)).find(m=>key(m.startsAt)<=at&&at<key(m.endsBefore));
 if(!wolun)throw new SajuError('temporal-boundary','월운 구간을 찾을 수 없습니다.');
 return {version:TEMPORAL_CALENDAR_VERSION,target:{...ilun.date,hh:target.hh,mm:target.mm,timeBasis:basis},seun,wolun,ilun};
}
