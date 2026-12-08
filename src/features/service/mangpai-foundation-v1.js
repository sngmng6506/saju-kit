import {getSaju} from '../../core/calendar.js';
import {SajuError} from '../../core/error.js';
import {validateNatalPillars} from '../../core/natal.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {analyzeInteractionContext} from '../../core/interaction-context.js';
import {COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';

export const MANGPAI_FOUNDATION_VERSION='mangpai-foundation-v1-preview';
export const MANGPAI_CONVENTION='duan-role-structure-v1';
const positions=['year','month','day','hour'];
const partitions=['day-only','day-hour'];
const sources=[
 {id:'concepts',title:'盲派命理概念',url:'https://blog.sina.com.cn/s/blog_4c69df9401000at1.html',type:'attributed-author-blog',scope:'host/guest, means/goal, forward/reverse allocation'},
 {id:'course',title:'段建业盲派初级命理学',url:'https://www.scribd.com/document/948780057/%E6%AE%B5%E5%BB%BA%E4%B8%9A%E7%9B%B2%E6%B4%BE%E5%88%9D%E7%BA%A7%E5%91%BD%E7%90%86%E5%AD%A6-%E6%89%93%E5%8D%B0%E7%89%88',type:'unverified-edition-course-transcription',scope:'food/output roles conditional; no full edition collation'},
 {id:'partition',title:'盲派八字 哈尔滨讲义',url:'https://doc.xuehai.net/b97aa3eb147cec887379fca38.html',type:'secondary-course-transcription',scope:'day pillar host, hour sometimes host'},
 {id:'catalog',title:'段氏理象学-盲派命理研究',url:'https://search.megbook.com.hk/mall/detail.jsp?proID=3876642',type:'bookseller-table-of-contents',scope:'work categories only, not full rules'}
];
const roleGroups={body:['비견','겁재','편인','정인'],use:['편재','정재','편관','정관'],conditional:['식신','상관']};
export function getMangpaiFoundationPolicy(){return structuredClone({version:MANGPAI_FOUNDATION_VERSION,convention:MANGPAI_CONVENTION,partitions,roleGroups,workCategories:['control','transform','generate-or-drain','combine','storage','compound'],sources,fullSchoolVerified:false});}
const bad=()=>new SajuError('mangpai-foundation-input','맹파 분석 정책과 빈주 배속을 명시해 주세요.');
function validate(input){
 if(!input||input.policy!==MANGPAI_FOUNDATION_VERSION||input.convention!==MANGPAI_CONVENTION||!partitions.includes(input.partition)||input.target!==undefined||input.targets!==undefined)throw bad();
}
export function analyzeMangpaiFoundation(input){
 validate(input);if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return project(getSaju(input.birth),input.birthBasis,input.partition);
}
export function projectMangpaiFoundation(result,input){
 validate(input);if(result?.version!==COMPREHENSIVE_CHART_VERSION||!['verified-chart','provisional-chart'].includes(result.birthBasis))throw bad();
 return project({pillars:result.modules.unified.chart.pillars},result.birthBasis,input.partition);
}
const roleOptions=a=>a.id==='visible:day'?['body']:roleGroups.body.includes(a.tenGod)?['body']:roleGroups.use.includes(a.tenGod)?['use']:['body','use'];
const allocate=(a,b,ar,br)=>{
 if(ar===br)return 'same-role';
 if(a.domain===b.domain)return 'same-domain';
 return (a.domain==='host'?ar:br)==='body'?'forward':'reverse';
};
function project(chart,birthBasis,partition){
 const pillars=validateNatalPillars(chart),completeHour=pillars.hour!==null,restricted=birthBasis==='provisional-chart';
 const host=partition==='day-only'?['day']:['day','hour'];
 const base={version:MANGPAI_FOUNDATION_VERSION,convention:MANGPAI_CONVENTION,partition,completeHour,status:restricted?'restricted':completeHour?'diagnostic':'partial',policy:getMangpaiFoundationPolicy(),
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['source-scoped-modern-school-not-all-blind-lineages','host-guest-positional-not-ownership-fact','body-use-not-ditiansui-useful-element','output-role-conditional-not-selected','native-root-screen-not-mangpai-effectiveness','allocation-not-direction-of-control','branch-contact-not-hidden-actor-work','no-work-efficiency-or-rank','no-virtual-actor-or-event-prediction']};
 if(restricted)return {...base,domains:[],actors:[],edges:[],workCandidates:[],contacts:[],unlinkedActorIds:[],deferred:['transform','storage','compound','lu-specific-role','virtual-real','aligned-opposed-configuration']};
 const force=analyzeStemForceEvidence({saju:chart}),relative=observeRelativeForce(force),interaction=analyzeInteractionContext({saju:chart});
 const domain=p=>host.includes(p)?'host':'guest';
 const domains=positions.map(position=>({position,domain:domain(position),available:pillars[position]!==null}));
 const actors=force.occurrences.map(a=>({id:a.id,position:a.position,layer:a.layer,stem:a.stem,element:a.element,tenGod:a.tenGod,hiddenRole:a.hiddenRole,domain:domain(a.position),roleOptions:roleOptions(a),roleSelected:null,profile:relative.profiles[a.id]}));
 const byId=new Map(actors.map(a=>[a.id,a]));
 // Keep all directed native edges and all role assignments; only
 // cross-domain body/use allocations are forward/reverse candidates.
 const workCandidates=relative.edges.map(e=>{
  const a=byId.get(e.from),b=byId.get(e.to),allocations=a.roleOptions.flatMap(ar=>b.roleOptions.map(br=>({fromRole:ar,toRole:br,orientation:allocate(a,b,ar,br)})));
  return {id:e.id,edgeId:e.id,kind:e.kind==='control'?'control':'generate-or-drain',fromActorId:a.id,toActorId:b.id,allocations,
   forwardPossible:allocations.some(x=>x.orientation==='forward'),reversePossible:allocations.some(x=>x.orientation==='reverse'),actualWork:null};
 });
 // A contact binds physical pillar slots. Hidden constituents are not
 // silently promoted to participants of the branch-level contact.
 const contacts=[...interaction.formations,...interaction.disruptions].map(c=>{
  const layer=c.layer??'branch';
  const participants=c.positions.map(position=>({position,layer,domain:domain(position),actorId:layer==='stem'?'visible:'+position:null}));
  const visibleActors=participants.filter(p=>p.actorId).map(p=>byId.get(p.actorId));
  const allocations=visibleActors.length===2?visibleActors[0].roleOptions.flatMap(ar=>visibleActors[1].roleOptions.map(br=>({leftRole:ar,rightRole:br,orientation:allocate(visibleActors[0],visibleActors[1],ar,br)}))):[];
  return {id:c.id,kind:c.type,participants,crossDomain:new Set(participants.map(p=>p.domain)).size>1,allocations,native:structuredClone(c),actualWork:null};
 });
 const linked=new Set(relative.edges.flatMap(e=>[e.from,e.to]));
 for(const c of contacts)for(const p of c.participants)if(p.actorId)linked.add(p.actorId);
 return structuredClone({...base,domains,actors,edges:relative.edges,workCandidates,contacts,unlinkedActorIds:actors.filter(a=>!linked.has(a.id)).map(a=>a.id),
 deferred:['transform','storage','compound','lu-specific-role','virtual-real','aligned-opposed-configuration']});
}
