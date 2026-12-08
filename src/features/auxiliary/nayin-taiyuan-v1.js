import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars} from '../../core/natal.js';
import {STEMS,BRANCHES,pillarFromIndex,mod} from '../../core/ganji.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const NAYIN_TAIYUAN_VERSION='nayin-taiyuan-v1-preview';
const rows=['海中金','爐中火','大林木','路旁土','劍鋒金','山頭火','澗下水','城頭土','白蠟金','楊柳木','泉中水','屋上土','霹靂火','松柏木','長流水','沙中金','山下火','平地木','壁上土','金箔金','覆燈火','天河水','大驛土','釵釧金','桑柘木','大溪水','沙中土','天上火','石榴木','大海水'];
const ko=['해중금','노중화','대림목','노방토','검봉금','산두화','간하수','성두토','백랍금','양류목','천중수','옥상토','벽력화','송백목','장류수','사중금','산하화','평지목','벽상토','금박금','복등화','천하수','대역토','차천금','상자목','대계수','사중토','천상화','석류목','대해수'];
const elements={金:'metal',木:'wood',水:'water',火:'fire',土:'earth'};
export function lookupNayin(pillar){
 const index=Array.from({length:60},(_,i)=>pillarFromIndex(i)).findIndex(p=>p.stem===pillar?.stem&&p.branch===pillar?.branch&&p.text===pillar?.text);
 if(index<0)throw new SajuError('nayin-pillar','올바른 육십갑자가 필요합니다.');
 const i=Math.floor(index/2);return {index,pairIndex:i,name:ko[i],hanja:rows[i],element:elements[rows[i].at(-1)],effective:null};
}
const sources={nayin:'https://www.chenshupaipan.com/books/2/83.html',table:'https://cialloshushu.com/hant/tables/nayin.html',taiyuan:'https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷02',shift:'https://www.mingyisidao.cn/zh-hant/classics/bazi/tracing-the-sources-of-destiny-theory/'};
export function analyzeNayinTaiyuan(input){
 if(!input||input.policy!==NAYIN_TAIYUAN_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('nayin-taiyuan-input','납음 태원 정책과 출생 근거가 필요합니다.');
 return projectNayinTaiyuan(getSaju(input.birth),input);
}
// Internal projection of a chart calculated from the same request.
export function projectNayinTaiyuan(chart,input){
 const p=validateNatalPillars(chart);
 const base={version:NAYIN_TAIYUAN_VERSION,sources:{...sources},completeHour:!!p.hour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['nayin-not-stem-element','nayin-not-strength-input','taiyuan-not-medical-conception-date','civil-300-day-month-proxy-not-full-classical-reconstruction','no-convention-selection']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',pillars:[],relations:[],taiyuan:[]};
 const pillars=Object.entries(p).filter(([,v])=>v).map(([position,v])=>({position,pillar:{...v},nayin:lookupNayin(v)}));
 const relations=pillars.flatMap((a,i)=>pillars.slice(i+1).map(b=>({left:a.position,right:b.position,relation:elementRelation(a.nayin.element,b.nayin.element),effective:null})));
 const stem=STEMS[mod(STEMS.indexOf(p.month.stem)+1,10)],branch=BRANCHES[mod(BRANCHES.indexOf(p.month.branch)+3,12)],shift={stem,branch,text:stem+branch};
 const date=new Date(Date.UTC(chart.solar.y,chart.solar.m-1,chart.solar.d-300)),target={y:date.getUTCFullYear(),m:date.getUTCMonth()+1,d:date.getUTCDate()};
 let retro=null,reason=null;
 try{retro=getSaju({...target,timezone:input.birth.timezone}).pillars.month;}catch(e){if(!(e instanceof SajuError))throw e;reason=e.code??'calendar-policy-unavailable';}
 const make=(id,pillar,reason,date)=>({id,status:pillar?'observed':'unavailable',pillar: pillar?{...pillar}:null,nayin:pillar?lookupNayin(pillar):null,reason,date,selected:null,relations:pillar?pillars.map(q=>({position:q.position,relation:elementRelation(lookupNayin(pillar).element,q.nayin.element),effective:null})):[]});
 return {...base,status:p.hour?'diagnostic':'partial',pillars,relations,taiyuan:[make('month-shift-v1',shift,null,null),make('civil-300-day-month-proxy-v1',retro,reason,target)]};
}
