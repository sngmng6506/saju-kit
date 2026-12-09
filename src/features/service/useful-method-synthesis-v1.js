import {analyzePatternCandidateComparison,PATTERN_CANDIDATE_COMPARISON_VERSION} from './pattern-candidate-comparison-v1.js';
import {SajuError} from '../../core/error.js';
export const USEFUL_METHOD_SYNTHESIS_VERSION='useful-method-synthesis-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const elements=['wood','fire','earth','metal','water'];
// Preserve the exact group/member and the conditional source. A baseline
// source member is not a sufficient condition for climate adequacy.
function climateRefs(climate,actorId){
 return climate.flatMap(c=>{
 const groups=c.groups===null?[c.ungrouped]:c.groups;
 return groups.flatMap((g,i)=>g.members.flatMap(m=>m.options.filter(a=>a.actorId===actorId).map(a=>({
 sourceId:c.sourceId,kind:c.kind,when:c.when,groupIndex:c.groups===null?null:i,stem:m.stem,screenMet:a.screenMet,exactRootContext:a.exactRootContext,conditionResolved:false,actualAdequacy:null
 }))));
 });
}
function roleRefs(routes,actorId){
 return routes.flatMap(r=>{
 const role=r.kind==='rescue'?(r.roles.helper===actorId?'helper':null):r.kind==='support'?(r.roles.helper===actorId?'helper':r.roles.controller===actorId?'controller':null):null;
 return role?[{routeId:r.id,ruleId:r.ruleId,kind:r.kind,role,grounded:r.grounded,threatRouteIds:r.threatRouteIds,actualEffect:null}]:[];
 });
}
export function summarizeUsefulActor({complete,balance,climate,pattern,damage,contacts}){
 const baselineClimate=climate.some(x=>x.kind==='baseline-group'&&x.screenMet);
 const groundedPattern=pattern.some(x=>x.grounded);
 const groundedDamage=damage.length>0;
 const climateRestriction=contacts.length>0;
 // Multiple purposes are not independent votes. Review obligations
 // dominate the presentation only; no actual preference is assigned.
 const state=!complete?'scope-incomplete':groundedDamage&&(groundedPattern||climate.length||balance===true)||climateRestriction?'mixed-role-review':groundedPattern&&baselineClimate?'pattern-and-baseline-climate-evidence':groundedPattern?'pattern-evidence':baselineClimate?'baseline-climate-evidence':climate.length||pattern.length||balance===true?'purpose-context-review':'no-covered-positive-purpose';
 return {baselineClimate,groundedPattern,groundedDamage,climateRestriction,state,actualPriority:null};
}
export function analyzeUsefulMethodSynthesis(input){
 if(!input||input.policy!==USEFUL_METHOD_SYNTHESIS_VERSION||input.target!==undefined)throw new SajuError('useful-method-synthesis-input','다섯 용신론 종합 정책과 시점을 확인해 주세요.');
 const comparison=analyzePatternCandidateComparison({...input,policy:PATTERN_CANDIDATE_COMPARISON_VERSION});
 const interaction=comparison.interaction,synthesis=interaction.synthesis,base=synthesis.base,cap=base.hidden.transit.access.capacity;
 const matrix=base.judgment.priorities.strengthUseful.authority.fiveMethodReview;
 const frames=comparison.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const sy=synthesis.frames[f.index].scenarios[j],it=interaction.frames[f.index].scenarios[j],v=base.judgment.frames[f.index].scenarios[j],capacity=cap.frames[f.index].scenarios[j];
 if([sy,it,v,capacity].some(x=>key(x.activeLayers)!==key(s.activeLayers)))throw Error('useful synthesis scope mismatch');
 const profiles=capacity.profiles.filter(p=>p.actorId!=='visible:day');
 const candidates=s.candidates.map(c=>{
 const routes=sy.candidates.find(x=>x.candidateId===c.candidateId)?.routes??[];
 const footprints=it.candidates.find(x=>x.candidateId===c.candidateId)?.footprints??[];
 const legacy=v.candidates.find(x=>x.candidateId===c.candidateId)??null;
 const branches=(v.balance.length?v.balance:[{assumedDirection:null,candidateElements:[]}]).map(b=>{
 const actors=profiles.map(p=>{
 const actorId=p.actorId,climate=climateRefs(v.climate,actorId),pattern=roleRefs(routes,actorId);
 const balance=b.assumedDirection===null?null:b.candidateElements.includes(p.element);
 const damage=footprints.filter(f=>f.kind==='damage').flatMap(f=>f.edges.filter(e=>e.fromActorId===actorId).map(e=>({routeId:f.routeId,edgeId:e.id,kind:e.kind,toActorId:e.toActorId,actualInjury:null})));
 const donorIds=p.basis==='rooted-generation-observed'?p.rootedGenerationIds:[];
 const contacts=climate.length?footprints.flatMap(f=>f.edges.filter(e=>e.kind==='control'&&(e.toActorId===actorId||donorIds.includes(e.toActorId))||e.kind==='combine'&&[e.fromActorId,e.toActorId].some(id=>id===actorId||donorIds.includes(id))).map(e=>({routeId:f.routeId,routeKind:f.kind,edgeId:e.id,kind:e.kind,targetActorIds:e.kind==='control'?[e.toActorId]:[e.fromActorId,e.toActorId],actualRestriction:null}))):[];
 const summary=summarizeUsefulActor({complete:s.completeScope,balance,climate,pattern,damage,contacts});
 return {actorId,stem:p.stem,element:p.element,basis:p.basis,rootIds:p.rootIds,combinationContactIds:p.combinationContactIds,balanceMembership:balance,climate,pattern,damage,climateContacts:contacts,...summary};
 });
 const elementContexts=elements.map(element=>{
 const row=matrix.elements.find(x=>x.element===element);
 const members=actors.filter(a=>a.element===element);
 // These are element-level objectives; do not assign them to each
 // actor or claim that an exact climate stem is interchangeable.
 return {element,actorIds:members.map(a=>a.actorId),balanceMembership:b.assumedDirection===null?null:b.candidateElements.includes(element),climateRequirements:row?.climateRequirements??[],patternAnchorContexts:row?.patternAnchors??[],mediationPaths:row?.mediationPaths??[],remedyPaths:row?.remedyPaths??[],patternRoleActorIds:members.filter(a=>a.pattern.length).map(a=>a.actorId),groundedPatternActorIds:members.filter(a=>a.groundedPattern).map(a=>a.actorId),mixedRoleActorIds:members.filter(a=>a.state==='mixed-role-review').map(a=>a.actorId),actualPriority:null};
 });
 return {assumedDirection:b.assumedDirection,actors,elementContexts,actualPriority:null};
 });
 const obligations=[];
 if(!s.completeScope)obligations.push('complete-scope');
 if(!c.graphCovered)obligations.push('pattern-graph-not-covered');
 if(v.balance.length!==1)obligations.push('reconcile-balance-hypotheses');
 if(v.climate.some(x=>x.kind==='conditional-alternative'))obligations.push('resolve-climate-source-conditions');
 if(branches.some(b=>b.actors.some(a=>a.state==='mixed-role-review')))obligations.push('review-cross-purpose-role-conflict');
 if(c.uncoveredGroundedThreatIds.length||c.pendingThreatRouteIds.length)obligations.push('review-unresolved-threats');
 if(c.coveredGroundedThreatIds.length)obligations.push('review-unconfirmed-rescue-effect');
 if(matrix.elements.some(e=>e.mediationPaths.length||e.remedyPaths.length))obligations.push('review-mediation-and-remedy-targets');
 return {candidateId:c.candidateId,graphCovered:c.graphCovered,nativePreferred:c.nativePreferred,branches,obligations,legacyObjectiveCandidateId:legacy?.candidateId??null,actualUsefulElement:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:USEFUL_METHOD_SYNTHESIS_VERSION,status:comparison.status,completeHour:comparison.completeHour,comparison,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['exact-actor-and-source-member-not-element-vote','canonical-pattern-role-not-anchor-preference','damage-source-not-unfavorable-element','climate-contact-not-effective-restriction','balance-hypotheses-kept-separate','mediation-remedy-element-context-only','review-state-not-method-precedence','no-final-useful-element-selection']};
}
