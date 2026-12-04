// Research projection of K01 mediation contexts; no inferred paths or relief.
import {projectFunctionalSemantics} from './functional-semantics-v1.mjs';
const states=['supported','opposed','conflicting','unresolved'];
const key=(...xs)=>JSON.stringify(xs);
export function projectMediationSemantics(capacity,supply,strategies,demand){
 const base={version:'mediation-semantics-research-v1',selectionAuthority:false,effective:null};
 const empty=status=>({...base,status,paths:[]});
 const f=projectFunctionalSemantics(capacity,supply);
 if(!['diagnostic','partial'].includes(f.status)||!strategies||!demand||strategies.candidateId!==demand.candidateId||strategies.selectionAuthority!==false||strategies.effectConfirmed!==null||demand.selectionAuthority!==false||demand.actualDemand!==null||demand.effectConfirmed!==null)return empty('invalid-evidence');
 if(strategies.status==='out-of-scope')return empty('out-of-scope');
 if(strategies.status!==f.status||demand.status!==f.status||!Array.isArray(strategies.mediation)||!Array.isArray(demand.objectives))return empty('invalid-evidence');
 const actions=new Map(f.functions.map(a=>[a.actionId,a])),contexts=new Set(),objectives=new Map(),paths=[];
 for(const o of demand.objectives.filter(o=>o?.collection==='mediation')){
  if(o.objectiveId!=='resource-mediation'||o.id!==key('mediation',o.contextId,o.objectiveId)||objectives.has(o.contextId)||o.actualDemand!==null||o.effectConfirmed!==null||o.selected!==false||!Array.isArray(o.routeRefs)||o.routeRefs.length||!Array.isArray(o.obligations)||!o.roles)return empty('invalid-evidence');
  objectives.set(o.contextId,o);
 }
 for(const m of strategies.mediation){
  if(!m)return empty('invalid-evidence');
  const {killingId:k,resourceId:i,dayId:d}=m;
  if(m.id!==key(k,i,d)||contexts.has(m.id)||new Set([k,i,d]).size!==3||d!=='visible:day'||m.effectConfirmed!==null||![m.conditionalStatus,m.transferConditionalStatus,m.weakDayConditionalStatus].every(s=>states.includes(s)))return empty('invalid-evidence');
  contexts.add(m.id);
  const o=objectives.get(m.id);
  if(!o||o.roles.killing!==k||o.roles.resource!==i||o.roles.day!==d||o.conditionalStatus!==m.conditionalStatus)return empty('invalid-evidence');
  const a=actions.get(k+'>'+i),b=actions.get(i+'>'+d),p=actions.get(k+'>'+d);
  if(a?.functionId!=='officer-resource-supply'||a.actorTenGod!=='편관'||b?.functionId!=='resource-support'||p?.functionId!=='officer-controls-day'||!i.startsWith('visible:'))return empty('invalid-evidence');
  const ps=m.premises;
  if(!Array.isArray(ps)||!Array.isArray(m.unresolvedRequirements))return empty('invalid-evidence');
  for(const [label,edge] of [['killing-supplies-resource',a],['resource-supplies-day',b]]){
   const rows=ps.filter(q=>q?.id===label),e=rows[0]?.evidence;
   if(rows.length!==1||!states.includes(rows[0].state)||!e||e.edgeId!==edge.actionId||e.from!==edge.actorId||e.to!==edge.targetId||e.kind!=='generate'||e.effective!==null)return empty('invalid-evidence');
  }
  if(m.pressure?.edgeId!==p.actionId||m.pressure.from!==k||m.pressure.to!==d||m.pressure.kind!=='control'||m.pressure.effective!==null)return empty('invalid-evidence');
  if(o.obligations.some(q=>!q||q.actorId!==(o.roles[q.role]??null)||q.actualDemand!==null||q.excessConfirmed!==null||q.deficiencyConfirmed!==null||q.preservationConfirmed!==null))return empty('invalid-evidence');
  paths.push({candidateId:demand.candidateId,contextId:m.id,objectiveRef:o.id,source:strategies.source??null,functionId:'killing-resource-day-mediation',actionIds:[a.actionId,b.actionId],pressureActionId:p.actionId,transferConditionalStatus:m.transferConditionalStatus,conditionalStatus:m.conditionalStatus,weakDayConditionalStatus:m.weakDayConditionalStatus,obligations:o.obligations.map(q=>({...q})),unresolvedRequirements:[...m.unresolvedRequirements],pressureReliefConfirmed:null,effective:null,selectionAuthority:false});
 }
 if(contexts.size!==objectives.size)return empty('invalid-evidence');
 return {...base,status:f.status,paths};
}
