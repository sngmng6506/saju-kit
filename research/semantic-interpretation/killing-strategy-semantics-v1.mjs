// Research-only projection: reuse K01 strategies, never infer net relief.
import {projectFunctionalSemantics} from './functional-semantics-v1.mjs';
import {projectMediationSemantics} from './mediation-semantics-v1.mjs';
const key=(...xs)=>JSON.stringify(xs);
const states=['supported','opposed','conflicting','unresolved'];
const refKey=r=>key(r?.ruleId,r?.witnessId);
const edgeMatches=(e,a)=>!!e&&!!a&&e.edgeId===a.actionId&&e.from===a.actorId&&e.to===a.targetId&&e.kind===a.relation&&e.effective===null;
export function projectKillingStrategySemantics(capacity,supply,review,strategies,demand){
 const base={version:'killing-strategy-semantics-research-v1',selectionAuthority:false,effective:null};
 const empty=status=>({...base,status,food:[],mediation:[],comparisons:[],actionEvidence:[]});
 const m=projectMediationSemantics(capacity,supply,strategies,demand);
 if(m.status==='invalid-evidence'||!review||review.candidateId!==strategies?.candidateId||strategies.preferredStrategy!==null)return empty('invalid-evidence');
 if(m.status==='out-of-scope')return empty(m.status);
 if(!Array.isArray(strategies.food)||!Array.isArray(strategies.comparisons)||!Array.isArray(review.rules))return empty('invalid-evidence');
 const f=projectFunctionalSemantics(capacity,supply),actions=new Map(f.functions.map(a=>[a.actionId,a]));
 const witnesses=new Map(),objectives=new Map(),food=new Map(),comparisons=[],seen=new Set();
 for(const r of review.rules){
  if(!r||!Array.isArray(r.witnesses))return empty('invalid-evidence');
  for(const w of r.witnesses){if(!w)return empty('invalid-evidence');const id=key(r.id,w.id);if(witnesses.has(id))return empty('invalid-evidence');witnesses.set(id,w);}
 }
 for(const o of demand.objectives.filter(o=>o?.collection==='food')){
  if(o.objectiveId!=='food-control'||o.id!==key('food',o.contextId,o.objectiveId)||objectives.has(o.contextId)||o.actualDemand!==null||o.effectConfirmed!==null||o.selected!==false||!Array.isArray(o.routeRefs)||o.routeRefs.length!==1||!Array.isArray(o.obligations)||!o.roles)return empty('invalid-evidence');
  objectives.set(o.contextId,o);
 }
 for(const x of strategies.food){
  if(!x||x.route?.ruleId!=='killing-food'||x.id!==refKey(x.route)||food.has(x.id)||x.effectConfirmed!==null||!states.includes(x.conditionalStatus)||!Array.isArray(x.premises)||!Array.isArray(x.unresolvedRequirements))return empty('invalid-evidence');
  const {foodId:t,killingId:k,dayId:d}=x,w=witnesses.get(x.id),o=objectives.get(x.id);
  if(!w||!o||d!=='visible:day'||new Set([t,k,d]).size!==3||w.roles?.helper!==t||w.roles?.target!==k||w.roles?.day!==d||o.roles.output!==t||o.roles.killing!==k||o.roles.day!==d||refKey(o.routeRefs[0])!==x.id||o.conditionalStatus!==x.conditionalStatus||!Array.isArray(w.edges))return empty('invalid-evidence');
  const a=actions.get(t+'>'+k),b=actions.get(d+'>'+t),p=actions.get(k+'>'+d);
  if(a?.functionId!=='food-controls-killing'||b?.functionId!=='day-output-drain'||p?.functionId!=='officer-controls-day'||!edgeMatches(x.drain,b)||!edgeMatches(x.pressure,p))return empty('invalid-evidence');
  const ps=x.premises.filter(q=>q?.id==='food-control-capacity');
  if(ps.length!==1||!edgeMatches(ps[0].evidence,a)||!states.includes(ps[0].state)||[a,b,p].some(e=>w.edges.filter(v=>v.edgeId===e.actionId&&v.from===e.actorId&&v.to===e.targetId&&v.kind===e.relation).length!==1))return empty('invalid-evidence');
  if(o.obligations.some(q=>!q||q.actorId!==(o.roles[q.role]??null)||q.actualDemand!==null||q.excessConfirmed!==null||q.deficiencyConfirmed!==null||q.preservationConfirmed!==null))return empty('invalid-evidence');
  food.set(x.id,{contextId:x.id,objectiveRef:o.id,foodId:t,killingId:k,dayId:d,actionIds:[b.actionId,a.actionId],pressureActionId:p.actionId,conditionalStatus:x.conditionalStatus,obligations:o.obligations.map(q=>({...q})),unresolvedRequirements:[...x.unresolvedRequirements],effective:null,selectionAuthority:false});
 }
 if(food.size!==objectives.size)return empty('invalid-evidence');
 const paths=new Map(m.paths.map(p=>[p.contextId,p])),contexts=new Map(strategies.mediation.map(p=>[p.id,p]));
 // Only compare existing source-policy rows, with their original scope.
 for(const c of strategies.comparisons){
  if(!c)return empty('invalid-evidence');
  const a=food.get(refKey(c.foodRoute)),b=paths.get(c.mediationContextId),ctx=contexts.get(c.mediationContextId),id=key(refKey(c.foodRoute),c.mediationContextId);
  if(!a||!b||!ctx||seen.has(id)||a.killingId!==ctx.killingId||a.dayId!==ctx.dayId||new Set([a.foodId,ctx.resourceId,a.killingId,a.dayId]).size!==4||c.killingId!==a.killingId||c.dayId!==a.dayId||a.pressureActionId!==b.pressureActionId||c.foodStatus!==a.conditionalStatus||c.mediationStatus!==b.conditionalStatus||c.weakDayMediationStatus!==b.weakDayConditionalStatus||c.preferredStrategy!==null||c.effectConfirmed!==null||!Array.isArray(c.unresolvedRequirements))return empty('invalid-evidence');
  seen.add(id);
  if(!Array.isArray(c.sharedRelations)||c.sharedRelations.length!==1||c.sharedRelations[0].from!==a.killingId||c.sharedRelations[0].to!==a.dayId||c.sharedRelations[0].kind!=='control')return empty('invalid-evidence');
  const contact=actions.get(ctx.resourceId+'>'+a.foodId);
  if(c.crossContact!==null&&(!edgeMatches(c.crossContact,contact)||contact.functionId!=='resource-controls-output'||!states.includes(c.crossContact.status)))return empty('invalid-evidence');
  if(c.crossContact===null&&contact)return empty('invalid-evidence');
  if(c.interferenceStatus!==(f.status==='partial'?'partial':c.crossContact?'contact-'+c.crossContact.status:'contact-not-observed')||![...states,'interference-review'].includes(c.simultaneousStatus))return empty('invalid-evidence');
  comparisons.push({foodContextId:a.contextId,mediationContextId:b.contextId,sharedPressureActionId:a.pressureActionId,crossContactActionId:c.crossContact?.edgeId??null,foodStatus:c.foodStatus,mediationStatus:c.mediationStatus,weakDayMediationStatus:c.weakDayMediationStatus,interferenceStatus:c.interferenceStatus,simultaneousStatus:c.simultaneousStatus,preferenceHypothesis:c.preferenceHypothesis,unresolvedRequirements:[...c.unresolvedRequirements],competitionConfirmed:null,coexistenceConfirmed:null,pressureReliefConfirmed:null,effective:null,selectionAuthority:false});
 }
 // The owner enumerates every distinct same-anchor pair. A missing row
 // must not silently turn a comparable strategy into an isolated path.
 for(const a of food.values())for(const b of contexts.values()){
  if(a.killingId===b.killingId&&a.dayId===b.dayId&&new Set([a.foodId,b.resourceId,a.killingId,a.dayId]).size===4&&!seen.has(key(a.contextId,b.id)))return empty('invalid-evidence');
 }
 // Preserve existing grounded action context once per referenced edge.
 // Visible target alone does not establish access to a hidden source.
 const ids=new Set();
 for(const p of [...food.values(),...m.paths])for(const id of [...p.actionIds,p.pressureActionId])ids.add(id);
 for(const c of comparisons)if(c.crossContactActionId!==null)ids.add(c.crossContactActionId);
 const grounded=new Map(supply.actions.map(a=>[a.edgeId,a]));
 const actionEvidence=[...ids].map(id=>{
  const a=grounded.get(id);
  return {actionId:id,sourceBasis:a.sourceBasis??null,targetAccess:a.targetAccess??null,
   contextBlockers:Array.isArray(a.contextBlockers)?[...a.contextBlockers]:null,
   effective:null,selectionAuthority:false};
 });
 return {...base,status:f.status,food:[...food.values()],mediation:m.paths,comparisons,actionEvidence};
}
