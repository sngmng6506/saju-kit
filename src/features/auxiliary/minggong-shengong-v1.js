import {getSaju} from '../../core/calendar.js';
import {STEMS,BRANCHES,mod} from '../../core/ganji.js';
import {SajuError} from '../../core/error.js';
import {lookupNayin} from './nayin-taiyuan-v1.js';
export const MINGGONG_SHENGONG_VERSION='minggong-shengong-v1-preview';
export function palaceFromMonthHour(yearStem,monthOrdinal,hourBranch,kind){
 const y=STEMS.indexOf(yearStem),h=BRANCHES.indexOf(hourBranch);
 if(y<0||h<0||!Number.isInteger(monthOrdinal)||monthOrdinal<1||monthOrdinal>12||!['ming','shen'].includes(kind))throw new SajuError('palace-basis','명궁 신궁 기준이 올바르지 않습니다.');
 const b=kind==='ming'?mod(4-monthOrdinal-h,12):mod(monthOrdinal+8-h,12);
 const stem=STEMS[mod((y%5)*2+2+mod(b-2,12),10)],branch=BRANCHES[b];
 return {stem,branch,text:stem+branch};
}
export function analyzeMinggongShengong(input){
 if(!input||input.policy!==MINGGONG_SHENGONG_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('palace-input','명궁 신궁 정책과 출생 근거가 필요합니다.');
 return projectMinggongShengong(getSaju(input.birth),input);
}
export function projectMinggongShengong(chart,input){
 const p=chart.pillars;
 const base={version:MINGGONG_SHENGONG_VERSION,selectionAuthority:false,actualOutcome:null,limitations:['month-basis-variants-not-source-adjudicated','lunar-leap-month-number-retained','year-stem-from-native-solar-year','shen-modern-convention-not-sanming-text','not-ziwei-palaces','no-judgment-effect']};
 if(input.birthBasis!=='verified-chart'||!p.hour)return {...base,status:'restricted',views:[],reason:input.birthBasis!=='verified-chart'?'provisional-chart':'hour-unavailable'};
 const views=[{id:'solar-term-month-v1',monthOrdinal:mod(BRANCHES.indexOf(p.month.branch)-2,12)+1,leap:null},{id:'lunar-numbered-month-v1',monthOrdinal:chart.lunar.month,leap:chart.lunar.leap}].map(v=>{
 const ming=palaceFromMonthHour(p.year.stem,v.monthOrdinal,p.hour.branch,'ming'),shen=palaceFromMonthHour(p.year.stem,v.monthOrdinal,p.hour.branch,'shen');
 return {...v,yearStem:p.year.stem,hourBranch:p.hour.branch,ming:{pillar:ming,nayin:lookupNayin(ming),source:'https://zh.wikisource.org/wiki/三命通會/卷二'},shen:{pillar:shen,nayin:lookupNayin(shen),source:'https://lifefate.ai/bazi/method',authority:'modern-reported-convention'},selected:null};
 });
 return {...base,status:'diagnostic',views,reason:null};
}
