import {analyzeShinsal,SHINSAL_VERSION} from '../shinsal/index.js';
import {SajuError} from '../../core/error.js';
export const SHINSAL_KNOWLEDGE_VERSION='shinsal-knowledge-v1-preview';
// Local provenance registry describes the existing rule policy, not a new
// textual verification or a universal classical interpretation.
const sources={
 classical3:{kind:'classical-reference',label:'삼명통회 권3',url:'https://zh.wikisource.org/wiki/三命通會/卷三'},
 tianyi:{kind:'classical-reference',label:'삼명통회 사고전서본 권3',url:'https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷03'},
 classical6:{kind:'classical-reference',label:'삼명통회 권6',url:'https://zh.wikisource.org/zh-hant/三命通會/卷六'},
 twelve:{kind:'modern-convention',label:'현대 한국 십이신살 배속표',url:'https://kk-flow.com/data/twelve-sinsal.html'},
 dayBasis:{kind:'modern-convention',label:'일지 기준 배속 관례',url:'https://taegeukk.tistory.com/179'},
 munchang:{kind:'modern-convention',label:'현대 문창 배속표',url:'https://origin.seowoongwan.com/dict/sinsal/munchang'},
 taegeuk:{kind:'modern-convention',label:'현대 태극 배속표',url:'https://www.astralnex.com/wiki/ko/bazi/fate-stars/tai-ji-noble'},
 taegeukVariant:{kind:'variant-reference',label:'태극 배속 차이',url:'https://www.dk-saju.com/sinsal/태극귀인'},
 baekho:{kind:'modern-convention',label:'현대 백호 배속표',url:'https://origin.seowoongwan.com/dict/sinsal/baekho'},
 baekhoVariant:{kind:'variant-reference',label:'일주 중심 백호 관례',url:'https://dongnebosal.com/learn-sinsal.html'}
};
const meanings={
 geopsal:['loss-and-competition','손실·경쟁이라는 전통적 상징'],
 jaesal:['constraint','제약·충돌이라는 전통적 상징'],
 cheonsal:['external-constraint','외부 제약이라는 전통적 상징'],
 jisal:['movement','이동·활동이라는 전통적 상징'],
 nyeonsal:['social-attraction','교류·매력이라는 전통적 상징'],
 wolsal:['obstruction','정체·제약이라는 전통적 상징'],
 mangsin:['public-exposure','노출·평판이라는 전통적 상징'],
 jangseong:['authority','주도·권한이라는 전통적 상징'],
 banan:['position','지위·안착이라는 전통적 상징'],
 yeokma:['movement','이동·변동이라는 전통적 상징'],
 yukhae:['friction','불편·마찰이라는 전통적 상징'],
 hwagae:['solitude-and-culture','고독·문화·몰입이라는 전통적 상징'],
 cheonEul:['assistance','도움·보조라는 전통적 상징'],
 munchang:['learning-and-writing','학습·문장이라는 전통적 상징'],
 taegeuk:['traditional-noble','태극귀인이라는 전통적 귀인 명칭'],
 yangin:['blade','양간의 제왕 위치에 대응하는 전통적 명칭'],
 gongmang:['cycle-absence','일주 순에서 빠지는 두 지지'],
 goegang:['named-day-pillar','괴강으로 분류하는 특정 일주'],
 baekho:['named-pillar','백호로 분류하는 특정 간지']
};
function convention(r){
 if(r.ruleId.startsWith('twelve-forward-'))return {sourceIds:r.basisPosition==='day'?['twelve','dayBasis']:['twelve'],variantIds:[],scope:'modern-korean-twelve-forward',notes:['year-and-day-bases-separate','dohwa-alias-not-extra-hit']};
 const entries={
 cheonEul:[['tianyi'],[],'dual-day-stem',['jia-wu-geng-chou-wei','no-day-night-selection']],
 munchang:[['munchang'],[],'modern-ten-stem',['not-all-classical-wenxing-variants']],
 taegeuk:[['taegeuk'],['taegeukVariant'],'modern-day-stem',['geng-xin-yin-hai','no-year-stem-variant']],
 yangin:[['classical3'],[],'yang-stems-only',['wu-same-as-bing','no-yin-blade']],
 gongmang:[['classical3'],[],'day-xun-void',['other-natal-positions','no-cancellation']],
 goegang:[['classical6'],[],'four-day-pillars',['day-only']],
 baekho:[['baekho'],['baekhoVariant'],'modern-seven-all-pillars',['not-classical-attribution','each-pillar']]
 };
 const [sourceIds,variantIds,scope,notes]=entries[r.id];
 return {sourceIds,variantIds,scope,notes};
}
const ruleKey=r=>JSON.stringify([r.ruleId,r.id,r.basisPosition]);
export function analyzeShinsalKnowledge(input){
 if(!input||input.policy!==SHINSAL_KNOWLEDGE_VERSION)throw new SajuError('shinsal-knowledge-policy','신살 해석 정책을 명시해 주세요.');
 const native=analyzeShinsal({...input,policy:SHINSAL_VERSION});
 const base={version:SHINSAL_KNOWLEDGE_VERSION,observationVersion:SHINSAL_VERSION,status:native.status,completeHour:native.completeHour,observedPositions:native.observedPositions,missingPositions:native.missingPositions,selectionAuthority:false,effectsConfirmed:false,empiricallyValidated:false,limitations:[...native.limitations,'source-registry-inherited-from-shinsal-v1-docs','not-independent-textual-verification','themes-editorial-not-source-quotations','no-positive-negative-voting']};
 const rules=native.rules.map(r=>({...r,key:ruleKey(r),...convention(r),theme:meanings[r.id][0],description:meanings[r.id][1]}));
 const observations=native.observations.map(o=>{
  const key=ruleKey({ruleId:o.ruleId,id:o.id,basisPosition:o.basis.position});
  const r=rules.find(x=>x.key===key);
  if(!r)throw Error('unbound shinsal rule');
  return {...o,observationId:JSON.stringify([key,o.target.position]),ruleKey:key,theme:r.theme,description:r.description,actualOutcome:null};
 });
 // Basis-specific observations remain individually traceable, but a
 // target occurrence has only one group per symbol and target field/value.
 const groups=new Map();
 for(const o of observations){
  const id=JSON.stringify([o.id,o.target.position,o.target.field,o.target.value]);
  if(!groups.has(id))groups.set(id,{id,symbol:o.id,label:o.label,aliases:[...o.aliases],target:structuredClone(o.target),observationIds:[],independentConfirmation:null});
  groups.get(id).observationIds.push(o.observationId);
 }
 const used=new Set(rules.flatMap(r=>[...r.sourceIds,...r.variantIds]));
 return {...base,voidBranches:native.voidBranches,sources:[...used].map(id=>({id,...sources[id],provenance:'inherited-project-reference'})),rules,observations,targetGroups:[...groups.values()]};
}
