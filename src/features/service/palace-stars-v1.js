import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-policy-v1.js';

export const PALACE_STARS_VERSION='palace-stars-v1-preview';
export const PALACE_STARS_CONVENTION='nangwol-eight-palaces-v1';
const source=(id,locator)=>({work:'낭월 사주심리학 2권',author:'박주현',type:'modern-school',locator,url:'https://nangwol.com/post/'+id});
const define=(position,layer,id,name,starName,palaceStars,focus,sourceId,comparison=null)=>({
 position,layer,id,name,starName,palaceStars,focus,
 source:source(sourceId,name+'의 배속'),comparison
});
const definitions=[
 define('year','stem','year-stem','통제궁','편재궁',['편재'],'외부 자원과 관계를 관리하는 방식','2994'),
 define('year','branch','year-branch','자애궁','정인궁',['정인'],'수용과 돌봄의 상징','2995'),
 define('month','stem','month-stem','표현궁','식신궁',['식신'],'생각과 능력을 드러내는 방식','2993'),
 define('month','branch','month-branch','사회궁','관살궁',['정관','편관'],'사회적 질서와 제약의 상징','2992',{attributedTo:'하건충',reportedStars:['정관'],basis:'secondary-attribution-only',source:source('2992','월지 관살궁')}),
 define('day','stem','day-stem','주체궁','비겁궁',['비견','겁재'],'자기 중심의 상징적 성분','2986',{attributedTo:'하건충',reportedStars:['비견'],basis:'secondary-attribution-only',source:source('2986','일간 비겁궁')}),
 define('day','branch','day-branch','신체궁','정재궁',['정재'],'몸과 가까운 생활 관계의 상징','2989'),
 define('hour','stem','hour-stem','종교궁','편인궁',['편인'],'가치와 내적 탐구의 상징','2991'),
 define('hour','branch','hour-branch','희망궁','상관궁',['상관'],'희망과 미래 활동의 상징','2990')
];
export function listPalaceStarDefinitions(){return structuredClone(definitions);}
const bad=()=>new SajuError('palace-stars-input','궁성론 정책, 배속 관례 및 출생 근거를 확인해 주세요.');
function validate(input){
 if(!input||input.policy!==PALACE_STARS_VERSION||input.convention!==PALACE_STARS_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
}
export function analyzePalaceStars(input){
 validate(input);if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return projectPalaceStarChart(getSaju(input.birth),input.birthBasis);
}
export function projectPalaceStars(result,input){
 validate(input);if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 return projectPalaceStarChart({pillars:result.modules.unified.chart.pillars},result.birthBasis);
}
// Only called with trusted request-local natal pillars.
export function projectPalaceStarChart(chart,birthBasis){
 const p=validateNatalPillars(chart),completeHour=p.hour!==null,day=p.day.stem;
 const base={version:PALACE_STARS_VERSION,convention:PALACE_STARS_CONVENTION,completeHour,canonicalReference:'day',hiddenStemsBasis:HIDDEN_STEMS_VERSION,
 sources:{school:source('2980','궁성의 원리'),subject:source('2998','일간 비겁궁 분석'),example:source('3094','도입의 명식 예시')},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['modern-school-not-universal-classical-doctrine','ha-attribution-secondary-not-reconstructed-school','fixed-palace-label-not-observed-star','fixed-geng-only-for-subject-occupant','hidden-stems-use-native-convention-not-source-verified-order','no-branch-dominant-psychology-or-duration','symbolic-domain-not-personality-or-health-inference','no-religion-or-belief-inference','no-fortune-or-personal-outcome']};
 if(birthBasis==='provisional-chart')return {...base,status:'restricted',palaces:[]};
 const palaces=listPalaceStarDefinitions().map(d=>{
  const q=p[d.position];if(!q)return {...d,available:false,occupants:[],principalActorId:null};
  const occupants=d.layer==='stem'?[{id:'visible:'+d.position,stem:q.stem,hiddenRole:null}]:getHiddenStems(q.branch).map(h=>({id:'hidden:'+d.position+':'+h.stem,stem:h.stem,hiddenRole:h.role}));
  const psychologicalReference=d.id==='day-stem'?'경':day;
  const rows=occupants.map(a=>{
   const canonicalTenGod=tenGodForStem(day,a.stem),schoolTenGod=tenGodForStem(psychologicalReference,a.stem);
   return {...a,canonicalTenGod,schoolTenGod,schoolReference:d.id==='day-stem'?'fixed-geng-subject':'actual-day-stem',referenceStem:psychologicalReference,
    matchesPalaceStar:d.palaceStars.includes(schoolTenGod),actualTrait:null};
  });
  return {...d,available:true,occupants:rows,principalActorId:rows.find(a=>a.hiddenRole==='principal')?.id??null};
 });
 return {...base,status:completeHour?'diagnostic':'partial',palaces};
}
