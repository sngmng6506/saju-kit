import {pillarFromIndex} from '../../core/ganji.js';
import {stemInfo,branchElement,elementRelation} from '../../core/elements.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {lifeStage,LIFE_STAGE_VERSION} from '../../core/root-dynamics.js';
import {tenGodForStem} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';
import {lookupNayin,NAYIN_TAIYUAN_VERSION} from '../auxiliary/nayin-taiyuan-v1.js';
import {listImageryKnowledge,analyzeImageryKnowledge,projectImageryKnowledge,IMAGERY_KNOWLEDGE_VERSION,IMAGERY_CONVENTION} from './imagery-knowledge-v1.js';

export const PILLAR_IMAGERY_VERSION='pillar-imagery-v1-preview';
const source={id:'sanming-nayin-imagery',work:'三命通會',section:'卷一 論納音取象',url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v6hfwxnaq',parallelUrl:'https://xuannova.com/zh-hant/library/sanming/9',provenance:'classical-electronic-transcription'};
const notes=[
 ['海中金','물속에 잠겨 형상이 드러나지 않는 금속','잠재·은장'],
 ['爐中火','나무를 연료로 삼는 화로의 불','발현·제련'],
 ['大林木','가지와 잎이 무성한 숲','성장·번성'],
 ['路傍土','형체를 이루어 드러난 길가의 흙','기반·형성'],
 ['劍鋒金','연마되어 날카로워진 칼날','정련·예리함'],
 ['山頭火','산 위에서 빛을 비추는 불','내부의 빛·외부의 어둠'],
 ['澗下水','낮고 습한 곳을 흐르는 물','낮은 곳·흐름'],
 ['城頭土','쌓아 방비하고 보호하는 성벽','축조·방비'],
 ['白鑞金','단단한 기물이 되기 전의 금속','초기 형성·가공'],
 ['楊柳木','가지가 부드러운 버드나무','유연한 형질'],
 ['井泉水','길어도 마르지 않는 우물','공급·지속'],
 ['屋上土','완성된 지붕의 흙','완성·정착'],
 ['霹靂火','물의 자리에 나타난 벼락의 불','갑작스러운 발현'],
 ['松柏木','추위에도 늦게 시드는 소나무와 측백','견고함·지속'],
 ['長流水','차오른 뒤 계속 흐르는 물','축적·흐름'],
 ['沙中金','모래 속에서 분리하고 제련하는 금속','분리·정련'],
 ['山下火','빛이 멀리 미치지 않는 산 아래의 불','빛의 수렴'],
 ['平地木','기운이 뿌리로 돌아가는 평지의 나무','귀근·잠복'],
 ['壁上土','안과 밖을 가르는 벽의 흙','차폐·경계'],
 ['金泊金','얇고 부드럽게 펼쳐진 금박','얇은 형질'],
 ['覆燈火','밝음을 이어주는 등불','조명·전달'],
 ['天河水','높은 곳에서 불을 적시는 하늘의 물','강하·적심'],
 ['大驛土','사방으로 통하는 역참의 땅','통행·연결'],
 ['釵釧金','가공을 마친 비녀와 팔찌','장식·완성'],
 ['桑柘木','아직 형태가 펴지지 않은 뽕나무','굽은 형상·생장'],
 ['大溪水','근원에서 흘러 점차 커지는 시냇물','합류·확장'],
 ['沙中土','수분을 머금어 사물을 기르는 흙','습윤·생육'],
 ['天上火','하늘에서 밝게 빛나는 불','광휘·상승'],
 ['石榴木','수렴하는 계절에 열매 맺는 석류','결실'],
 ['大海水','흘러드는 물을 받아들이는 바다','수용·귀착']
];
const bad=()=>new SajuError('pillar-imagery-input','육십갑자 물상 정책과 분석 범위를 확인해 주세요.');
const vocabulary=listImageryKnowledge();
const stemBranchVocabulary=vocabulary.entries.filter(k=>k.category!=='ten-god');
const stages=[['incipient','잠복과 시작'],['emerging','발아와 성장'],['flourishing','성장과 무성함'],['manifest','형체와 발현'],['harvest','수렴과 결실'],['return','귀근과 휴식']];
const images=notes.map(([sourceName,description,theme],pairIndex)=>{
 const n=lookupNayin(pillarFromIndex(2*pairIndex)),[stage,stageLabel]=stages[pairIndex%6];
 return {id:'nayin-image:'+pairIndex,pairIndex,nativeName:n.name,nativeHanja:n.hanja,sourceName,element:n.element,namingVariant:n.hanja!==sourceName,description,theme,sourceId:source.id,branchPhase:{id:stage,label:stageLabel,scope:'source-branch-pair-metaphor-not-life-stage'},oppositeImageId:'nayin-image:'+((pairIndex+15)%30),actualExpression:null};
});
function relationLabel(r){
 if(r.type==='same')return 'same-element';
 if(r.type==='generate')return r.direction==='left-to-right'?'stem-generates-seat':'seat-generates-stem';
 return r.direction==='left-to-right'?'stem-controls-seat':'seat-controls-stem';
}
const entries=Array.from({length:60},(_,index)=>{
 const pillar=pillarFromIndex(index),s=stemInfo(pillar.stem),b=branchElement(pillar.branch),relation=elementRelation(s.element,b),nayin=lookupNayin(pillar);
 const hidden=getHiddenStems(pillar.branch).map(h=>({...h,stemKnowledgeId:'stem:'+h.stem,relativeTenGod:tenGodForStem(pillar.stem,h.stem),relation:elementRelation(s.element,h.element)}));
 return {id:'pillar:'+pillar.text,index,pillar,stemKnowledgeId:'stem:'+pillar.stem,branchKnowledgeId:'branch:'+pillar.branch,
  surface:{stemElement:s.element,branchElement:b,relation,composition:relationLabel(relation),scope:'editorial-elemental-composition'},
  seat:{lifeStage:lifeStage(pillar.stem,pillar.branch),hidden,exactRootRoles:hidden.filter(h=>h.stem===pillar.stem).map(h=>h.role),sameElementRootRoles:hidden.filter(h=>h.element===s.element).map(h=>h.role),effectiveRoot:null},
  nayin,nayinImageId:'nayin-image:'+nayin.pairIndex,oppositePillarId:'pillar:'+pillarFromIndex(index+30).text,actualImage:null};
});
const byText=new Map(entries.map(e=>[e.pillar.text,e]));
const metadata={version:PILLAR_IMAGERY_VERSION,convention:IMAGERY_CONVENTION,nayinBasis:NAYIN_TAIYUAN_VERSION,lifeStageBasis:LIFE_STAGE_VERSION,hiddenStemsBasis:HIDDEN_STEMS_VERSION,source,editionCollationComplete:false};
const sources=[...vocabulary.sources.filter(s=>s.id!=='native-ten-god'),source];
export function listPillarImagery(){return structuredClone({...metadata,entries,nayinImages:images,vocabulary:stemBranchVocabulary,sources});}
export function getPillarImagery(text){
 const e=byText.get(text);if(!e)return null;
 const ids=new Set([e.stemKnowledgeId,e.branchKnowledgeId,...e.seat.hidden.map(h=>h.stemKnowledgeId)]);
 return structuredClone({...metadata,entry:e,nayinImage:images[e.nayin.pairIndex],vocabulary:stemBranchVocabulary.filter(k=>ids.has(k.id)),sources});
}
function opts(input){
 if(!input||input.policy!==PILLAR_IMAGERY_VERSION||input.convention!==IMAGERY_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
 return {policy:IMAGERY_KNOWLEDGE_VERSION,convention:input.convention,positions:input.positions};
}
export function analyzePillarImagery(input){return build(analyzeImageryKnowledge({...opts(input),birth:input.birth,birthBasis:input.birthBasis}));}
export function projectPillarImagery(result,input){return build(projectImageryKnowledge(result,opts(input)));}
function build(knowledge){
 const base={...metadata,status:knowledge.status,completeHour:knowledge.completeHour,selectedPositions:knowledge.selectedPositions,knowledge,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['composition-is-editorial-not-attested-60-pillar-name','nayin-image-independent-of-surface-and-strength','branch-phase-not-twelve-life-stage-or-person-age','opposite-image-is-catalog-comparison-not-natal-clash','seat-relative-ten-gods-not-canonical-day-ten-gods','no-effective-root-or-composite-selection','no-personal-prediction']};
 const actorBy=new Map(knowledge.actors.map(a=>[a.id,a])),used=new Set(),usedImages=new Set();
 const slots=knowledge.slots.map(s=>{
  if(!s.available)return {position:s.position,available:false,pillarId:null,stemActorId:null,hiddenActorIds:[],seatBindings:[],actualImage:null};
  const a=actorBy.get(s.stemActorId),branch=s.branchKnowledgeId.slice('branch:'.length),e=byText.get(a.stem+branch);
  used.add(e.id);usedImages.add(e.nayinImageId);
  const seatBindings=s.hiddenActorIds.map(id=>{
   const h=actorBy.get(id),seat=e.seat.hidden.find(x=>x.stem===h.stem);
   return {actorId:id,stem:h.stem,hiddenRole:h.hiddenRole,canonicalTenGod:h.tenGod,seatRelativeTenGod:seat.relativeTenGod,relation:seat.relation,actualEffect:null};
  });
  return {position:s.position,available:true,pillarId:e.id,stemActorId:s.stemActorId,hiddenActorIds:s.hiddenActorIds,seatBindings,actualImage:null};
 });
 return structuredClone({...base,slots,entries:entries.filter(e=>used.has(e.id)),nayinImages:images.filter(e=>usedImages.has(e.id))});
}
