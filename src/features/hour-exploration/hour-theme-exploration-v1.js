import {analyzeHourExploration,HOUR_EXPLORATION_VERSION} from './hour-exploration-v1.js';
import {tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
export const HOUR_THEME_EXPLORATION_VERSION='hour-theme-exploration-v1-preview';
// Preferences for traditional symbolic themes, not estimates of personality
// or birth time. Visible and hidden occurrences are separate, unweighted.
const themes=[
 ['peer','자기 기준과 협력',['비견','겁재'],'자신의 기준으로 일하거나 동등한 관계에서 협력하기'],
 ['output','생산과 표현',['식신','상관'],'생각을 표현하고 새로운 결과물을 만들기'],
 ['wealth','자원과 교환',['정재','편재'],'자원을 관리하고 실질적인 결과로 연결하기'],
 ['officer','질서와 책임',['정관','편관'],'책임을 맡고 정해진 요구에 대응하기'],
 ['resource','수용과 탐구',['정인','편인'],'새로운 지식을 받아들이고 깊이 탐구하기']
];
const options=[{id:'interested',label:'관심이 있다'},{id:'not-interested',label:'관심이 적다'},{id:'unknown',label:'잘 모르겠다'}];
const family=g=>themes.find(t=>t[2].includes(g))?.[0]??null;
export function projectHourThemeExploration(exploration,answers=[]){
 if(!Array.isArray(answers))throw new SajuError('theme-answers','주제 응답 목록을 확인해 주세요.');
 const candidates=exploration.candidates.map(c=>{
  const day=c.pillars.day.stem,hour=c.pillars.hour;
  const visible=tenGodForStem(day,hour.stem);
  const hidden=getHiddenStems(hour.branch).map(h=>({...h,tenGod:tenGodForStem(day,h.stem)}));
  const ids=[...new Set([family(visible),...hidden.map(h=>family(h.tenGod))])];
  return {candidateId:c.id,hourBranch:c.hourBranch,visibleTenGod:visible,hiddenTenGods:hidden,themeIds:ids,birthTimeVerified:false};
 });
 const questions=themes.flatMap(([id,label,gods,situation])=>{
  const yes=candidates.filter(c=>c.themeIds.includes(id)).length;
  return yes>0&&yes<candidates.length?[{id:'theme:'+id,themeId:id,label,prompt:situation+'에 얼마나 관심이 있나요?',options:structuredClone(options),traditionalTenGods:[...gods],structuralCoverage:{present:yes,notPresent:candidates.length-yes,separatedPairs:yes*(candidates.length-yes)}}]:[];
 });
 const allowed=new Set(questions.map(q=>q.id)),byId=new Map();
 for(const a of answers){
  if(!a||!allowed.has(a.questionId)||!options.some(o=>o.id===a.answerId)||byId.has(a.questionId))throw new SajuError('theme-answer','주제 문항과 응답을 확인해 주세요.');
  byId.set(a.questionId,a.answerId);
 }
 const selected=questions.filter(q=>byId.get(q.id)==='interested');
 const less=questions.filter(q=>byId.get(q.id)==='not-interested');
 const rows=candidates.map(c=>({...c,interestedThemeMatches:selected.filter(q=>c.themeIds.includes(q.themeId)).map(q=>q.themeId),lessInterestedThemeOverlap:less.filter(q=>c.themeIds.includes(q.themeId)).map(q=>q.themeId)}));
 return {version:HOUR_THEME_EXPLORATION_VERSION,status:questions.length?'available':'insufficient-contrasts',questions,candidates:rows,answeredCount:byId.size,selectedCandidateId:null,birthTimeVerified:false,empiricallyValidated:false,limitations:['theme-interest-not-personality-measure','literal-hour-symbolism-not-functional-strength','theme-absence-not-personality-absence','no-ranking-or-birth-time-inference','separate-from-functional-agreement']};
}
export function analyzeHourThemeExploration(input){
 if(!input||input.policy!==HOUR_THEME_EXPLORATION_VERSION)throw new SajuError('hour-theme-policy','시주 주제 탐색 정책을 명시해 주세요.');
 const exploration=analyzeHourExploration({birth:input.birth,policy:HOUR_EXPLORATION_VERSION});
 return projectHourThemeExploration(exploration,input.answers);
}
