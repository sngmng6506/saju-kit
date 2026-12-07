import {STEMS,BRANCHES} from '../../core/ganji.js';
import {stemInfo,branchElement} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {describeTenGod} from '../interpretation/ten-god-knowledge-v1.js';
import {listPatternFamilies,listPatternSubtypes} from '../interpretation/pattern-knowledge-v1.js';
import {listMechanismRules} from '../interpretation/mechanism-knowledge-v1.js';
export const DETAIL_CATALOG_VERSION='detail-catalog-v1-preview';
const hanStem='甲乙丙丁戊己庚辛壬癸',hanBranch='子丑寅卯辰巳午未申酉戌亥';
const elements={wood:'목',fire:'화',earth:'토',metal:'금',water:'수'};
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
const relations=[
 ['stem.combine','천간합','정해진 두 천간의 합 관계','combination'],
 ['branch.sixHarmony','육합','정해진 두 지지의 합 관계','combination'],
 ['branch.threeHarmonyCandidate','삼합 후보','삼합 구성 중 두 지지가 관찰됨; 완성된 삼합과 구분','combination'],
 ['branch.seasonalHarmonyCandidate','방합 후보','방합 구성 중 두 지지가 관찰됨; 완성된 방합과 구분','combination'],
 ['branch.threeHarmony','삼합','정해진 세 지지가 모두 관찰되는 구조','combination'],
 ['branch.seasonalHarmony','방합','같은 계절의 세 지지가 모두 관찰되는 구조','combination'],
 ['branch.clash','충','정해진 두 지지의 대립 관계','clash'],
 ['branch.break','파','전통적으로 파로 분류되는 지지 관계','clash'],
 ['branch.harm','해','전통적으로 해로 분류되는 지지 관계','clash'],
 ['branch.wonjin','원진','전통적으로 원진으로 분류되는 지지 관계','clash'],
 ['branch.selfPunishment','자형','특정 지지의 서로 다른 두 출현 사이의 형 관계','clash'],
 ['branch.mutualPunishment','상형','자·묘 사이의 형 관계','clash'],
 ['branch.punishmentCandidate','삼형 후보','삼형의 일부 구성 요소가 관찰되는 관계','clash'],
 ['branch.threePunishment','삼형','정해진 세 지지가 모두 관찰되는 형 관계','clash']
];
const positions=[
 ['year','연주','출생 연도의 간지; 전통적으로 조상·초기 환경 등의 상징과 연결하는 해석이 있음'],
 ['month','월주','출생 월의 간지; 월령과 사회적 환경 등의 상징을 검토하는 위치'],
 ['day','일주','출생 일의 간지; 일간을 기준으로 삼고 일지에 관계의 상징을 연결하는 해석이 있음'],
 ['hour','시주','출생 시각의 간지; 전통적으로 후반기·자녀·결과 등의 상징과 연결하는 해석이 있음']
];
const make=(id,category,label,definition,parent,details={})=>({id,category,label,definition,parentConceptId:parent,details,scope:'traditional-concept',empiricallyValidated:false});
const rows=[
 ...STEMS.map((s,i)=>{const x=stemInfo(s);return make('stem:'+s,'stem',s+'('+hanStem[i]+')',(x.yinYang==='yang'?'양':'음')+elements[x.element]+'에 해당하는 천간','stem-branch',{stem:s,...x});}),
 ...BRANCHES.map((b,i)=>make('branch:'+b,'branch',b+'('+hanBranch[i]+')',elements[branchElement(b)]+'에 배속되는 지지','stem-branch',{branch:b,element:branchElement(b),hiddenStems:getHiddenStems(b)})),
 ...gods.map(g=>{const x=describeTenGod(g);return make('ten-god:'+g,'ten-god',g,x.meaning,'ten-gods',x);}),
 ...listPatternFamilies().map(x=>make('pattern:'+x.family,'pattern',x.label,x.structuralMeaning,'pattern',x)),
 ...listPatternSubtypes().map(x=>make('subtype:'+x.label,'subtype',x.label,x.meaning,'pattern',x)),
 ...listMechanismRules().map(x=>make('mechanism:'+x.ruleId,'mechanism',x.label,x.meaning,'mechanism',x)),
 ...relations.map(([id,label,definition,parent])=>make('relation:'+id,'relation',label,definition,parent,{relationType:id,actualEffect:null})),
 ...positions.map(([id,label,definition])=>make('position:'+id,'position',label,definition,'pillars',{position:id,actualKinship:null})),
 make('kinship:overview','kinship','육친','십성과 궁위를 가족 관계에 연결하는 전통적 해석 체계; 학파와 성별 관례에 차이가 있음','ten-gods',{actualKinship:null})
];
const catalog=new Map(rows.map(x=>[x.id,x]));
export function getDetailConcept(id){return catalog.has(id)?structuredClone(catalog.get(id)):null;}
export function listDetailConcepts(){return [...catalog.values()].map(x=>structuredClone(x));}
