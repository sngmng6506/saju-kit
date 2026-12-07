import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from '../reference/reference-matrix-v1.js';
import {analyzeKinship} from '../kinship/kinship-v1.js';
import {analyzeKinshipSourceContrasts} from '../kinship/kinship-source-contrasts-v1.js';
import {analyzeShinsalKnowledge,SHINSAL_KNOWLEDGE_VERSION} from './shinsal-knowledge-v1.js';
import {analyzeLifeStageMatrix,LIFE_STAGE_MATRIX_VERSION} from './life-stage-matrix-v1.js';

export const AUXILIARY_CONTEXT_VERSION='auxiliary-context-v1-preview';
const positions=['year','month','day','hour'];
const idOf=a=>a.layer==='visible'?'visible:'+a.position:'hidden:'+a.position+':'+a.stem;
export function analyzeAuxiliaryContext(input){
 if(!input||input.policy!==AUXILIARY_CONTEXT_VERSION||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('auxiliary-context-policy','보조 해석 정책과 출생 근거를 확인해 주세요.');
 if(input.convention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(input.convention))throw new SajuError('kinship-convention','전통 육친 배속 관례를 확인해 주세요.');
 const {saju,birthBasis,convention}=input,p=validateNatalPillars(saju);
 const shinsal=analyzeShinsalKnowledge({saju,birthBasis,policy:SHINSAL_KNOWLEDGE_VERSION});
 const stages=analyzeLifeStageMatrix({saju,birthBasis,policy:LIFE_STAGE_MATRIX_VERSION});
 const base={version:AUXILIARY_CONTEXT_VERSION,status:birthBasis==='provisional-chart'?'restricted':p.hour?'diagnostic':'partial',completeHour:p.hour!==null,convention:convention??null,shinsal,stages,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['co-location-not-causal-action','branch-symbol-not-each-hidden-stem-confirmation','kinship-palace-not-person-identification','kinship-alternatives-not-activated','no-combined-score-or-strength','stage-links-not-independent-evidence']};
 if(base.status==='restricted')return {...base,actors:[],palaces:[],links:[],kinship:[]};
 const matrix=analyzeReferenceMatrix({saju,policy:REFERENCE_MATRIX_VERSION});
 const actors=matrix.actors.map(a=>({...a,canonicalTenGod:tenGodForStem(p.day.stem,a.stem)}));
 const sources=[];
 if(convention==='classical-male-chart')sources.push(analyzeKinship({saju,birthBasis,convention,policy:'ziping-kinship-relative-v1'}));
 if(convention)sources.push(analyzeKinshipSourceContrasts({saju,birthBasis,convention}));
 const kinship=sources.map(s=>{
  const sourceId=s.policy??s.version,bySource=new Map(s.actors.map(a=>[a.id,idOf(a)]));
  const role=(r,scope,i)=>({id:JSON.stringify([sourceId,scope,i]),role:r.role,scope,sourceRef:structuredClone(r.sourceRef??null),sourceScope:r.scope??null,starPolicy:r.starPolicy??null,condition:r.condition??null,premises:structuredClone(r.premises??null),actorIds:r.actorIds===null?null:(r.actorIds??[...r.visibleIds,...r.hiddenIds]).map(id=>bySource.get(id)),observed:r.observed,selected:null,effective:null});
  return {sourceId,convention:s.convention,primary:(s.roles??s.primary).map((r,i)=>role(r,'primary',i)),alternatives:(s.alternatives??[]).map((r,i)=>role(r,'alternative',i)),palaces:s.palaces.map(x=>({position:x.position,available:x.available,roles:[...(x.roleIds??x.roles)],branch:x.branch}))};
 });
 const cells=stages.references.flatMap(r=>r.relations);
 const links=shinsal.targetGroups.map(g=>{
  const position=g.target.position;
  // A branch match is linked to hidden constituents, a full pillar
  // match to all occupants. Neither is an actor-specific star assignment.
  const actorIds=actors.filter(a=>a.position===position&&(g.target.field==='text'||g.target.field==='branch'&&a.layer==='hidden'||g.target.field==='stem'&&a.layer==='visible')).map(a=>a.id);
  const coLocatedActorIds=actors.filter(a=>a.position===position).map(a=>a.id);
  return {groupId:g.id,position,field:g.target.field,actorIds,coLocatedActorIds,stageCellIds:cells.filter(c=>c.targetPosition===position).map(c=>c.id),kinship:kinship.map(s=>({sourceId:s.sourceId,palaceRoles:s.palaces.find(x=>x.position===position)?.roles??[],coLocatedPrimaryRoleIds:s.primary.filter(r=>r.actorIds?.some(id=>actorIds.includes(id))).map(r=>r.id),coLocatedAlternativeRoleIds:s.alternatives.filter(r=>r.actorIds?.some(id=>actorIds.includes(id))).map(r=>r.id)})),effective:null};
 });
 const palaces=positions.map(position=>({position,available:p[position]!==null,pillar:p[position]?structuredClone(p[position]):null,actorIds:actors.filter(a=>a.position===position).map(a=>a.id),groupIds:links.filter(l=>l.position===position).map(l=>l.groupId),stageCellIds:cells.filter(c=>c.targetPosition===position).map(c=>c.id),effective:null}));
 return {...base,actors,palaces,links,kinship};
}
