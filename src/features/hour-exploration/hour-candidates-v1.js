import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {BRANCHES} from '../../core/ganji.js';
export const HOUR_CANDIDATES_VERSION='hour-candidates-v1-preview';
const format=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const range=(start,end)=>({startMinute:start,endMinuteExclusive:end,start:format(start),endExclusive:format(end),minutes:end-start});
const boundaryErrors=new Set(['day-boundary','clock-policy-open']);
const key=p=>JSON.stringify(['year','month','day','hour'].map(pos=>p[pos].text));
// Exact enumeration under the existing minute-resolution calendar contract.
// The caller supplies a civil date, not a guessed time or chart.
export function enumerateHourCandidates(input){
 if(!input||input.policy!==HOUR_CANDIDATES_VERSION||!input.birth||typeof input.birth!=='object'||Array.isArray(input.birth))throw new SajuError('hour-candidates-input','시주 탐색 정책과 출생 날짜가 필요합니다.');
 const b=input.birth;
 if(b.hh!=null||b.mm!=null)throw new SajuError('hour-candidates-time','시주 탐색에는 시각을 입력하지 않습니다.');
 const birth={y:b.y,m:b.m,d:b.d,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options};
 const groups=new Map(),excluded=[];
 let current=null;
 const flush=end=>{
  if(!current)return;
  const interval=range(current.start,end);
  if(current.reason){
   excluded.push({reason:current.reason,...interval});
  }else{
   let candidate=groups.get(current.key);
   if(!candidate){
    candidate={id:current.key,hourBranch:current.pillars.hour.branch,pillars:structuredClone(current.pillars),intervals:[],representative:{hh:Math.floor(current.start/60),mm:current.start%60},coveredMinutes:0,hypothetical:true};
    groups.set(current.key,candidate);
   }
   candidate.intervals.push(interval);candidate.coveredMinutes+=interval.minutes;
  }
 };
 for(let minute=0;minute<1440;minute++){
  let row;
  try{
   const chart=getSaju({...birth,hh:Math.floor(minute/60),mm:minute%60});
   row=chart.pillars.hour?{key:key(chart.pillars),pillars:chart.pillars}:{key:'excluded:clock-hour-unsupported',reason:'clock-hour-unsupported'};
  }catch(err){
   if(!(err instanceof SajuError)||!boundaryErrors.has(err.code))throw err;
   row={key:'excluded:'+err.code,reason:err.code};
  }
  if(current?.key!==row.key){flush(minute);current={...row,start:minute};}
 }
 flush(1440);
 const candidates=[...groups.values()];
 const types=BRANCHES.map(branch=>({branch,candidateIds:candidates.filter(c=>c.hourBranch===branch).map(c=>c.id)}));
 const coveredMinutes=candidates.reduce((sum,c)=>sum+c.coveredMinutes,0);
 return {version:HOUR_CANDIDATES_VERSION,status:coveredMinutes===1440?'complete':coveredMinutes?'partial-coverage':'unavailable',types,candidates,excluded,coveredMinutes,excludedMinutes:1440-coveredMinutes,empiricallyValidated:false,limitations:['minute-resolution-calendar-policy','unsupported-time-not-inferred','hypothetical-charts-not-verified-birth-time','interval-duration-not-fit-probability']};
}
