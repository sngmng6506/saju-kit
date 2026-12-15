import {elementRelation,stemInfo} from '../../core/elements.js';
import {lifeStage} from '../../core/root-dynamics.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {tenGodForStem} from '../../core/natal.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {stemCombination} from '../../core/relations.js';

export const FAMILY_CONDITIONAL_REVIEW_VERSION='family-conditional-review-v1-preview';
const positions=['year','month','day','hour'];
const uniq=xs=>[...new Set(xs)];
const slot=a=>(a.transitLayer??a.position)+':'+a.layer;
const place=a=>a.transitLayer??a.position;
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const roleOf=r=>r.type==='same'?'peer':r.type==='generate'?(r.direction==='right-to-left'?'support':'output'):(r.direction==='right-to-left'?'pressure':'wealth');
const req=(id,satisfied=null)=>({id,satisfied});
const supporting=r=>r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';
const edgeId=(a,b)=>a.id+'>'+b.id;
// Hidden constituents have their own literal stem element. The native branch
// graph represents a whole physical branch and is NOT an independent hidden
// stem action graph. Never substitute its profile for a mismatched constituent.
export function projectFamilyOccurrenceEdges(actors,nativeEdges){
 const native=new Map(nativeEdges.map(e=>[e.id,e]));
 const result=[];
 for(const a of actors)for(const b of actors){
  if(slot(a)===slot(b))continue;
  const rel=elementRelation(a.element,b.element);
  if(rel.direction!=='left-to-right')continue;
  const id=edgeId(a,b),n=native.get(id);
  const visible=a.layer==='visible'&&b.layer==='visible';
  const blockers=uniq([...(visible&&n?.kind===rel.type?n.blockers:[]),
   ...(!visible?['hidden-participant-access-unresolved']:[]),
   ...(!n||n.kind!==rel.type?['no-matching-native-occurrence-edge']:[])]);
  result.push({id,from:a.id,to:b.id,kind:rel.type,
   scope:'literal-stem-occurrence-relation',nativeEdgeId:n?.kind===rel.type?n.id:null,
   nativeScreen:visible&&n?.kind===rel.type?n.screen:null,
   relative:visible&&n?.kind===rel.type?n.relative:null,
   blockers,screen:visible&&n?.kind===rel.type?n.screen:'requires-review',effective:null});
 }
 return result;
}
function stageCells(stem,pillars,complete){
 const element=stemInfo(stem).element;
 return positions.map(position=>{
  const p=pillars[position];
  if(!p)return {position,available:false,stage:null,principalRelation:null,roots:[],literalSubstantialRootObserved:null,substantialRootObserved:null,clashSignals:[]};
  const clashSignals=positions.filter(q=>q!==position&&pillars[q]).flatMap(q=>branchRelationsV2(p.branch,pillars[q].branch).filter(s=>s.type==='branch.clash').map(s=>({position:q,type:s.type,members:s.members})));
  const hidden=getHiddenStems(p.branch);
  const principal=hidden.find(h=>h.role==='principal');
  const roots=hidden.filter(h=>stemInfo(h.stem).element===element).map(h=>({actorId:'hidden:'+position+':'+h.stem,match:h.stem===stem?'exact-stem':'same-element',role:h.role,clashExposed:clashSignals.length>0,actualAccess:null}));
  return {position,available:true,stage:lifeStage(stem,p.branch),principalRelation:principal?elementRelation(stemInfo(principal.stem).element,element):null,
   roots,literalSubstantialRootObserved:roots.some(h=>h.role!=='residual'),substantialRootObserved:observed(roots.filter(h=>h.role!=='residual'&&!h.clashExposed),complete),clashSignals};
 });
}
function context(stem,palacePosition,pillars,complete){
 const cells=stageCells(stem,pillars,complete),own=cells.find(c=>c.position===palacePosition)??null,month=cells.find(c=>c.position==='month');
 const monthBranch=pillars.month?.branch;
 const seasonElement=monthBranch?(['인','묘','진'].includes(monthBranch)?'wood':['사','오','미'].includes(monthBranch)?'fire':['신','유','술'].includes(monthBranch)?'metal':'water'):null;
 const seasonRelation=seasonElement?elementRelation(seasonElement,stemInfo(stem).element):null;
 const other=cells.filter(c=>c!==own),substantial=cells.filter(c=>c.roots.some(h=>h.role!=='residual'&&!h.clashExposed));
 return {stem,palacePosition,palace:own,positions:cells,seasonElement,seasonRelation,
  observations:{
   ownPalaceSubstantialRoot:own?.substantialRootObserved??null,
   ownPalaceLiteralSubstantialRoot:own?.literalSubstantialRootObserved??null,
   seasonSupport:seasonRelation?supporting(seasonRelation):null,
   otherPalaceSubstantialRoot:observed(other.filter(c=>c.substantialRootObserved===true),complete),
   anySubstantialRoot:observed(substantial,complete),
   monthPrincipalSupport:month?.principalRelation?supporting(month.principalRelation):null,
   monthSubstantialRoot:month?.substantialRootObserved??null,
   rootClashObserved:observed(cells.filter(c=>c.roots.some(h=>h.clashExposed)),complete)
  },
  rootPositions:substantial.map(c=>c.position),
  // Stages are read together with roots and monthly context. No scalar score,
  // no rule equating 절/사/묘 with weakness or actual loss.
  stageInterpretationPolicy:'descriptive-context-not-strength-or-outcome-proof',
  actualCapacity:null};
}
const condition=(id,observations,complete)=>{
 const vals=observations.map(x=>x.satisfied);
 return {id,state:vals.includes(false)?'opposed':!complete||vals.includes(null)?'unresolved':'structural-conditions-met',
  observations,supportingIds:observations.filter(x=>x.satisfied===true).map(x=>x.id),
  opposingIds:observations.filter(x=>x.satisfied===false).map(x=>x.id),unresolvedIds:observations.filter(x=>x.satisfied===null).map(x=>x.id),actualState:null};
};
function pathRegistry(actors,edges,contexts,complete){
 const byId=new Map(actors.map(a=>[a.id,a])),byEdge=new Map(edges.map(e=>[e.id,e]));
 const get=(a,b,k)=>{const e=byEdge.get(edgeId(a,b));return e?.kind===k?e:null;};
 return edges.filter(e=>e.kind==='control').map(t=>{
  const source=byId.get(t.from),target=byId.get(t.to);
  const paths=[];
  for(const h of actors){
   if(new Set([slot(source),slot(target),slot(h)]).size!==3)continue;
   const add=(kind,actions)=>{
    const related=[source,target,h];
    const screens=actions.map(e=>({edgeId:e.id,screen:e.screen,blockers:e.blockers}));
    const helperRoot=contexts.get(h.id)?.observations.anySubstantialRoot??null;
    const collateral=edges.filter(e=>e.kind==='control'&&e.from===h.id&&e.id!==t.id&&[source.id,target.id].includes(e.to)&&!actions.some(a=>a.id===e.id));
    paths.push({id:JSON.stringify([t.id,h.id,kind]),kind,helperActorId:h.id,actionEdgeIds:actions.map(e=>e.id),actionScreens:screens,
     clue:condition('recovery-structural-screen',[req('helper-root-observed',helperRoot),req('action-screens-met',screens.every(s=>s.screen==='root-and-locality-screen-met')?true:null)],complete),
     collateralPressureIds:collateral.map(e=>e.id),
     requiredTransitLayers:uniq(related.map(a=>a.transitLayer).filter(Boolean)),
     requirements:[req('threat-effective'),req('helper-access-and-capacity'),req('sufficient-recovery'),req('target-preserved'),req('collateral-resolved')],actualRecovery:null});
   };
   const protection=get(h,source,'control');if(protection)add('protection',[protection]);
   const first=get(source,h,'generate'),second=get(h,target,'generate');if(first&&second)add('mediation',[first,second]);
  }
  return {id:t.id,sourceActorId:t.from,targetActorId:t.to,screen:t.screen,blockers:t.blockers,
   combinationCandidate:stemCombination(source.stem,target.stem),
   competingCombinationActorIds:actors.filter(a=>slot(a)!==slot(source)&&slot(a)!==slot(target)&&(stemCombination(a.stem,source.stem)||stemCombination(a.stem,target.stem))).map(a=>a.id),
   sourceRootObserved:contexts.get(t.from)?.observations.anySubstantialRoot??null,
   targetRootObserved:contexts.get(t.to)?.observations.anySubstantialRoot??null,
   paths,actualInjury:null,actualRecovery:null};
 });
}
function actorReview(body,actors,edges,contexts,pressures,complete){
 const b=contexts.get(body.id);
 const candidates=actors.filter(a=>slot(a)!==slot(body)).map(a=>{
  const relation=elementRelation(body.element,a.element),role=roleOf(relation),u=contexts.get(a.id);
  const edge=edges.find(e=>(e.from===body.id&&e.to===a.id)||(e.from===a.id&&e.to===body.id));
  const burden=['output','wealth','pressure'].includes(role);
  const affected=pressures.filter(p=>[body.id,a.id].includes(p.targetActorId));
  const rescue=affected.flatMap(p=>p.paths.map(path=>({pressureId:p.id,pathId:path.id,targetRole:p.targetActorId===body.id?'body':'use',
   helperIsBody:path.helperActorId===body.id,helperIsUse:path.helperActorId===a.id,
   collateralPressureIds:pressures.filter(q=>q.sourceActorId===path.helperActorId&&[body.id,a.id].includes(q.targetActorId)&&!path.actionEdgeIds.includes(q.id)).map(q=>q.id),
   actualRecovery:null})));
  return {useActorId:a.id,relativeTenGod:tenGodForStem(body.stem,a.stem),role,edgeId:edge?.id??null,
   scenario:burden?'body-has-capacity-and-needs-output-or-regulation':'body-needs-support',
   clues:[
    condition('rooted-use-and-month-support',[req('use-root-observed',u.observations.anySubstantialRoot),req('use-month-principal-support',u.observations.monthPrincipalSupport)],complete),
    condition('capacity-risk-clue',[req('capacity-consuming-or-regulating-role',burden),req('body-root-not-observed',b.observations.anySubstantialRoot===null?null:!b.observations.anySubstantialRoot),req('use-root-observed',u.observations.anySubstantialRoot)],complete)
   ],
   pressureIds:affected.map(p=>p.id),recoveryCandidates:rescue,
   conditionalOutcome:{success:{requirements:[req('scenario-established'),req('use-access-and-sufficient-action'),req('body-capacity-sufficient'),req('body-preserved'),req('use-purpose-achieved'),req('unresolved-injury-absent')],actualSuccess:null},
    failure:[{id:'capacity-insufficient',requirements:[req('capacity-insufficient')],actualFailure:null},{id:'purpose-mismatch',requirements:[req('purpose-inappropriate')],actualFailure:null},{id:'unrecovered-injury',requirements:[req('decisive-injury'),req('sufficient-recovery-absent')],actualFailure:null}],
    actualState:null,selectedUse:null}};
 });
 return {actorId:body.id,context:b,candidates,actualStrength:null,selectedUse:null,actualOutcome:null};
}
// All data are projections of the same request. A role without a physical
// occurrence retains symbolic palace context but cannot get use candidates.
export function projectFamilyConditionalReview({actors,edges,refs,bodies,pillars,frames,completeHour}){
 const contexts=new Map(actors.map(a=>[a.id,context(a.stem,a.position,pillars,completeHour)]));
 const pressures=pathRegistry(actors,edges,contexts,completeHour);
 const bodyReviews=bodies.map(a=>actorReview(a,actors,edges,contexts,pressures,completeHour));
 const roleReviews=refs.map(ref=>{
  const c=context(ref.stem,ref.palacePosition,pillars,completeHour),o=c.observations;
  return {referenceId:ref.id,role:ref.role,priority:ref.priority,actorIds:ref.actorIds,context:c,
   clues:[condition('rooted-outside-own-palace',[req('own-palace-literal-root-not-observed',o.ownPalaceLiteralSubstantialRoot===null?null:!o.ownPalaceLiteralSubstantialRoot),req('other-palace-root-observed',o.otherPalaceSubstantialRoot)],completeHour),
    condition('month-and-root-support',[req('month-principal-support',o.monthPrincipalSupport),req('root-observed',o.anySubstantialRoot)],completeHour),
    condition('season-and-root-support',[req('season-support',o.seasonSupport),req('root-observed',o.anySubstantialRoot)],completeHour)],
   bodyReviewIds:ref.actorIds.filter(id=>bodies.some(a=>a.id===id)),
   pressureIds:pressures.filter(p=>ref.actorIds.includes(p.targetActorId)).map(p=>p.id),actualState:null,selectedUse:null};
 });
 const temporal=frames.map((frame,index)=>{
  const complete=completeHour&&frame.status==='diagnostic'&&frame.layers.length===4;
  return {index,target:frame.target,status:frame.status,completeScope:complete,
   roles:roleReviews.map(row=>{
    const transit=frame.rolePalaceTransits.find(x=>x.referenceId===row.referenceId);
    const arrivals=transit?.arrivals??[];
    const matches=frame.views.filter(v=>row.actorIds.includes(v.actorId));
    return {referenceId:row.referenceId,
     layers:frame.layers.map(l=>({layer:l.id,stage:lifeStage(row.context.stem,l.pillar.branch),
      roots:getHiddenStems(l.pillar.branch).filter(h=>stemInfo(h.stem).element===stemInfo(row.context.stem).element).map(h=>({stem:h.stem,role:h.role,match:h.stem===row.context.stem?'exact-stem':'same-element',actualAccess:null})),
      symbolCombination:stemCombination(row.context.stem,l.pillar.stem),actualEffect:null})),
     supportArrivalIds:arrivals.filter(a=>['support','peer'].includes(a.role)).map(a=>a.actorId),
     pressureArrivalIds:arrivals.filter(a=>a.role==='pressure').map(a=>a.actorId),
     capacityRoleArrivalIds:arrivals.filter(a=>['output','wealth'].includes(a.role)).map(a=>a.actorId),
     palaceContacts:transit?.palaceContacts??[],
     recoveryCandidates:matches.flatMap(v=>v.recoveryCandidates.map(p=>({bodyActorId:v.actorId,threatActorId:p.threatActorId,paths:p.paths.map(x=>({kind:x.kind,helperActorId:x.helperActorId,requiredTransitLayers:x.requiredTransitLayers,requirements:x.conditions.map(id=>req(id)),actualRecovery:null}))}))),
     actualImpact:null};
   }),actualOutcome:null};
 });
 return {version:FAMILY_CONDITIONAL_REVIEW_VERSION,status:completeHour?'diagnostic':'partial',completeScope:completeHour,roleReviews,bodyReviews,pressures,frames:temporal,
  limitations:['life-stage-is-not-a-strength-score','literal-stem-root-not-confirmed-access','hidden-constituents-share-physical-slot','structural-screen-not-effective-action','no-canonical-useful-element-transfer','not-independent-family-birth-chart','no-event-or-relationship-quality-prediction'],
  selectionAuthority:false,empiricallyValidated:false,actualOutcome:null};
}
