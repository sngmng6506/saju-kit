import {SajuError} from '../../core/error.js';
import {analyzeInterpretationUnits,INTERPRETATION_UNITS_VERSION} from './interpretation-units-v1.js';
export const INTERPRETATION_CONFLICT_VERSION='interpretation-conflict-v1-preview';
const unique=xs=>[...new Set(xs)];
const usable=s=>['supported','unresolved'].includes(s);
export function analyzeInterpretationConflict(input){
 if(!input||input.policy!==INTERPRETATION_CONFLICT_VERSION)throw new SajuError('interpretation-conflict-input','종합 작용 검토 정책을 확인해 주세요.');
 return projectInterpretationConflict(analyzeInterpretationUnits({...input,policy:INTERPRETATION_UNITS_VERSION}));
}
export function projectInterpretationConflict(u){
 const base={...u,version:INTERPRETATION_CONFLICT_VERSION,limitations:[...u.limitations,'bound-recovery-not-effective-recovery','shared-actor-not-proven-interference','coverage-not-joint-feasibility','objective-competition-not-new-selection']};
 if(u.status!=='ordinary')return {...base,conflictReview:[]};
 const byId=new Map(u.routes.map(r=>[r.id,r]));
 const conditions=id=>u.conditions.filter(c=>c.routeId===id).map(c=>c.index);
 const conflictReview=u.units.map(unit=>{
  const routes=unit.routeIds.map(id=>byId.get(id)),objectives=u.objectives.filter(o=>o.candidateId===unit.candidateId);
  const links=u.recoveryLinks.filter(l=>routes.some(r=>r.id===l.recoveryId));
  const threats=routes.filter(r=>r.kind==='damage').map(t=>{
   const bound=links.filter(l=>l.status==='linked'&&l.threatId===t.id).map(l=>byId.get(l.recoveryId));
   const eligible=bound.filter(r=>usable(r.state)),opposed=bound.filter(r=>r.state==='opposed'),conflicting=bound.filter(r=>r.state==='conflicting');
   const status=t.state==='opposed'?'threat-opposed':t.state==='conflicting'?'threat-conflicting':!usable(t.state)?'threat-unclassified':eligible.length?'conditional-recovery-observed':conflicting.length?'conflicting-recovery-only':bound.length&&opposed.length===bound.length?'opposed-recovery-only':'no-eligible-bound-recovery-observed';
   return {threatId:t.id,state:t.state,status,targetActorId:t.participants?.target?.id??null,obstacleActorId:t.participants?.obstacle?.id??null,recoveryIds:bound.map(r=>r.id),eligibleRecoveryIds:eligible.map(r=>r.id),opposedRecoveryIds:opposed.map(r=>r.id),conflictingRecoveryIds:conflicting.map(r=>r.id),conditionIndices:conditions(t.id),effectiveRecovery:null};
  });
  // A helper in one route may be an obstacle in another. This is a
  // precise occurrence-level role opposition, not an interference verdict.
  const roleTensions=[];
  for(const a of routes.filter(r=>['support','rescue','regulation'].includes(r.kind)))for(const b of routes.filter(r=>r.kind==='damage')){
   for(const role of ['helper','controller','wealth']){
    const actorId=a.participants?.[role]?.id;
    if(actorId&&a.participants[role].element!=null&&b.participants?.obstacle?.id===actorId)roleTensions.push({actorId,positiveRouteId:a.id,positiveRole:role,positiveState:a.state,damageRouteId:b.id,damageState:b.state,effectiveInterference:null});
   }
  }
  const competitions=objectives.flatMap(o=>(o.competingObjectives??[]).map((c,index)=>({
   objectiveId:o.id,alternativeIndex:index,alternative:structuredClone(c),priority:o.priority,
   alternativeRouteBindings:(c.alternatives??[]).map(a=>{
    const matches=routes.filter(r=>r.kind==='rescue'&&r.ruleId===a.ruleId&&r.witnessId===a.witnessId&&r.state===a.status);
    return {reference:structuredClone(a),routeId:matches.length===1?matches[0].id:null,status:matches.length===1?'linked':matches.length?'ambiguous':'unresolved'};
   }),selection:null
  })));
  const active=threats.filter(t=>usable(t.state));
  const coverage=!active.length?'no-eligible-threat-observed':active.every(t=>t.eligibleRecoveryIds.length)?'all-eligible-threats-have-conditional-recovery':active.some(t=>t.eligibleRecoveryIds.length)?'partial-conditional-recovery-coverage':'no-conditional-recovery-coverage';
  return {candidateId:unit.candidateId,threats,coverage,unboundRecoveryIds:unique(links.filter(l=>l.status!=='linked').map(l=>l.recoveryId)),roleTensions,competitions,jointFeasibility:null,effective:null};
 });
 return {...base,conflictReview};
}
