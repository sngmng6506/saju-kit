import {getSaju} from '../../core/calendar.js';
import {stemInfo,branchElement} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {tenGodForStem} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';

export const CROSS_SCHOOL_IDENTITY_VERSION='cross-school-identity-v1-preview';
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('cross-school-identity-input','공통 성분 식별 정책과 출생 근거를 확인해 주세요.');
// Identity is request-local. A branch is a physical container, not a stem,
// and a hypothetical absent branch is not an observed occurrence.
export function buildCrossSchoolIdentity(chart,birthBasis){
 const p=chart.pillars,completeHour=p.hour!==null;
 const status=birthBasis==='provisional-chart'?'restricted':completeHour?'diagnostic':'partial';
 const meta={version:CROSS_SCHOOL_IDENTITY_VERSION,status,completeHour,canonicalReference:'day',selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['request-local-identities','physical-branch-not-hidden-stem','graph-node-not-occurrence','virtual-target-not-observed-actor','shared-identity-not-independent-evidence','no-school-role-equivalence']};
 if(status==='restricted')return {...meta,actors:[],branches:[],slots:[],graphNodes:[]};
 const actors=[],branches=[],slots=[];
 for(const position of positions){
 const q=p[position];
 for(const layer of ['stem','branch']){
 const id=position+':'+layer;
 slots.push({id,position,layer,available:q!==null,actorIds:[],branchId:null});
 }
 if(!q)continue;
 const add=(stem,hiddenRole)=>{
 const layer=hiddenRole===null?'visible':'hidden',slotId=position+':'+(layer==='visible'?'stem':'branch'),id=layer==='visible'?'visible:'+position:'hidden:'+position+':'+stem,element=stemInfo(stem).element;
 const graphNodeId=layer==='visible'?slotId:slotId+':'+element;
 actors.push({id,position,layer,stem,element,hiddenRole,canonicalTenGod:tenGodForStem(p.day.stem,stem),slotId,graphNodeId,scope:'observed-natal'});
 slots.find(s=>s.id===slotId).actorIds.push(id);
 };
 add(q.stem,null);
 for(const h of getHiddenStems(q.branch))add(h.stem,h.role);
 const slot=slots.find(s=>s.id===position+':branch'),id='branch:'+position;
 slot.branchId=id;
 branches.push({id,position,branch:q.branch,element:branchElement(q.branch),slotId:slot.id,hiddenActorIds:[...slot.actorIds],scope:'physical-branch'});
 }
 const grouped=new Map();
 for(const a of actors){if(!grouped.has(a.graphNodeId))grouped.set(a.graphNodeId,{id:a.graphNodeId,slotId:a.slotId,element:a.element,actorIds:[],independentSupplyConfirmed:null});grouped.get(a.graphNodeId).actorIds.push(a.id);}
 return {...meta,actors,branches,slots,graphNodes:[...grouped.values()]};
}
export function analyzeCrossSchoolIdentity(input){
 if(!input||input.policy!==CROSS_SCHOOL_IDENTITY_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||input.targets!==undefined)throw bad();
 return buildCrossSchoolIdentity(getSaju(input.birth),input.birthBasis);
}
// Match exact source identity, never substitute a same-element actor.
// Module adapters must supply the actual source stem and location.
export function bindCrossSchoolActor(identity,source){
 if(identity?.version!==CROSS_SCHOOL_IDENTITY_VERSION||!source||typeof source.id!=='string')throw bad();
 const a=identity.actors.find(x=>x.id===source.id);
 if(!a)return {status:identity.status==='restricted'?'restricted':'unbound',actorId:null};
 const role=source.hiddenRole!==undefined?source.hiddenRole:source.role;
 if(source.position!==a.position||source.layer!==a.layer||source.stem!==a.stem||role!==a.hiddenRole||
 (source.element!==undefined&&source.element!==a.element)||
 (source.tenGod!==undefined&&source.tenGod!==a.canonicalTenGod))return {status:'identity-mismatch',actorId:null};
 return {status:'bound',actorId:a.id,slotId:a.slotId,graphNodeId:a.graphNodeId};
}
