// Research-only R02/K02 bridge. Primary source witness, not every
// incident edge or related rescue, owns the literal objective contact.
import {projectFunctionalSemantics} from './functional-semantics-v1.mjs';
const key=(...xs)=>JSON.stringify(xs);
const states=['supported','opposed','conflicting','unresolved'];
const specs={
 'required-resource-injury':['resource-wealth','wealth','resource','wealth-controls-resource'],
 'excess-resource-moderation':['resource-wealth','wealth','resource','wealth-controls-resource'],
 'required-food-control-obstruction':['killing-resource-blocks-food','resource','output','resource-controls-output'],
 'excess-food-moderation':['killing-resource-blocks-food','resource','output','resource-controls-output']
};
export function projectFunctionalObjectives(capacity,supply,review,demand){
 const base={version:'functional-objectives-research-v1',selectionAuthority:false,effective:null};
 const empty=status=>({...base,status,links:[],unlinkedObjectiveIds:[]});
 const f=projectFunctionalSemantics(capacity,supply);
 if(!['diagnostic','partial'].includes(f.status)||!review||!demand||review.candidateId!==demand.candidateId||demand.selectionAuthority!==false||demand.actualDemand!==null||demand.effectConfirmed!==null)return empty('invalid-evidence');
 if(demand.status==='out-of-scope')return empty('out-of-scope');
 if(demand.status!==f.status||!Array.isArray(demand.objectives)||!Array.isArray(review.rules))return empty('invalid-evidence');
 const witnesses=new Map(),actions=new Map(f.functions.map(a=>[a.actionId,a])),seen=new Set(),links=[],unlinkedObjectiveIds=[];
 for(const r of review.rules){
  if(!r||!Array.isArray(r.witnesses))return empty('invalid-evidence');
  for(const w of r.witnesses){const id=key(r.id,w.id);if(witnesses.has(id))return empty('invalid-evidence');witnesses.set(id,w);}
 }
 for(const o of demand.objectives){
  if(!o||typeof o.id!=='string'||seen.has(o.id)||o.actualDemand!==null||o.effectConfirmed!==null||o.selected!==false||!states.includes(o.conditionalStatus)||!Array.isArray(o.routeRefs)||!Array.isArray(o.obligations)||!o.roles)return empty('invalid-evidence');
  seen.add(o.id);
  if(o.routeRefs.some(r=>!r||!witnesses.has(key(r.ruleId,r.witnessId))))return empty('invalid-evidence');
  const spec=Object.hasOwn(specs,o.objectiveId)?specs[o.objectiveId]:null;
  if(o.collection!=='objective'||!spec){unlinkedObjectiveIds.push(o.id);continue;}
  const [rule,source,target,fn]=spec,ref=o.routeRefs[0];
  if(!ref||ref.ruleId!==rule||o.contextId!==key(ref.ruleId,ref.witnessId))return empty('invalid-evidence');
  const w=witnesses.get(o.contextId),a=o.roles[source],b=o.roles[target];
  const expected=rule==='resource-wealth'?[w.roles?.obstacle,w.roles?.target]:[w.roles?.obstacle,w.roles?.food];
  if(a!==expected[0]||b!==expected[1]||!a||!b||!Array.isArray(w.edges))return empty('invalid-evidence');
  const matches=w.edges.filter(e=>e.from===a&&e.to===b&&e.kind==='control'),action=actions.get(a+'>'+b);
  if(matches.length!==1||matches[0].edgeId!==action?.actionId||action.functionId!==fn)return empty('invalid-evidence');
  if(o.obligations.some(q=>!q||q.actorId!==(o.roles[q.role]??null)||q.actualDemand!==null||q.excessConfirmed!==null||q.deficiencyConfirmed!==null||q.preservationConfirmed!==null))return empty('invalid-evidence');
  links.push({candidateId:review.candidateId,objectiveRef:o.id,objectiveId:o.objectiveId,actionId:action.actionId,functionId:fn,primaryWitness:{...ref},relatedWitnesses:o.routeRefs.slice(1).map(r=>({...r})),conditionalStatus:o.conditionalStatus,obligations:o.obligations.map(q=>({...q})),scope:'primary-contact-only',actualDemand:null,effective:null,selectionAuthority:false});
 }
 return {...base,status:f.status,links,unlinkedObjectiveIds};
}
