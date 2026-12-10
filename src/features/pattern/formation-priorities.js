const required=s=>s==='required-effective'||s==='required-ineffective';
const keys=['jointSatisfied','formationWithoutObjectives','formationBlocked','formationUnmodeled'];
const unique=xs=>[...new Set(xs)];
const priorityOrder=['explicit-assumption','native-necessity','native-decision-query','selected-necessity','selected-decision-query','native-branch-sensitive','selected-branch-sensitive','review-context','remaining-context'];
const summarizeFrontier=f=>f?{resolution:f.resolution,minimumGuaranteedQueries:f.minimumGuaranteedQueries,complete:f.complete,root:f.root}:null;
function indexQueries(frontier){
 const queries=new Map((frontier?.queries??[]).map(q=>[q.routeId,q])),seconds=new Map();
 for(const q of queries.values()){
 if(!q.secondStep?.guaranteesDecision)continue;
 for(const [effective,b] of [[true,q.secondStep.ifEffective],[false,q.secondStep.ifIneffective]])if(b.state==='query'){
 const rows=seconds.get(b.routeId)??[];rows.push({firstRouteId:q.routeId,firstEffective:effective});seconds.set(b.routeId,rows);
 }
 }
 return id=>{
 const q=queries.get(id),secondOf=seconds.get(id)??[];
 // A difference of marginal outcome counts is a sufficient witness of
 // sensitivity, not a necessary one for a nonmonotone joint objective.
 const countDifference=q?.ifEffective&&q?.ifIneffective?keys.some(k=>q.ifEffective.counts[k]!==q.ifIneffective.counts[k]):null;
 return {queried:Boolean(q),onePolarityDecisive:q?.onePolarityDecisive??false,bothPolaritiesDecisive:q?.bothPolaritiesDecisive??false,adaptiveFirst:q?.secondStep?.guaranteesDecision??false,adaptiveSecondOf:secondOf,countDifference,ifEffective:q?.ifEffective??null,ifIneffective:q?.ifIneffective??null};
 };
}
const decisionQuery=q=>q.onePolarityDecisive||q.bothPolaritiesDecisive||q.adaptiveFirst||q.adaptiveSecondOf.length>0;
export function reviewFormationPriorities(decision,candidate,interaction,invariants,nativeFrontier,selectedFrontier=null,joint=null){
 const vars=decision.formula.variables,byRoute=new Map(candidate.routes.map(r=>[r.id,r])),byInv=new Map(invariants.routes.map(r=>[r.routeId,r]));
 if(byRoute.size!==vars.length||vars.some(id=>!byRoute.has(id)||!byInv.has(id)))throw Error('priority route scope mismatch');
 const nquery=indexQueries(nativeFrontier),squery=indexQueries(selectedFrontier);
 const litIndex=new Map();
 for(const [classification,rows] of [['critical',decision.critical],['alternative',decision.alternative]])for(const l of rows){const rs=litIndex.get(l.routeId)??[];rs.push({classification,effective:l.effective,mandatoryForSatisfaction:l.mandatoryForSatisfaction,decisiveBlock:l.decisiveBlock,satisfactionClauses:l.satisfactionClauses,blockingClauses:l.blockingClauses,evidenceState:l.evidenceState,unobservedConditionIds:l.unobservedConditionIds,opposedObservationIds:l.opposedObservationIds});litIndex.set(l.routeId,rs);}
 const objectiveRefs=new Map();
 for(const o of joint?.objectives??[])for(const [clauseIndex,clause] of o.clauses.entries())for(const [termIndex,term] of clause.entries())for(const l of term){
 const refs=objectiveRefs.get(l.routeId)??[];refs.push({objectiveId:o.id,clauseIndex,termIndex,effective:l.effective});objectiveRefs.set(l.routeId,refs);
 }
 const contactPairs=(interaction?.interactions??[]).filter(p=>Boolean(p.leftContacts.length||p.rightContacts.length));
 const conflicts=(joint?.minimalConflicts??[]).map(ids=>({objectiveIds:ids,actualConflict:null}));
 const rows=vars.map(routeId=>{
 const r=byRoute.get(routeId),inv=byInv.get(routeId),native=nquery(routeId),selected=selectedFrontier?squery(routeId):null,literals=litIndex.get(routeId)??[],objectives=objectiveRefs.get(routeId)??[];
 const contacts=contactPairs.filter(p=>p.leftRouteId===routeId||p.rightRouteId===routeId).map(p=>({otherRouteId:p.leftRouteId===routeId?p.rightRouteId:p.leftRouteId,exactRescue:p.exactRescue,actualConflict:null}));
 const opposed=objectives.some(a=>objectives.some(b=>a.objectiveId!==b.objectiveId&&a.effective!==b.effective));
 const unresolvedEvidence=literals.some(l=>l.unobservedConditionIds.length||l.opposedObservationIds.length);
 const reasons=[];
 if(inv.explicitAssumption!==null)reasons.push('explicit-assumption');
 if(required(inv.baseline.state))reasons.push('native-necessity');
 if(decisionQuery(native))reasons.push('native-decision-query');
 if(inv.selectionIntroducedInvariant)reasons.push('selected-necessity');
 if(selected&&decisionQuery(selected))reasons.push('selected-decision-query');
 if(native.countDifference===true)reasons.push('native-branch-sensitive');
 if(selected?.countDifference===true)reasons.push('selected-branch-sensitive');
 if(contacts.length||opposed||unresolvedEvidence||objectives.length||literals.length||native.queried&&native.countDifference===null||selected?.queried&&selected.countDifference===null||inv.commonState==='budget-exceeded')reasons.push('review-context');
 const priority=priorityOrder.find(k=>reasons.includes(k))??'remaining-context';
 return {routeId,kind:r.kind,grounded:r.grounded,roles:r.roles,threatRouteIds:r.threatRouteIds,priority,reasons,explicitAssumption:inv.explicitAssumption,nativeRequirement:inv.baseline.state,selectedRequirement:selectedFrontier?inv.commonState:null,nativeQuery:native,selectedQuery:selected,literals,objectiveRefs:objectives,oppositeObjectiveLiteralObserved:opposed,restrictionContacts:contacts,actualEffect:null};
 });
 const groups=priorityOrder.map(priority=>({priority,routeIds:rows.filter(r=>r.priority===priority).map(r=>r.routeId)}));
 const flat=groups.flatMap(g=>g.routeIds);if(flat.length!==vars.length||new Set(flat).size!==vars.length)throw Error('priority partition mismatch');
 return {nativeState:decision.state,nativeFrontier:summarizeFrontier(nativeFrontier),selectedFrontier:summarizeFrontier(selectedFrontier),selectedJointState:joint?.state??null,minimalObjectiveConflicts:conflicts,conflictSearchComplete:joint?.conflictSearchComplete??null,fixedRoleConflicts:joint?.roleConflicts??[],invariantComplete:invariants.complete,groups,rows,actualPriority:null,actualFormation:null};
}
