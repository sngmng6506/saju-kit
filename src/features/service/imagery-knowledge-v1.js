import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {stemInfo,branchElement} from '../../core/elements.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
import {describeTenGod,TEN_GOD_KNOWLEDGE_VERSION} from '../interpretation/ten-god-knowledge-v1.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const IMAGERY_KNOWLEDGE_VERSION='imagery-knowledge-v1-preview';
export const IMAGERY_CONVENTION='sanming-classical-symbols-v1';
const sources=[
 {id:'sanming-celestial',work:'三命通會',section:'卷二 十干分配天文',url:'https://www.shidianguji.com/book/SK1610/chapter/1kf5v6o9bwr3n',provenance:'classical-electronic-transcription'},
 {id:'sanming-stem-ground',work:'三命通會',section:'卷二 論天干陰陽生死',url:'https://eluc.app/read/KR3g0042/3',provenance:'classical-electronic-transcription'},
 {id:'sanming-geography',work:'三命通會',section:'卷二 十二支分配地理',url:'https://www.shidianguji.com/book/SK1610/chapter/1kf5v6o9bx3qr',provenance:'classical-electronic-transcription'},
 {id:'native-ten-god',work:'saju-kit',section:TEN_GOD_KNOWLEDGE_VERSION,url:null,provenance:'existing-editorial-vocabulary'}
];
const stemRows=[
 ['갑','甲','우레',['건축용 목재','기둥과 들보']],
 ['을','乙','바람',['수목','가지와 잎']],
 ['병','丙','태양',['화로','제련 불']],
 ['정','丁','별',['등불']],
 ['무','戊','노을',['산','성벽']],
 ['기','己','구름',['경작지']],
 ['경','庚','달',['쇠와 철']],
 ['신','辛','서리',['금속 광물']],
 ['임','壬','가을 이슬',['못과 넓은 물']],
 ['계','癸','봄비',['샘물']]
];
const branchRows=[
 ['자','子','먹물 연못'],['축','丑','버드나무 언덕'],['인','寅','넓은 골짜기'],['묘','卯','푸른 숲'],
 ['진','辰','풀과 늪'],['사','巳','큰 역참'],['오','午','봉화대'],['미','未','꽃 정원'],
 ['신','申','큰 도읍'],['유','酉','절의 종'],['술','戌','불태운 들판'],['해','亥','천상의 강']
];
const gods=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
const facet=(kind,labels,sourceId)=>({kind,labels,sourceId,interpretation:'symbolic-vocabulary-only'});
const catalog=[
 ...stemRows.map(([symbol,hanja,celestial,ground])=>({id:'stem:'+symbol,category:'stem',symbol,hanja,element:stemInfo(symbol).element,facets:[facet('celestial',[celestial],'sanming-celestial'),facet('terrestrial',ground,'sanming-stem-ground')],nativeKnowledge:null})),
 ...branchRows.map(([symbol,hanja,landscape])=>({id:'branch:'+symbol,category:'branch',symbol,hanja,element:branchElement(symbol),facets:[facet('geographic',[landscape],'sanming-geography')],nativeKnowledge:null})),
 ...gods.map(symbol=>{const nativeKnowledge=describeTenGod(symbol);return {id:'ten-god:'+symbol,category:'ten-god',symbol,hanja:null,element:null,facets:[facet('functional',[nativeKnowledge.meaning],'native-ten-god')],nativeKnowledge};})
];
const byId=new Map(catalog.map(x=>[x.id,x]));
const positions=['year','month','day','hour'];
export function listImageryKnowledge(){return structuredClone({version:IMAGERY_KNOWLEDGE_VERSION,convention:IMAGERY_CONVENTION,sources,entries:catalog,editionCollationComplete:false});}
export function getImageryKnowledge(id){
 const row=byId.get(id);return row?structuredClone({...row,sources:sources.filter(s=>row.facets.some(f=>f.sourceId===s.id))}):null;
}
const bad=()=>new SajuError('imagery-knowledge-input','물상 지식 정책과 출생 근거를 확인해 주세요.');
function validate(input){
 if(!input||input.policy!==IMAGERY_KNOWLEDGE_VERSION||input.convention!==IMAGERY_CONVENTION||input.target!==undefined||input.targets!==undefined||
 (input.positions!==undefined&&(!Array.isArray(input.positions)||!input.positions.length||new Set(input.positions).size!==input.positions.length||input.positions.some(p=>!positions.includes(p)))))throw bad();
}
export function analyzeImageryKnowledge(input){
 validate(input);if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return project(getSaju(input.birth),input.birthBasis,input);
}
export function projectImageryKnowledge(result,input){
 validate(input);if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 return project({pillars:result.modules.unified.chart.pillars},result.birthBasis,input);
}
function project(chart,birthBasis,input){
 const p=validateNatalPillars(chart),completeHour=p.hour!==null,selected=input.positions??positions;
 const base={version:IMAGERY_KNOWLEDGE_VERSION,convention:IMAGERY_CONVENTION,completeHour,selectedPositions:[...selected],canonicalReference:'day',hiddenStemsBasis:HIDDEN_STEMS_VERSION,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['classical-electronic-transcriptions-not-edition-collation','korean-labels-editorial-paraphrases','source-facets-not-exclusive-objects','ten-god-vocabulary-editorial-not-classical-quotation','day-self-ten-god-is-reference-label','hidden-occurrence-not-visible-expression','branch-symbol-not-each-hidden-stem-symbol','no-composite-image-or-classical-formation-inference','no-personality-occupation-health-or-event-inference']};
 if(birthBasis==='provisional-chart')return {...base,status:'restricted',slots:[],actors:[],knowledge:[],sources:[]};
 const actors=[],used=new Set();
 const attach=(position,stem,hiddenRole)=>{
  const tenGod=tenGodForStem(p.day.stem,stem),id=hiddenRole===null?'visible:'+position:'hidden:'+position+':'+stem;
  const stemKnowledgeId='stem:'+stem,tenGodKnowledgeId='ten-god:'+tenGod;
  used.add(stemKnowledgeId);used.add(tenGodKnowledgeId);
  actors.push({id,position,layer:hiddenRole===null?'visible':'hidden',stem,hiddenRole,tenGod,dayReference:id==='visible:day',stemKnowledgeId,tenGodKnowledgeId,actualExpression:null});
  return id;
 };
 const slots=positions.filter(position=>selected.includes(position)).map(position=>{
  const q=p[position];
  if(!q)return {position,available:false,stemActorId:null,branchKnowledgeId:null,hiddenActorIds:[],actualImage:null};
  const stemActorId=attach(position,q.stem,null),branchKnowledgeId='branch:'+q.branch;used.add(branchKnowledgeId);
  const hiddenActorIds=getHiddenStems(q.branch).map(h=>attach(position,h.stem,h.role));
  return {position,available:true,stemActorId,branchKnowledgeId,hiddenActorIds,actualImage:null};
 });
 const knowledge=catalog.filter(x=>used.has(x.id));
 return structuredClone({...base,status:completeHour?'diagnostic':'partial',slots,actors,knowledge,sources:sources.filter(s=>knowledge.some(k=>k.facets.some(f=>f.sourceId===s.id)))});
}
