import {SajuError} from '../../core/error.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {analyzeInteractionContext} from '../../core/interaction-context.js';
import {listPalaceStarDefinitions,projectPalaceStars,PALACE_STARS_VERSION,PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION} from './comprehensive-topic-v1.js';

export const PALACE_STAR_KNOWLEDGE_VERSION='palace-star-knowledge-v1-preview';
const stars=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
// Original editorial prompts, not 80 quotations or a reconstruction of
// the author's full psychological system. Each cell is a symbolic topic.
const themes={
 'year-stem':['자기 기준으로 관리 범위 설정','공유 자원의 경쟁과 조정','생산 과정으로 자원 관리','기존 관리 방식의 수정','외부 자원의 탐색과 운용','일정한 자원의 관리와 보존','압력 속 관리 구조','규칙에 따른 관리','선택적 정보로 관리 범위 조정','축적된 지식으로 관리'],
 'year-branch':['동등한 관계의 돌봄','돌봄 자원의 배분과 경합','돌봄을 구체적 활동으로 표현','관행적 돌봄 방식의 재검토','외부 자원을 통한 돌봄','일상적 돌봄 자원의 유지','보호와 제약의 경계','역할과 책임에 따른 돌봄','선별적 수용과 돌봄','수용과 학습을 통한 돌봄'],
 'month-stem':['자기 관점의 표현','경쟁하는 관점의 표현','생각을 산출물로 표현','기존 표현 형식의 변형','외부 기회와 연결된 표현','계획과 실무의 표현','제약에 대응하는 표현','규칙과 책임을 반영한 표현','선택적 지식의 표현','학습과 이해의 표현'],
 'month-branch':['동등한 관계 속 역할','역할 경쟁과 협력의 경계','산출 활동과 사회적 역할','기존 규범에 대한 수정','사회적 자원과 역할의 연결','지속적 실무와 책임','압력과 규율의 관계','공적 규칙과 책임','선택적 지식의 사회적 사용','학습과 제도의 연결'],
 'day-stem':['자기 기준의 상징','자기와 타자의 경계 상징','자기 표현의 상징','자기 기준의 변형 상징','외부 자원과 자기의 관계 상징','생활 자원과 자기의 관계 상징','제약과 자기의 관계 상징','규칙과 자기의 관계 상징','선택적 탐구의 상징','수용과 이해의 상징'],
 'day-branch':['생활 속 자기 영역','생활 자원의 공유와 경계','생활을 구성하는 활동','생활 방식의 변경','생활 자원의 확장','생활 자원의 유지','생활 속 제약과 대응','생활의 규칙과 책임','생활 정보의 선택','생활 속 수용과 학습'],
 'hour-stem':['독자적 탐구의 상징','서로 다른 가치 기준의 조정','탐구를 활동으로 연결','기존 관념의 검토','탐구에 활용할 외부 자원','탐구를 유지하는 실무','탐구의 제약 조건','탐구의 규칙과 체계','선택적·심화 탐구','수용과 체계적 학습'],
 'hour-branch':['자기 기준의 미래 활동','미래 활동의 협력과 경합','미래의 산출 활동','새로운 활동 방식의 탐색','미래 자원과 기회의 상징','미래 생활 기반의 유지','미래 활동의 제약 조건','미래 활동의 책임과 질서','미래 탐구 주제의 선택','미래 학습과 수용']
};
const axes=[
 ['동류','동류 관계가 어떤 자원을 공유하는가?'],['동류·경합','공유 자원과 상충하는 요구를 구분할 수 있는가?'],
 ['산출','생조의 방향과 산출을 뒷받침하는 근거는 무엇인가?'],['산출·변형','산출 경로와 제약 또는 보호 경로가 함께 존재하는가?'],
 ['제어·외부자원','제어 대상과 제어 주체의 통근·제약은 무엇인가?'],['제어·생활자원','자원 관리의 상징과 실제 제어 경로를 구분했는가?'],
 ['외부극제','극제 주체와 가능한 보호·통관 경로는 무엇인가?'],['외부극제·질서','규율의 상징과 실제 극제 구조를 구분했는가?'],
 ['수용·선택','생조 주체의 접근·통근 제한은 무엇인가?'],['수용·학습','생조 경로와 그 방해 조건은 무엇인가?']
];
const definitions=listPalaceStarDefinitions();
const catalog=definitions.flatMap(d=>stars.map((star,i)=>({
 id:d.id+':'+star,palaceId:d.id,palaceName:d.name,star,theme:themes[d.id][i],symbolicAxis:axes[i][0],
 reviewQuestion:axes[i][1],palaceSource:d.source,provenance:'original-editorial-composition',
 sourceCellVerified:false,mayAttributeCellToAuthor:false,actualTrait:null
})));
export function listPalaceStarKnowledge(){return structuredClone(catalog);}
export function getPalaceStarKnowledge(palaceId,star){return structuredClone(catalog.find(x=>x.palaceId===palaceId&&x.star===star)??null);}
const bad=()=>new SajuError('palace-star-knowledge-input','궁성 해설 정책과 분석할 궁의 범위를 확인해 주세요.');
function validate(input){
 if(!input||input.policy!==PALACE_STAR_KNOWLEDGE_VERSION||input.convention!==PALACE_STARS_CONVENTION||
 input.target!==undefined||input.targets!==undefined||
 (input.palaceIds!==undefined&&(!Array.isArray(input.palaceIds)||!input.palaceIds.length||new Set(input.palaceIds).size!==input.palaceIds.length||input.palaceIds.some(id=>!definitions.some(d=>d.id===id))))||
 (input.includeCanonicalContext!==undefined&&typeof input.includeCanonicalContext!=='boolean'))throw bad();
}
export function analyzePalaceStarKnowledge(input){
 validate(input);
 if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return projectPalaceStarKnowledge(analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION}),input);
}
export function projectPalaceStarKnowledge(result,input){
 validate(input);
 if(result?.version!==COMPREHENSIVE_CHART_VERSION)throw bad();
 const palace=projectPalaceStars(result,{policy:PALACE_STARS_VERSION,convention:input.convention});
 const selected=input.palaceIds??definitions.map(d=>d.id),u=result.modules.unified,p=u.natal.packet;
 const base={version:PALACE_STAR_KNOWLEDGE_VERSION,sourceVersion:PALACE_STARS_VERSION,convention:input.convention,status:palace.status,completeHour:palace.completeHour,canonicalJudgmentStatus:p.status,selectedPalaceIds:[...selected],
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:[...palace.limitations,'editorial-cell-not-source-attested-commentary','school-star-axis-not-rebased-force','hidden-node-path-not-independent-hidden-actor','branch-contact-not-each-hidden-stem-effect','native-route-membership-not-personality-judgment','unselected-palace-not-negative-evidence','no-positive-negative-score']};
 if(palace.status==='restricted')return {...base,palaces:[],knowledge:[],actors:[],forceEvidence:[],edges:[],interaction:null,nativeRoutes:[],canonicalContext:null};
 const chart={pillars:u.chart.pillars};
 const force=analyzeStemForceEvidence({saju:chart}),relative=observeRelativeForce(force),interaction=analyzeInteractionContext({saju:chart});
 const byId=new Map(force.occurrences.map(a=>[a.id,a]));
 const used=new Set(),cellIds=new Set(),edges=new Set(),routes=new Set();
 const palaces=palace.palaces.filter(d=>selected.includes(d.id)).map(d=>{
  const contactIds=interaction.formations.filter(f=>f.layer===d.layer&&f.positions.includes(d.position)).map(f=>f.id);
  const disruptionIds=d.layer==='branch'?interaction.disruptions.filter(x=>x.positions.includes(d.position)).map(x=>x.id):[];
  const occupants=d.occupants.map(a=>{
   const o=byId.get(a.id);
   if(!o||o.stem!==a.stem||o.tenGod!==a.canonicalTenGod)throw Error('palace occurrence binding');
   const knowledgeId=d.id+':'+a.schoolTenGod;cellIds.add(knowledgeId);used.add(a.id);
   const incoming=relative.edges.filter(e=>e.to===a.id),outgoing=relative.edges.filter(e=>e.from===a.id);
   [...incoming,...outgoing].forEach(e=>edges.add(e.id));
   const nativeRouteIds=p.status==='restricted'?[]:p.routes.filter(r=>Object.values(r.participants??{}).some(x=>x?.id===a.id)).map(r=>r.id);
   nativeRouteIds.forEach(id=>routes.add(id));
   return {...a,knowledgeId,forceActorId:a.id,physicalTenGod:a.canonicalTenGod,interpretiveTenGod:a.schoolTenGod,
    edgeIds:{support:incoming.filter(e=>e.kind==='generate').map(e=>e.id),pressure:incoming.filter(e=>e.kind==='control').map(e=>e.id),
     output:outgoing.filter(e=>e.kind==='generate').map(e=>e.id),control:outgoing.filter(e=>e.kind==='control').map(e=>e.id)},
    nativeRouteIds,actualEffect:null};
  });
  return {...d,occupants,contactIds:d.available?contactIds:[],disruptionIds:d.available?disruptionIds:[]};
 });
 // Include all routes in a linked candidate, including opposed and unresolved
 // states. Membership is exact actor ID, not same stem or co-location.
 const candidateIds=new Set(p.routes.filter(r=>routes.has(r.id)).map(r=>r.candidateId));
 const nativeRoutes=p.routes.filter(r=>routes.has(r.id)||candidateIds.has(r.candidateId));
 return structuredClone({...base,palaces,knowledge:catalog.filter(c=>cellIds.has(c.id)),
  actors:force.occurrences.map(({id,graphNodeId,position,layer,stem,element,tenGod,hiddenRole})=>({id,graphNodeId,position,layer,stem,element,tenGod,hiddenRole})),
  forceEvidence:force.occurrences.filter(a=>used.has(a.id)).map(a=>({actorId:a.id,observation:a,profile:relative.profiles[a.id]})),
  edges:relative.edges.filter(e=>edges.has(e.id)),interaction,nativeRoutes,
  canonicalContext:input.includeCanonicalContext?selectComprehensiveTopicEvidence(result,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'pattern'}):null});
}
