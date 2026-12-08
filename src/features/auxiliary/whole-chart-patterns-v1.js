import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,analyzeNatalStructure} from '../../core/natal.js';
import {stemInfo,branchElement} from '../../core/elements.js';
import {branchGroupDefinitions,stemCombination,branchPairRelations} from '../../core/relations.js';
import {pillarFromIndex} from '../../core/ganji.js';
import {SajuError} from '../../core/error.js';
import {observeMingliFormation} from '../service/mingli-formation-v1.js';

export const WHOLE_CHART_PATTERNS_VERSION='whole-chart-patterns-v1-preview';
const positions=['year','month','day','hour'];
const sm='https://zh.wikisource.org/zh-hant/三命通會_(四庫全書本)/卷06';
const ml='https://www.suanzhun.net/dianji/mingliyueyan/928.html';
const names=[['wood','gok-jik','곡직격','曲直格','나무가 한 방향으로 자라는 형상'],['fire','yeom-sang','염상격','炎上格','불꽃이 위로 치솟는 형상'],['earth','ga-saek','가색격','稼穡格','흙이 씨앗을 길러내는 형상'],['metal','jong-hyeok','종혁격','從革格','금속이 변화하여 기물을 이루는 형상'],['water','yun-ha','윤하격','潤下格','물이 아래로 흐르며 적시는 형상']];
const row=(id,name,hanja,locator,imagery,traditionalMeaning,rule,source=sm,notation='classical-heading')=>({id,name,hanja,category:'whole-chart-formation',notation,source:{type:'classical-text',work:source===sm?'삼명통회':'명리약언',url:source,locator},imagery,traditionalMeaning,rule});
const catalog=[
 row('cheon-won-il-gi','천원일기','天元一氣','天元一氣','네 천간이 한 글자로 모이는 형상','고서는 지지의 생화와 형극을 함께 검토하며 일기 자체를 무조건 귀하게 보지 않았다.','same-stems'),
 row('ji-mul-sang-dong','지물상동','地物相同','天元一氣','네 지지가 같은 글자로 모이는 형상','고서는 지지의 동일성과 천간의 작용을 함께 검토했다.','same-branches',sm,'classical-phrase'),
 row('gan-ji-il-gi','간지일기','干支一氣','天元一氣','네 기둥이 하나의 간지로 반복되는 형상','천원일기의 더 좁은 반복 구조로 제시되며 간지별 평가가 다르다.','same-pillars',sm,'classical-phrase'),
 row('yang-gan-bul-jap','양간불잡','兩干不雜','兩干不雜','두 천간이 번갈아 놓이는 형상','고서는 두 글자의 교대 배열을 별도 구조로 기록했다.','alternating-stems'),
 row('cheon-ji-deok-hap','천지덕합','天地德合','天地德合','두 기둥의 위와 아래가 함께 맞물리는 형상','천간합과 지지합을 함께 보며 고서는 위치에 따른 차이도 언급한다.','double-harmony'),
 ...[['sa-saeng','사위순전·사생','四位純全・四生',['인','신','사','해']],['sa-jeong','사위순전·사정','四位純全・四正',['자','오','묘','유']],['sa-myo','사위순전·사묘','四位純全・四墓',['진','술','축','미']]].map(([id,name,hanja,branches])=>({...row(id,name,hanja,'四位純全','네 지지 유형이 빠짐없이 갖춰진 형상','고서는 네 글자의 완비를 따로 논하며 상호 충돌과 조건 차이를 기록했다.','four-branch-set',sm,'classical-phrase'),branches})),
 row('yang-sin-seong-sang','양신성상','兩神成象','看兩神成象法','두 오행이 반씩 놓인 형상','고서는 두 오행의 균정과 청명함을 중시하며 단순히 두 오행만 있다고 상격으로 보지 않았다.','two-elements-four-four',ml),
 ...names.map(([element,id,name,hanja,imagery])=>({...row(id,name,hanja,'看一行得氣法',imagery,'일간과 같은 오행의 방·국을 검토하며 월령, 시주 생왕 및 극파 여부를 따로 살핀다.','one-element-group',ml,'classical-phrase'),element}))
];
const groups=branchGroupDefinitions();
const pairs=p=>positions.flatMap((left,i)=>positions.slice(i+1).flatMap(right=>{
 if(!p[left]||!p[right])return [];
 const stem=stemCombination(p[left].stem,p[right].stem),relations=branchPairRelations(p[left].branch,p[right].branch);
 return [{left,right,stem,six:relations.find(x=>x.type==='branch.sixHarmony')??null,clash:relations.some(x=>x.type==='branch.clash')}];
}));
const examplePairs=new Set(['metal,water','fire,wood','metal,wood','fire,metal']);
const groupSets=element=>element==='earth'?[{kind:'earth-storage',branches:['진','술','축','미']}]:[...groups.seasonal.filter(g=>g.element===element).map(g=>({kind:'seasonal',branches:g.branches})),...groups.three.filter(g=>g.element===element).map(g=>({kind:'three',branches:g.branches}))];
function match(r,p){
 const q=positions.map(k=>p[k]),s=q.map(x=>x.stem),b=q.map(x=>x.branch);
 switch(r.rule){
 case 'same-stems':return new Set(s).size===1;
 case 'same-branches':return new Set(b).size===1;
 case 'same-pillars':return new Set(q.map(x=>x.text)).size===1;
 case 'alternating-stems':return s[0]===s[2]&&s[1]===s[3]&&s[0]!==s[1];
 case 'double-harmony':return pairs(p).some(x=>x.stem&&x.six);
 case 'four-branch-set':return r.branches.every(x=>b.includes(x));
 case 'two-elements-four-four':{
 const counts=analyzeNatalStructure({saju:{pillars:p}}).elementCounts;
 return Object.values(counts).filter(x=>x===4).length===2;
 }
 case 'one-element-group':return stemInfo(p.day.stem).element===r.element&&groupSets(r.element).some(g=>g.branches.every(x=>b.includes(x)));
 default:throw Error('unknown whole chart rule');
 }
}
export function listWholeChartPatterns(){return structuredClone(catalog);}
export function getWholeChartPattern(id){return structuredClone(catalog.find(x=>x.id===id)??null);}
export function analyzeWholeChartPatterns(input){
 if(!input||input.policy!==WHOLE_CHART_PATTERNS_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||(input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))throw new SajuError('whole-chart-pattern-input','전체 명식 조합 정책과 출생 근거를 확인해 주세요.');
 return projectWholeChartPatterns(getSaju(input.birth),input);
}
export function projectWholeChartPatterns(chart,input){
 const p=validateNatalPillars(chart),completeHour=!!p.hour;
 const base={version:WHOLE_CHART_PATTERNS_VERSION,completeHour,catalogSize:catalog.length,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['literal-structure-not-effective-force','missing-hour-completions-are-logical-not-calendar-births','no-special-formation-selection','source-specific-subsets','no-implied-fortune']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',patterns:[],links:[]};
 const known=positions.filter(k=>p[k]),q=known.map(k=>p[k]),contacts=pairs(p);
 const native=completeHour?observeMingliFormation({saju:chart,birthBasis:input.birthBasis}):null;
 const counts=analyzeNatalStructure({saju:chart}).elementCounts;
 // Conservative logical completions: all sexagenary pillars, not an inferred birth hour.
 const completions=completeHour?[p]:Array.from({length:60},(_,i)=>({...p,hour:pillarFromIndex(i)}));
 const patterns=listWholeChartPatterns().map(r=>{
 const hits=completions.filter(x=>match(r,x)).length;
 let status=hits===completions.length?'structural-match':hits===0?'not-matched':'undetermined';
 const evidence={positions:known,visibleStems:q.map(x=>x.stem),branches:q.map(x=>x.branch)};
 const unresolved=['月令과 실제 작용력','문헌의 길흉 판단과 성립 조건'];
 if(r.rule==='double-harmony'){
  evidence.pairs=contacts.filter(x=>x.stem&&x.six).map(x=>({left:x.left,right:x.right,stem:x.stem,six:x.six,sourcePriority:x.right==='hour'?'hour-contact':x.right==='day'?'day-contact':'other-contact',actualTransformation:null}));
  evidence.bothAdjacentPairs=evidence.pairs.some(x=>x.left==='year'&&x.right==='month')&&evidence.pairs.some(x=>x.left==='day'&&x.right==='hour')?true:completeHour?false:null;
  unresolved.push('천간합과 지지합의 실제 작용 및 합화');
 }
 if(r.rule==='four-branch-set'){evidence.requiredBranches=r.branches;evidence.missingBranches=r.branches.filter(x=>!q.some(v=>v.branch===x));}
 if(r.rule==='two-elements-four-four'){
  evidence.surfaceCounts=counts;evidence.sourceExamplePair=completeHour&&status==='structural-match'?examplePairs.has(Object.keys(counts).filter(k=>counts[k]>0).sort().join(',')):null;
  evidence.nativeReview=native?.two??null;unresolved.push('지장간 혼재 및 두 오행의 실제 균형');
 }
 if(r.rule==='one-element-group'){
  evidence.dayElement=stemInfo(p.day.stem).element;
  evidence.groups=groupSets(r.element).map(g=>({...g,matched:g.branches.filter(x=>q.some(v=>v.branch===x)),missing:g.branches.filter(x=>!q.some(v=>v.branch===x))}));
  evidence.nativeReview=native?.one?.element===r.element?native.one:null;
  const earth=evidence.groups[0];
  // Mingli Yueyan also allows two or three distinct earth storage branches,
  // but this is a review candidate, not equivalent to the full four set.
  evidence.earthPartialReview=r.element==='earth'&&evidence.dayElement==='earth'&&earth.matched.length>=2&&earth.matched.length<4;
  if(status==='not-matched'&&evidence.earthPartialReview)status='review-candidate';
  unresolved.push('월령 통기·시주 생왕·극파','방합·삼합의 실제 성립');
 }
 evidence.clashPairs=contacts.filter(x=>x.clash).map(x=>[x.left,x.right]);
 return {...r,status,evidence,unresolved,actualFormation:null};
 });
 // Nested names are linked as shared structural evidence, not extra confirmations.
 const found=id=>patterns.find(x=>x.id===id)?.status==='structural-match';
 const links=found('gan-ji-il-gi')?['cheon-won-il-gi','ji-mul-sang-dong'].map(id=>({from:'gan-ji-il-gi',to:id,kind:'implies-structural-match',independentEvidence:false})):[];
 return {...base,status:completeHour?'diagnostic':'partial',patterns:input.includeNonMatches?patterns:patterns.filter(x=>x.status!=='not-matched'),links};
}
