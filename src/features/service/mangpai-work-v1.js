import {SajuError} from '../../core/error.js';
import {analyzeMangpaiFoundation,projectMangpaiFoundation,MANGPAI_FOUNDATION_VERSION,MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';

export const MANGPAI_WORK_VERSION='mangpai-work-v1-preview';
const bad=()=>new SajuError('mangpai-work-input','주공 분석 정책과 후보를 확인해 주세요.');
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const source='https://doc.xuehai.net/b97aa3eb147cec887379fca38.html';
const catalog='https://search.megbook.com.hk/mall/detail.jsp?proID=3876642';
const transformSource='https://nayona.cn/1596629.html';
const templates=[
 {id:'control-use',category:'control',name:'제용',roles:['body','use'],edges:['control'],source:catalog},
 {id:'generate-use',category:'generate',name:'생용',roles:['body','use'],edges:['generate'],source:catalog},
 {id:'day-output',category:'drain',name:'설용',roles:['body','use'],edges:['generate'],source},
 {id:'combine-use',category:'combine',name:'합용',roles:['body','use'],edges:[],source:catalog},
 {id:'officer-resource-day',category:'transform',name:'관살인화',roles:['use','body','body'],edges:['generate','generate'],source:transformSource},
 {id:'food-wealth',category:'generate',name:'식상생재',roles:['body','use'],edges:['generate'],source},
 {id:'supported-control',category:'compound',name:'생조 후 극제',roles:['body','body','use'],edges:['generate','control'],source},
 {id:'day-food-wealth',category:'compound',name:'일간·식상·재성 연쇄',roles:['body','body','use'],edges:['generate','generate'],source}
].map(t=>({...t,scope:'editorial-structural-template',actualWork:null}));
export function listMangpaiWorkTemplates(){return structuredClone(templates);}
function options(input){
 if(!input||input.policy!==MANGPAI_WORK_VERSION||input.convention!==MANGPAI_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
 return {policy:MANGPAI_FOUNDATION_VERSION,convention:input.convention,partition:input.partition};
}
export function analyzeMangpaiWork(input){
 const o=options(input);return build(analyzeMangpaiFoundation({...o,birth:input.birth,birthBasis:input.birthBasis}));
}
export function projectMangpaiWork(result,input){return build(projectMangpaiFoundation(result,options(input)));}
const food=a=>['식신','상관'].includes(a.tenGod);
const wealth=a=>['편재','정재'].includes(a.tenGod);
const officer=a=>['편관','정관'].includes(a.tenGod);
const resource=a=>['편인','정인'].includes(a.tenGod);
const slot=a=>a.position+':'+a.layer;
function build(foundation){
 const base={version:MANGPAI_WORK_VERSION,convention:foundation.convention,partition:foundation.partition,status:foundation.status,completeHour:foundation.completeHour,foundation,templates:listMangpaiWorkTemplates(),
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:[...foundation.limitations,'template-is-editorial-screen-not-complete-school-rule','global-role-consistency-is-explicit-model-assumption','same-actor-role-fixed-within-selected-hypothesis','native-edge-screen-not-work-efficacy','no-branch-control-direction-from-contact','overlapping-templates-not-independent-work','no-storage-or-lu-work-yet']};
 if(foundation.status==='restricted')return {...base,candidates:[],branchContactReviews:[],conditionalActorIds:[],pressureEdgeIds:[]};
 const actors=new Map(foundation.actors.map(a=>[a.id,a])),edges=foundation.edges;
 const incoming=new Map(foundation.actors.map(a=>[a.id,[]])),outgoing=new Map(foundation.actors.map(a=>[a.id,[]]));
 for(const e of edges){incoming.get(e.to).push(e);outgoing.get(e.from).push(e);}
 const candidates=[],seen=new Set();
 function add(templateId,participantIds,edgeRows,contact=null){
  const t=templates.find(t=>t.id===templateId),as=participantIds.map(id=>actors.get(id));
  if(new Set(as.map(slot)).size!==as.length||as.some((a,i)=>!a.roleOptions.includes(t.roles[i])))return;
  const id=key([templateId,participantIds]);if(seen.has(id))return;seen.add(id);
  const assignments=as.map((a,i)=>({actorId:a.id,role:t.roles[i]}));
  const body=as.filter((a,i)=>t.roles[i]==='body'),use=as.filter((a,i)=>t.roles[i]==='use');
  const orientationOptions=unique(body.flatMap(b=>use.map(u=>b.domain===u.domain?'same-domain':b.domain==='host'?'forward':'reverse')));
  const blockers=unique(edgeRows.flatMap(e=>e.blockers));
  if(contact){
   blockers.push('combination-effect-unresolved');
   if(!contact.native.contiguous)blockers.push('nonadjacent');
   if(!foundation.completeHour)blockers.push('missing-hour');
   if(contact.native.overlaps?.length)blockers.push('overlapping-combination');
  }
  const screen=!foundation.completeHour?'unresolved':contact||blockers.length?'requires-review':'native-screen-met';
  candidates.push({id,templateId,category:t.category,participantIds,assignments,orientationOptions,edgeIds:edgeRows.map(e=>e.id),contactId:contact?.id??null,blockers:unique(blockers),screen,actualWork:null});
 }
 for(const e of edges){
  const a=actors.get(e.from),b=actors.get(e.to);
  if(e.kind==='control')add('control-use',[a.id,b.id],[e]);
  if(e.kind==='generate'){
   add('generate-use',[a.id,b.id],[e]);
   if(a.id==='visible:day'&&food(b))add('day-output',[a.id,b.id],[e]);
   if(food(a)&&wealth(b))add('food-wealth',[a.id,b.id],[e]);
  }
 }
 for(const c of foundation.contacts.filter(c=>c.kind==='stem.combine')){
  const [a,b]=c.participants.map(x=>x.actorId);
  add('combine-use',[a,b],[],c);add('combine-use',[b,a],[],c);
 }
 for(const mid of foundation.actors)for(const left of incoming.get(mid.id).filter(e=>e.kind==='generate'))for(const right of outgoing.get(mid.id)){
  const a=actors.get(left.from),b=actors.get(right.to),es=[left,right],ps=[a.id,mid.id,b.id];
  if(right.kind==='control')add('supported-control',ps,es);
  if(right.kind==='generate'){
   if(officer(a)&&resource(mid)&&b.id==='visible:day')add('officer-resource-day',ps,es);
   if(a.id==='visible:day'&&food(mid)&&wealth(b))add('day-food-wealth',ps,es);
  }
 }
 const branchContactReviews=foundation.contacts.filter(c=>c.participants[0].layer==='branch').map(c=>({contactId:c.id,kind:c.kind,crossDomain:c.crossDomain,positions:c.participants.map(p=>p.position),direction:null,actualWork:null}));
 const pressureEdgeIds=edges.filter(e=>e.kind==='control'&&actors.get(e.from).roleOptions.includes('use')&&actors.get(e.to).roleOptions.includes('body')).map(e=>e.id);
 return {...base,candidates,branchContactReviews,conditionalActorIds:foundation.actors.filter(a=>a.roleOptions.length>1).map(a=>a.id),pressureEdgeIds};
}
// Each candidate is a conjunction of exact role literals. A jointly
// selected set is satisfiable under this abstraction iff no actor is
// required to occupy both roles. Unconstrained output actors stay free.
export function reviewMangpaiWorkSelection(result,input){
 if(result?.version!==MANGPAI_WORK_VERSION||input?.policy!==MANGPAI_WORK_VERSION||!Array.isArray(input.candidateIds)||!input.candidateIds.length||new Set(input.candidateIds).size!==input.candidateIds.length)throw bad();
 const byId=new Map(result.candidates.map(c=>[c.id,c]));
 if(input.candidateIds.some(id=>!byId.has(id)))throw bad();
 const assignments=new Map();
 for(const id of input.candidateIds)for(const a of byId.get(id).assignments){
  if(!assignments.has(a.actorId))assignments.set(a.actorId,{body:[],use:[]});assignments.get(a.actorId)[a.role].push(id);
 }
 const conflicts=[...assignments].filter(([,x])=>x.body.length&&x.use.length).map(([actorId,x])=>({actorId,bodyCandidateIds:x.body,useCandidateIds:x.use}));
 const requiredRoles=[...assignments].filter(([,x])=>!(x.body.length&&x.use.length)).map(([actorId,x])=>({actorId,role:x.body.length?'body':'use'}));
 return {version:MANGPAI_WORK_VERSION,candidateIds:[...input.candidateIds],status:conflicts.length?'incompatible':'compatible-under-role-model',conflicts,requiredRoles,
 freeConditionalActorIds:result.conditionalActorIds.filter(id=>!assignments.has(id)),selectionAuthority:false,actualWork:null,
 limitations:['role-consistency-not-effective-compatibility','fixed-role-per-occurrence-is-editorial-model','missing-hour-not-completed','no-maximal-work-selection']};
}
