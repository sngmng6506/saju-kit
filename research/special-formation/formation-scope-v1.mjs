import {createElementObservation} from '../../src/core/element-structure.js';
import {observeRootDynamics} from '../../src/core/root-dynamics.js';
import {observeInteractionContext} from '../../src/core/interaction-context.js';
import {observeStemForce} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {observeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';
import {observeGroundedSupply} from '../../src/features/pattern/outcome-grounded-supply.js';

const roles=Object.freeze({'비견':'peer','겁재':'peer','편인':'resource','정인':'resource','식신':'output','상관':'output','편재':'wealth','정재':'wealth','편관':'officer','정관':'officer'});
const roleNames=['peer','resource','output','wealth','officer'];
const uniq=xs=>[...new Set(xs)].sort();
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const freezeBoundary={selectedFamily:null,ordinaryOverride:false,decisionAuthority:false};
const families=[
 ['follow-wealth',['wealth'],['independent-day-support','wealth-dominance','opposing-support-access']],
 ['follow-officer-killing',['officer'],['independent-day-support','officer-dominance','opposing-support-access']],
 ['follow-output',['output','wealth'],['output-led-flow','wealth-reception','support-compatibility']],
 ['follow-prosperity',['peer'],['peer-dominance','effective-officer-opposition']],
 ['follow-strong',['peer','resource'],['joint-support-dominance','effective-drain-or-control']],
 ['follow-qi',roleNames,['source-specific-coherence','effective-opposition']],
 ['follow-mixed-tendency',['output','wealth','officer'],['burden-flow-coherence','independent-day-support','effective-opposition']]
];
// Research projection only: references are evidence to review, not positive
// votes. A missing observed actor never rules out a family in a partial chart.
export function reviewFormationScope({saju,birthBasis}={}){
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw new TypeError('explicit birthBasis required');
 const obs=createElementObservation(saju),p=obs.pillars,completeHour=p.hour!==null;
 const base={version:'formation-scope-research-v1',completeHour,...freezeBoundary};
 if(birthBasis==='provisional-chart')return {...base,status:'provisional',actors:[],actions:[],formations:[],day:null,roleInventory:[],hypotheses:[]};
 const structure=obs.structure(),interaction=observeInteractionContext(p,structure,obs.relations());
 const stemForce=observeStemForce(p,observeRootDynamics(p,structure),interaction);
 const relativeForce=observeRelativeForce(stemForce),prior={completeHour,stemForce,relativeForce};
 const formation=observeFormationEvidence(p,structure,interaction),root=observeRootContext(prior,formation),supply=observeGroundedSupply(prior,root);
 const status=completeHour?'diagnostic':'partial';
 if([root,supply].some(x=>x.status!==status||x.selectionAuthority!==false))throw Error('invalid upstream formation scope');
 const roots=new Map(root.occurrences.map(x=>[x.id,x])),slots=new Map(root.slots.map(x=>[x.id,x])),supplies=new Map(supply.occurrences.map(x=>[x.id,x]));
 const actors=stemForce.occurrences.map(a=>{
  const r=roots.get(a.id),s=supplies.get(a.id),h=slots.get(a.id);
  if(!r||!s||a.layer==='hidden'&&!h||!roles[a.tenGod])throw Error('unbound actor');
  return {id:a.id,graphNodeId:a.graphNodeId,position:a.position,layer:a.layer,tenGod:a.tenGod,role:a.dayReference?'day':roles[a.tenGod],hiddenRole:a.hiddenRole,rootState:r.rootAxes.anySubstantial,
   uncontestedRootIds:[...r.uncontestedRootIds],contestedRootIds:[...r.contestedRootIds],localSlotState:h?.state??null,exactProjectionIds:h?[...h.exactProjectionIds]:[],groundedPathIds:[...s.groundedPathIds],contacts:[...a.contacts],effectiveForce:null};
 });
 const byId=new Map(actors.map(a=>[a.id,a]));
 const actions=supply.actions.map(e=>{
  if(!byId.has(e.from)||!byId.has(e.to)||e.effective!==null)throw Error('invalid action evidence');
  return {id:e.edgeId,from:e.from,to:e.to,kind:e.kind,sourceBasis:e.sourceBasis,targetAccess:e.targetAccess,blockers:[...e.contextBlockers],relativeProfile:e.relativeProfile,effective:null};
 });
 const formations=formation.formations.map(f=>({id:f.id,classification:f.classification,layer:f.layer,positions:[...f.positions],target:f.target,dayParticipates:f.flags.dayMasterParticipates,structurallyComplete:f.flags.structurallyComplete,limitations:[...f.limitations],transformationConfirmed:null}));
 const roleInventory=roleNames.map(role=>{
  const a=actors.filter(x=>x.role===role),v=a.filter(x=>x.layer==='visible'),h=a.filter(x=>x.layer==='hidden');
  return {role,visibleIds:v.map(x=>x.id),hiddenIds:h.map(x=>x.id),principalHiddenIds:h.filter(x=>x.hiddenRole==='principal').map(x=>x.id),observed:observed(a,completeHour),effectiveDominance:null};
 });
 const dayActor=byId.get('visible:day');
 const day={id:dayActor.id,rootState:dayActor.rootState,uncontestedRootIds:[...dayActor.uncontestedRootIds],contestedRootIds:[...dayActor.contestedRootIds],
  supportActorIds:actors.filter(a=>['peer','resource'].includes(a.role)).map(a=>a.id),
  resourceActionIds:actions.filter(e=>e.to===dayActor.id&&e.kind==='generate'&&byId.get(e.from).role==='resource').map(e=>e.id),
  burdenActionIds:actions.filter(e=>e.from===dayActor.id||e.to===dayActor.id&&e.kind==='control').map(e=>e.id),
  independentSupportConfirmed:null};
 const make=(family,focusRoles,open,formationRefs=[])=>{
  const focusActorIds=actors.filter(a=>focusRoles.includes(a.role)).map(a=>a.id);
  const focus=new Set(focusActorIds);
  return {family,focusRoles:[...focusRoles],focusActorIds,otherActorIds:actors.filter(a=>a.role!=='day'&&!focus.has(a.id)).map(a=>a.id),
   incidentActionIds:actions.filter(e=>focus.has(e.from)||focus.has(e.to)).map(e=>e.id),formationRefs,
   obligations:open.map(id=>({id,status:'unresolved'})),formationStatus:'unresolved',quality:null,selectionAuthority:false};
 };
 const hypotheses=[make('ordinary',roleNames,['ordinary-applicability','exceptional-alternatives']),
  ...families.map(([f,rs,open])=>make(f,rs,open)),
  make('huaqi',[],['day-pair-effective-transformation','chart-wide-target-coherence','source-specific-sufficiency','maintenance-and-rescue'],formations.filter(f=>f.layer==='stem'&&f.dayParticipates).map(f=>f.id)),
  make('false-follow',roleNames,['source-specific-following-family','residual-independent-support','effective-support-disruption','genuine-false-distinction'])];
 return {...base,status,actors,actions,formations,day,roleInventory,hypotheses,month:{...formation.month},
  h7:{status:'not-evaluated',dayPairIds:formations.filter(f=>f.layer==='stem'&&f.dayParticipates).map(f=>f.id),actualTransformation:null},
  limitations:['literal-observation-not-effective-force','references-not-votes','no-family-ranking','no-ordinary-override','no-h7-policy-import','no-empirical-prediction']};
}
