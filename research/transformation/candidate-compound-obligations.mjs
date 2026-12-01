import {signedStates} from './signed-logic.mjs';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const equalIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(id=>b.includes(id));
const sort=xs=>[...new Set(xs)].sort();
const open=(id,kind,refs)=>({id,kind,refs,state:'unresolved',scope:'research-review-obligation-not-universal-necessity',decisionAuthority:false});

// A candidate-specific evidence ledger, not a new formation rule.
// Keep source readings, natal observations and counterfactuals in disjoint
// namespaces. Reference existing evaluations, never count them as new votes.
export function reviewCandidateCompoundObligations({competition,stages}={}){
 const base={version:'candidate-compound-obligations-v1',decisionAuthority:false,coverageComplete:false,actualTransformation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=competition?.coverage?.visibleStemPairsComplete,expected=complete?'diagnostic':'partial';
 const candidates=index(competition?.candidates,'id');
 if(typeof complete!=='boolean'||competition.decisionAuthority!==false||!candidates||!Array.isArray(competition.conflicts))return bad('competition-scope');
 const owners=['sources','rootAccess','natalActions','natalEvidence','hypotheticalRelations','hypotheticalResiduals','sourceBindings'];
 const rows=new Map();
 for(const name of owners){
  const r=stages?.[name],m=index(r?.reviews,'candidateId');
  if(r?.status!==expected||r.decisionAuthority!==false||!valid(r.version)||!m||!equalIds([...m.keys()],[...candidates.keys()])||[...m.values()].some(x=>x.decisionAuthority!==false))return bad('stage-scope:'+name);
  rows.set(name,m);
 }
 const get=(name,id)=>rows.get(name).get(id);
 const natal=stages.natalActions,ctx=natal.context,compound=natal.compoundActionContext,cycles=natal.compoundCycleReview,deps=natal.unifiedActionBaseline?.dependencies;
 const shared=ctx?.shared;
 if([ctx,shared,ctx?.retention,ctx?.target,compound,cycles,deps].some(r=>r?.status!==expected||r.decisionAuthority!==false)||compound.actualEffect!==null||cycles.actualRelief!==null||cycles.actualInterference!==null||deps.actualRelief!==null||deps.allocation!==null||deps.jointSufficiencyState!=='unresolved')return bad('natal-scope');
 const retention=index(ctx.retention.reviews,'candidateId'),targets=index(ctx.target.reviews,'candidateId'),threats=index(ctx.reviews,'candidateId'),edges=index(shared.actions,'edgeId'),nodes=index(compound.nodes,'id'),routes=index(compound.routeBindings,'pathId'),resources=index(deps.routes,'pathId'),cycleRows=index(cycles.generation,'edgeId');
 const generation=index(natal.generationIntegratedBaseline?.actions,'edgeId'),control=index(natal.controlIntegratedBaseline?.actions,'edgeId');
 const sourceClauses=index(stages.sources.base?.base?.base?.reviews,'candidateId'),sufficiency=index(stages.sources.base?.base?.reviews,'candidateId'),exceptions=index(stages.sources.base?.reviews,'candidateId');
 if([retention,targets,threats,edges,nodes,routes,resources,cycleRows,generation,control,sourceClauses,sufficiency,exceptions].some(m=>!m)||!equalIds([...routes.keys()],[...resources.keys()])||!Array.isArray(cycles.endpointCycles)||!Array.isArray(cycles.unseededPressureCycles)||!Array.isArray(deps.sharedReferences))return bad('natal-inventory');
 const reviews=[];
 for(const [id,c] of candidates){
  const n=get('natalActions',id),facts=get('natalEvidence',id),s=get('sources',id),sb=get('sourceBindings',id),root=get('rootAccess',id),h=get('hypotheticalRelations',id),res=get('hypotheticalResiduals',id);
  const t=targets.get(id),r=retention.get(id),q=threats.get(id),sc=sourceClauses.get(id),sf=sufficiency.get(id),ex=exceptions.get(id);
  const bindings=index(n.bindings,'edgeId'),observations=index(facts.facts,'id'),clauses=index(sc?.clauses,'id'),residuals=index(res.residuals,'threatId');
  if(!bindings||!observations||!clauses||!residuals||!r||!t||!q||!sf||!ex||!Array.isArray(c.participants)||c.participants.length!==2||r.target!==c.target||t.target!==c.target||sc.target!==c.target||!equalIds(r.participants.map(p=>p.occurrenceId),c.participants.map(p=>'visible:'+p))||!equalIds(root.participants.map(p=>p.occurrenceId),c.participants.map(p=>'visible:'+p)))return bad('candidate-binding');
  if(n.hypotheticalTargetEffect!==null||r.retentionStatus!=='unresolved'||t.establishmentStatus!=='unresolved'||q.maintenanceStatus!=='unresolved'||root.allocation!==null||s.actualConflict!==null||s.priority!==null||sf.formationStatus!=='unresolved'||facts.formationStatus!=='unresolved'||sb.formationStatus!=='unresolved'||h.actualTransformation!==null||h.evidenceForFormation!==false||res.maintenanceStatus!=='unresolved'||res.coverageComplete!==false||stages.hypotheticalResiduals.evidenceForFormation!==false||h.assumptionId!==key('assume-transformation',id)||res.assumptionId!==h.assumptionId||[...residuals.values()].some(x=>x.actualResidual!==null||x.coverageComplete!==false))return bad('candidate-authority');
  const roles=new Map();
  const add=(edgeId,kind,ref)=>{
   if(!valid(edgeId))return;
   if(!roles.has(edgeId))roles.set(edgeId,new Map());
   roles.get(edgeId).set(key(kind,ref),{kind,ref});
  };
  for(const p of r.participants){
   for(const a of p.generating)add(a.edgeId,'participant-incoming-generation',p.occurrenceId);
   for(const a of p.controlling)add(a.edgeId,'participant-incoming-control',p.occurrenceId);
   for(const a of p.outgoing)add(a.edgeId,'participant-outgoing',p.occurrenceId);
  }
  for(const a of t.routes)add(a.edgeId,'natal-target-element-incoming',a.to);
  for(const a of q.threatBindings)for(const p of a.paths)add(p.ref,'threat-reference',a.threatId);
  for(const a of q.rescueBindings)for(const p of a.paths)add(p.ref,'rescue-reference',a.rescueId);
  if(!equalIds([...roles.keys()],[...bindings.keys()]))return bad('candidate-edge-coverage');
  const actionRefs=[];
  for(const edgeId of sort(roles.keys())){
   const b=bindings.get(edgeId),edge=edges.get(edgeId),nodeId=key('action',edgeId);
   if(b.actualEffect!==null)return bad('action-authority');
   const item={edgeId,roles:[...roles.get(edgeId).values()],status:b.status,actualEffect:null};
   if(b.status==='unmapped'){
    if(nodes.has(nodeId)||!['outside-visible-synthesis','edge-not-in-shared-inventory'].includes(b.reason))return bad('unmapped-action');
    actionRefs.push({...item,reason:b.reason});continue;
   }
   if(b.status!=='bound'||b.scope!=='natal-model-only'||!edge||b.kind!==edge.kind||edge.effective!==null||nodes.get(nodeId)?.kind!=='action'||b.compoundActionRef?.nodeId!==nodeId||b.compoundActionRef?.owner!==compound.version)return bad('action-binding');
   const g=generation.get(edgeId),k=control.get(edgeId);
   if(edge.kind==='generate'){
    const cycle=cycleRows.get(edgeId);
    if(!g||k||!cycle||g.actualSupply!==null||g.actualReception!==null||g.actualBenefit!==null||cycle.actualSupply!==null||!signedStates.includes(g.resourceState)||!signedStates.includes(g.receptionState))return bad('generation-binding');
    actionRefs.push({...item,kind:edge.kind,nodeId,modelRef:{owner:natal.generationIntegratedBaseline.version,edgeId},resourceState:g.resourceState,receptionState:g.receptionState,readiness:g.readiness,pressureRef:{owner:cycles.version,edgeId},pressureIds:[...cycle.pressureIds],cycleIds:[...cycle.cycleIds],downstreamCycleRefs:[...cycle.downstreamCycleRefs]});
   }else if(edge.kind==='control'){
    if(!k||g||k.actualControl!==null||k.actualRelief!==null||k.actualResidualInjury!==null||!signedStates.includes(k.operationState)||!signedStates.includes(k.conditionalSufficientReliefState))return bad('control-binding');
    actionRefs.push({...item,kind:edge.kind,nodeId,modelRef:{owner:natal.controlIntegratedBaseline.version,edgeId},operationState:k.operationState,conditionalSufficientReliefState:k.conditionalSufficientReliefState});
   }else return bad('action-kind');
  }
  const selected=new Set(actionRefs.filter(a=>a.status==='bound').map(a=>a.edgeId));
  const nodeIds=new Set(actionRefs.filter(a=>a.status==='bound').map(a=>a.nodeId));
  const routeRefs=[...routes.values()].filter(a=>selected.has(a.threatEdgeId)||a.requiredLegIds.some(x=>selected.has(x))).map(a=>({pathId:a.pathId,threatEdgeId:a.threatEdgeId,requiredLegIds:[...a.requiredLegIds],relation:selected.has(a.threatEdgeId)?'addresses-selected-threat':'shares-selected-leg',dependencyRef:{owner:deps.version,pathId:a.pathId},actualRelief:null}));
  const routeIds=new Set(routeRefs.map(a=>a.pathId));
  const sharedRefs=deps.sharedReferences.filter(a=>a.pathIds.some(p=>routeIds.has(p))).map(a=>({kind:a.kind,id:a.id,selectedPathIds:a.pathIds.filter(p=>routeIds.has(p)),otherPathIds:a.pathIds.filter(p=>!routeIds.has(p)),allocation:null}));
  const sourceObservations=[...observations.values()];
  if(sourceObservations.some(f=>f.candidateId!==id||f.id!==key(id,f.kind,f.subject)||f.evidenceKind!=='natal-structural-observation'||f.decisionAuthority!==false||f.effective!==null||!signedStates.includes(f.state)))return bad('observation-binding');
  if([...clauses.values()].some(a=>a.candidateId!==id||a.decisionAuthority!==false)||!Array.isArray(s.comparisons)||s.comparisons.some(a=>a.override!==null||a.clauseIds.some(x=>!clauses.has(x)))||!Array.isArray(sb.bindings)||sb.bindings.some(a=>a.status!=='consistent'||a.independentEvidence!==false||a.actualEffect!==null||!clauses.has(a.sourceClauseId)||!observations.has(a.observationId)))return bad('source-binding');
  if(sf.status!=='out-of-scope'&&(!signedStates.includes(sf.textualSufficiencyState)||sf.actualSufficiency!==null)||!Array.isArray(ex.exceptions)||ex.exceptions.some(a=>!clauses.has(a.clauseId)||a.actualException!==null||a.overridesOriginalRule!==false||!signedStates.includes(a.applicabilityState)))return bad('source-policy');
  const competingIds=sort(competition.conflicts.filter(x=>x.candidateIds.includes(id)).flatMap(x=>x.candidateIds.filter(x=>x!==id)));
  if(!equalIds(competingIds,sort(h.competingCandidateIds)))return bad('competition-replay');
  const sourceReview={clauseRefs:[...clauses.values()].map(a=>({clauseId:a.id,sourceId:a.sourceId,kind:a.kind,predicateState:a.predicateState})),textualSufficiencyState:sf.textualSufficiencyState??'unresolved',textualMismatch:sf.textualMismatch??null,comparisons:s.comparisons.map(a=>({id:a.id,relation:a.relation,clauseIds:[...a.clauseIds]})),exceptionRefs:ex.exceptions.map(a=>({clauseId:a.clauseId,applicabilityState:a.applicabilityState,openIds:a.open.map(p=>p.id)})),observationBindings:sb.bindings.map(a=>({clauseId:a.sourceClauseId,observationId:a.observationId,independentEvidence:false})),formationState:'unresolved'};
  const counterfactual={assumptionId:h.assumptionId,relationRef:{owner:stages.hypotheticalRelations.version,candidateId:id},residualRef:{owner:stages.hypotheticalResiduals.version,candidateId:id},threatIds:[...residuals.keys()],evidenceForFormation:false,actualEffect:null};
  const obligations=[
   ['source-applicability',['sources','sourceBindings']],
   ['competition-resolution',['natalEvidence','sources']],
   ['participant-disposition-and-retention',['rootAccess','natalActions']],
   ['target-establishment',['natalEvidence','natalActions']],
   ['effective-action-and-relief',['natalActions']],
   ['conditional-maintenance',['hypotheticalRelations','hypotheticalResiduals']]
  ].map(([kind,names])=>open(key(id,kind),kind,names.map(owner=>({owner,version:stages[owner].version,candidateId:id}))));
  reviews.push({candidateId:id,target:c.target,competingIds,sourceReview,observations:{supportedIds:sourceObservations.filter(f=>f.state==='supported').map(f=>f.id),opposedIds:sourceObservations.filter(f=>f.state==='opposed').map(f=>f.id),conflictingIds:sourceObservations.filter(f=>f.state==='conflicting').map(f=>f.id),unresolvedIds:sourceObservations.filter(f=>f.state==='unresolved').map(f=>f.id),scope:'observations-not-formation-verdicts'},actionRefs,routeRefs,sharedRefs,endpointCycleIds:cycles.endpointCycles.filter(c=>c.actionNodeIds.some(x=>nodeIds.has(x))).map(c=>c.id),counterfactual,obligations,formationStatus:'unresolved',maintenanceStatus:'unresolved',actualTransformation:null,decisionAuthority:false,coverageComplete:false});
 }
 return {...base,status:expected,completeHour:complete,reviews,limitations:['references-not-independent-corroboration','source-reading-not-formation','natal-target-not-hypothetical-target','counterfactual-not-formation-evidence','review-obligations-not-universal-necessity','no-classification']};
}
