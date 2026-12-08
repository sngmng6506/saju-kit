import {getSaju} from '../../core/calendar.js';
import {daeunDirection} from '../../core/daeun.js';
import {pillarFromIndex} from '../../core/ganji.js';
import {tenGodForStem} from '../../core/natal.js';
import {branchPairRelations,stemCombination} from '../../core/relations.js';
import {SajuError} from '../../core/error.js';
import {lookupNayin} from './nayin-taiyuan-v1.js';
export const MINOR_LUCK_VERSION='minor-luck-v1-preview';
export function analyzeMinorLuck(input){
 if(!input||input.policy!==MINOR_LUCK_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||!Number.isInteger(input.age)||input.age<1||input.age>120||input.gender!==undefined&&!['남','여'].includes(input.gender))throw new SajuError('minor-luck-input','소운 정책, 출생 근거, 1~120세 연령을 확인해 주세요.');
 return projectMinorLuck(getSaju(input.birth),input);
}
export function projectMinorLuck(c,input){
 const p=c.pillars,base={version:MINOR_LUCK_VERSION,age:input.age,ageBasis:'explicit-traditional-age-ordinal',source:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/020/',selectionAuthority:false,actualImpact:null,limitations:['no-automatic-age-boundary','not-daeun-or-seun','no-convention-selection','no-event-prediction']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',views:[]};
 const row=(id,start,step,offset,reason)=>{if(start===null)return {id,status:'unavailable',reason,pillar:null,selected:null};const pillar=pillarFromIndex(start+step*offset);return {id,status:'observed',direction:step===1?'순행':'역행',pillar,nayin:lookupNayin(pillar),tenGod:tenGodForStem(p.day.stem,pillar.stem),contacts:Object.entries(p).filter(([,v])=>v).map(([position,v])=>({position,stemCombination:stemCombination(pillar.stem,v.stem),branchRelations:branchPairRelations(pillar.branch,v.branch),actualImpact:null})),selected:null};};
 const gender=input.gender,step=gender?daeunDirection({yearStem:p.year.stem,gender})==='순행'?1:-1:null;
 const views=[row('fixed-gender-origin-v1',gender?gender==='남'?2:8:null,gender==='남'?1:-1,input.age-1,'gender-unavailable'),row('hour-origin-year-direction-v1',gender&&p.hour?lookupNayin(p.hour).index:null,step,input.age,gender?'hour-unavailable':'gender-unavailable')];
 return {...base,status:views.every(v=>v.status==='observed')?'diagnostic':views.some(v=>v.status==='observed')?'partial':'unavailable',views};
}
