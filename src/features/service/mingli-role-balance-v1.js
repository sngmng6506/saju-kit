import {getSaju} from '../../core/calendar.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {reviewFormationScope} from '../interpretation/formation-scope-v1.js';
const groups=[['officer',['정관']],['killing',['편관']],['wealth',['정재','편재']],['resource',['정인','편인']],['food',['식신']],['hurting',['상관']]];
const unique=xs=>[...new Set(xs)];
// Source-inspired structural comparison; no effective excess threshold.
export function observeMingliRoleBalance({birth,birthBasis},shared=null){
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw TypeError('explicit birth basis required');
 const saju=shared?.prepared.saju??getSaju(birth),base={version:'mingli-role-balance-v1-research',source:'https://taoly.app/library/bazi/ming-li-yue-yan/009/',selectionAuthority:false,actualUsefulElement:null,limitations:['source-inspired-structural-review','relative-evidence-not-excess','no-additive-root-budget','hidden-access-unresolved','no-independent-supply-confirmation','no-final-useful-element']};
 if(birthBasis==='provisional-chart'||!saju.pillars.hour)return {...base,status:'restricted',actors:[],roles:[],actions:[],comparisons:[],daySupport:[]};
 const f=shared?.force??analyzeStemForceEvidence({saju}),relative=shared?.relative??observeRelativeForce(f),scope=shared?.scope??reviewFormationScope({saju,birthBasis});
 const actors=f.occurrences.map(a=>({id:a.id,tenGod:a.tenGod,layer:a.layer,position:a.position,dayReference:a.dayReference,role:a.dayReference?'day':groups.find(([,g])=>g.includes(a.tenGod))?.[0]??'peer',profile:relative.profiles[a.id]}));
 const byId=new Map(actors.map(a=>[a.id,a])),actions=scope.actions;
 const comparisons=relative.edges.filter(e=>byId.get(e.from).layer==='visible'&&byId.get(e.to).layer==='visible').map(e=>({edgeId:e.id,from:e.from,to:e.to,kind:e.kind,relation:e.relative.relation,sharedRootPositions:e.relative.sharedRootPositions,actualForceComparison:null}));
 const roles=groups.map(([role,gods])=>{
  const own=actors.filter(a=>a.role===role),ids=new Set(own.map(a=>a.id));
  const occurrences=own.map(a=>{
   const incident=actions.filter(e=>e.from===a.id||e.to===a.id);
   const refs=(kind,dir)=>incident.filter(e=>e.kind===kind&&e[dir]===a.id).map(e=>e.id);
   return {actorId:a.id,rootPositions:a.profile.rootPositions,peerIds:actors.filter(b=>b.id!==a.id&&b.role===role&&b.tenGod===a.tenGod).map(b=>b.id),supplyIds:refs('generate','to'),drainIds:refs('generate','from'),pressureIds:refs('control','to'),controlIds:refs('control','from'),comparisonRefs:comparisons.filter(e=>e.from===a.id||e.to===a.id).map(e=>e.edgeId),excessConfirmed:null,deficiencyConfirmed:null};
  });
  const contexts=actions.filter(e=>ids.has(e.to)||ids.has(e.from)).map(e=>({edgeId:e.id,fromRole:byId.get(e.from).role,toRole:byId.get(e.to).role,orientation:e.kind==='generate'?(ids.has(e.to)?'supply-review':'drain-review'):(ids.has(e.to)?'pressure-review':'control-output-review'),effective:null}));
  const rootPositions=unique(own.flatMap(a=>a.profile.rootPositions));
  return {role,tenGods:gods,visibleIds:own.filter(a=>a.layer==='visible').map(a=>a.id),hiddenIds:own.filter(a=>a.layer==='hidden').map(a=>a.id),rootPositions,sharedRootPositions:rootPositions.filter(p=>own.filter(a=>a.profile.rootPositions.includes(p)).length>1),occurrences,contexts,observed:own.length>0,excessConfirmed:null,deficiencyConfirmed:null,selectedUsefulActorId:null};
 });
 return {...base,status:'diagnostic',actors,roles,actions,comparisons,daySupport:actors.filter(a=>a.role==='peer'||a.role==='resource').map(a=>a.id)};
}
