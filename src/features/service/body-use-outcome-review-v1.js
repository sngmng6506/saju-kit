import {SajuError} from '../../core/error.js';
import {evaluateArguments} from '../pattern/outcome-argumentation.js';

const VERSION='body-use-outcome-review-v1-preview';
const bad=()=>new SajuError('body-use-outcome-evidence','체용 성패 검토의 근거 범위가 일치하지 않습니다.');
const key=(...x)=>JSON.stringify(x);
const lit=(propositionId,sign='for')=>({propositionId,sign});
const ref=(owner,id,field)=>({owner,id,field});
const needs=ids=>[...new Set(ids)].map(id=>({id,satisfied:null}));
const screenMet=s=>['root-and-locality-screen-met','literal-root-contact-screen-met'].includes(s);
const isBool=x=>x===true||x===false||x===null;
// Exact signed observations imply structural clues only. A contrary
// literal opposes a clue, not the classical state or actual efficacy.
function clue(id,predicates,complete){
 const subject=id,props=predicates.map(p=>({id:key(id,p.id),kind:p.id,subject,level:'observation'}));
 const conclusion=key(id,'clue');
 props.push({id:conclusion,kind:'structural-clue',subject,level:'structural-hypothesis'});
 const evidence=predicates.flatMap(p=>p.value===null?[]:[{id:key(id,p.id,'evidence'),...lit(key(id,p.id),p.value?'for':'against'),refs:p.refs,applicability:'observed'}]);
 const rules=[{id:key(id,'support'),policyId:VERSION,conclusion:lit(conclusion),premises:predicates.map(p=>lit(key(id,p.id))),refs:[ref('editorial-clue',id,'all-predicates')],applicability:'observed'},
 ...predicates.map(p=>({id:key(id,'oppose',p.id),policyId:VERSION,conclusion:lit(conclusion,'against'),premises:[lit(key(id,p.id),'against')],refs:[ref('editorial-clue',id,p.id)],applicability:'observed'}))];
 const r=evaluateArguments({scope:complete?'complete':'partial',propositions:props,evidence,rules});
 if(!['diagnostic','partial'].includes(r.status))throw bad();
 return {id,state:r.judgments.find(j=>j.id===conclusion).state,predicates,
  supportingPredicateIds:predicates.filter(p=>p.value===true).map(p=>p.id),opposingPredicateIds:predicates.filter(p=>p.value===false).map(p=>p.id),
  unresolvedPredicateIds:predicates.filter(p=>p.value===null).map(p=>p.id),actualState:null};
}
const pred=(id,value,refs)=>{if(!isBool(value))throw bad();return {id,value,refs};};
const profilePred=(id,value,actorId,field)=>pred(id,value,[ref('force-profile',actorId,field)]);
const pairPred=(id,value,pairId,field)=>pred(id,value,[ref('physical-relation',pairId,field)]);
// Build once per scope, including threats to a candidate use even when
// that occurrence is not one of the selected body reference positions.
function pressureRegistry(actors,evidence){
 const ids=new Set(actors.map(a=>a.id)),edges=evidence.relations;
 if(edges.some(e=>!ids.has(e.source)||!ids.has(e.target)))throw bad();
 const map=new Map(edges.map(e=>[key(e.source,e.target,e.kind),e]));
 if(map.size!==edges.length)throw bad();
 const edge=(a,b,k)=>map.get(key(a,b,k));
 return edges.filter(e=>e.kind==='control').map(threat=>{
  const paths=[];
  for(const h of actors){
   if(h.id===threat.source||h.id===threat.target)continue;
   const add=(kind,actions)=>{
    const screens=actions.map(e=>({relationId:e.relationId,screen:e.screen,blockers:e.blockers}));
    const state=!evidence.completeScope||screens.some(s=>s.screen==='unresolved')?'unresolved':
     screens.every(s=>screenMet(s.screen))?'action-screens-met':'requires-review';
    paths.push({id:key(kind,threat.target,threat.source,h.id),kind,helperActorId:h.id,
     actionRelationIds:actions.map(e=>e.relationId),actionScreens:screens,screen:state,
     requiredTransitLayers:[...new Set(actors.filter(a=>[threat.source,threat.target,h.id].includes(a.id)).map(a=>a.transitLayer).filter(Boolean))].sort(),
     actualRecovery:null});
   };
   const protection=edge(h.id,threat.source,'control');
   if(protection)add('protection',[protection]);
   const first=edge(threat.source,h.id,'generate'),second=edge(h.id,threat.target,'generate');
   if(first&&second)add('mediation',[first,second]);
  }
  return {id:threat.relationId,sourceActorId:threat.source,targetActorId:threat.target,screen:threat.screen,blockers:threat.blockers,
   paths,pathState:paths.length?'observed':evidence.completeScope?'not-observed-in-visible-scope':'undetermined',actualInjury:null};
 });
}
function scopeReview(actors,pairs,views,force){
 const evidence=force.evidence,profiles=evidence.profiles,complete=evidence.completeScope;
 const byId=new Map(actors.map(a=>[a.id,a])),byPair=new Map(pairs.map(p=>[p.id,p]));
 const pressures=pressureRegistry(actors,evidence);
 const metalEarth=actors.filter(a=>['metal','earth'].includes(a.element)).map(a=>a.id);
 const visibleAbsence=metalEarth.length?false:complete?true:null;
 const result=views.map(v=>{
  if(!v.available)return {position:v.position,available:false,bodyActorId:null,candidates:[],actualSuccess:null};
  const body=byId.get(v.body.actorId),b=profiles[body.id],review=force.views.find(x=>x.bodyActorId===body.id);
  if(!b||!review)throw bad();
  const candidates=v.useScenarios.flatMap(s=>s.candidates.map(c=>{
   const use=byId.get(c.actorId),u=profiles[c.actorId],pair=byPair.get(c.relationId),native=review.scenarios.find(x=>x.id===s.id)?.candidates.find(x=>x.actorId===c.actorId);
   if(!use||!u||!pair||!native||!pair.participantIds.includes(body.id)||!pair.participantIds.includes(use.id))throw bad();
   const burden=['output','wealth','pressure'].includes(c.role);
   const clues=[
    clue('use-exceeds-body-clue',[
     pairPred('capacity-or-regulation-role',burden,pair.id,'relation'),
     profilePred('body-unexposed-substantial-root-not-observed',b.axes.anySubstantial===null?null:!b.axes.anySubstantial,body.id,'axes.anySubstantial'),
     profilePred('use-unexposed-substantial-root-observed',u.axes.anySubstantial,use.id,'axes.anySubstantial')
    ],complete),
    clue('body-use-opposition-clue',[
     pairPred('direct-control-relation',pair.relation.kind==='control',pair.id,'relation.kind'),
     profilePred('body-unexposed-substantial-root-observed',b.axes.anySubstantial,body.id,'axes.anySubstantial'),
     profilePred('use-unexposed-substantial-root-observed',u.axes.anySubstantial,use.id,'axes.anySubstantial')
    ],complete),
    clue('wood-fire-stagnation-example-clue',[
     pred('wood-fire-pair',[body.element,use.element].includes('wood')&&[body.element,use.element].includes('fire'),[ref('visible-actor',body.id,'element'),ref('visible-actor',use.id,'element')]),
     pred('no-visible-metal-earth-in-selected-scope',visibleAbsence,[ref('scope','visible-actors','metalEarthActorIds')])
    ],complete)
   ];
   // Retain BOTH directions of diagnosis: a proposed regulating use
   // can itself press the body, and a proposed use can also be injured.
   const affected=pressures.filter(p=>p.targetActorId===body.id||p.targetActorId===use.id);
   const recovery=affected.flatMap(p=>p.paths.map(path=>{
    const targetRole=p.targetActorId===body.id?'body':'use';
    const helperIsUse=path.helperActorId===use.id,helperIsBody=path.helperActorId===body.id;
    const helperRole=helperIsBody?null:v.useScenarios.flatMap(s=>s.candidates).find(c=>c.actorId===path.helperActorId)?.role;
    if(!helperIsBody&&!helperRole)throw bad();
    const collateral=pressures.filter(q=>q.sourceActorId===path.helperActorId&&[body.id,use.id].includes(q.targetActorId)&&q.id!==p.id);
    return {pressureId:p.id,pathId:path.id,targetRole,helperIsUse,helperIsBody,helperRole,screen:path.screen,
     collateralPressureIds:collateral.map(q=>q.id),
     requirements:needs(['threat-effective','helper-action-sufficient','body-preserved','use-function-preserved','collateral-pressure-resolved',
      ...(helperRole==='output'||helperRole==='wealth'||helperIsBody?['body-capacity-sufficient']:[])]),actualRecovery:null};
   }));
   const success=needs(['scenario-assumption-established',...native.requirements.map(q=>q.id),'body-preserved','use-purpose-achieved','no-decisive-unresolved-injury']);
   const failure=[
    {id:'purpose-mismatch',requirements:needs(['use-purpose-inappropriate']),actualFailure:null},
    {id:'capacity-insufficient',requirements:needs(['body-capacity-insufficient-for-role']),actualFailure:null},
    {id:'unresolved-injury',requirements:needs(['decisive-injury-established','no-sufficient-recovery']),actualFailure:null}
   ];
   return {id:key(body.id,s.id,use.id),scenarioId:s.id,useActorId:use.id,role:c.role,relationId:pair.id,
    comparison:native.comparison,actionScreen:native.screen,actionBlockers:native.blockers,clues,
    pressureIds:affected.map(p=>p.id),recoveryCandidates:recovery,
    conditionalOutcome:{success:{requirements:success,actualSuccess:null},failure,recoveryCondition:'failure-or-injury-premise-and-sufficient-recovery-required',
     actualState:null,selectedUse:null}};
  }));
  return {position:v.position,available:true,bodyActorId:body.id,candidates,actualSuccess:null};
 });
 return {completeScope:complete,metalEarthActorIds:metalEarth,visibleMetalEarthAbsence:visibleAbsence,pressures,views:result,actualOutcome:null};
}
export function attachBodyUseOutcomeReview(transition){
 if(transition.status==='restricted')return {...transition,outcomeReview:null};
 if(!transition.forceReview||!transition.natal)throw bad();
 const natal=scopeReview(transition.natal.actors,transition.natal.relations,transition.natal.views,transition.forceReview.natal);
 const frames=transition.frames.map((f,i)=>{
  const force=transition.forceReview.frames[i];
  if(force?.index!==i)throw bad();
  return {index:i,status:f.status,review:force.evidence?scopeReview([...transition.natal.actors,...f.arrivals],[...transition.natal.relations,...f.relations],f.views,force):null,actualOutcome:null};
 });
 return structuredClone({...transition,outcomeReview:{version:VERSION,natal,frames,
  sourcePolicy:{work:'滴天髓',section:'體用',url:'https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93/10',scope:'existing-literal-examples-and-editorial-relative-clues',classicalAttribution:false,editionCollationComplete:false},
  limitations:['structural-clues-not-classical-diagnoses','root-not-prosperity-or-capacity','visible-absence-not-total-absence','relative-order-not-effective-force','pressure-not-injury','screen-not-recovery','no-negation-by-failure','no-pattern-outcome-transfer'],
  selectionAuthority:false,actualSuccess:null,actualFailure:null,actualRecovery:null}});
}
