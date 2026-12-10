const required=s=>s==='required-effective'||s==='required-ineffective';
// Preserve opposing observations even when all optional details are omitted.
function opposingObservations(e){
 const rows=new Map();
 for(const s of e?.sources??[])for(const c of s.conditions){
 if(c.observation?.truth!==false)continue;
 const prior=rows.get(c.condition);
 if(prior&&JSON.stringify(prior.observation)!==JSON.stringify(c.observation))throw Error('brief opposing observation mismatch');
 const row=prior??{condition:c.condition,observation:c.observation,sources:[],actualCondition:null};
 const source={type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId};
 if(!row.sources.some(x=>JSON.stringify(x)===JSON.stringify(source)))row.sources.push(source);
 rows.set(c.condition,row);
 }
 for(const c of e?.observations??[])if(c.observation?.truth===false&&!rows.has(c.condition))throw Error('brief opposing observation source missing');
 return [...rows.values()];
}
// This is a deliberately lossy explanation projection, not the V60-3
// restoration format. All logical variables and clauses remain present.
export function buildFormationExplanationBrief(decision,priority,context,{maxDetailRoutes=8}={}){
 if(!Number.isInteger(maxDetailRoutes)||maxDetailRoutes<0||maxDetailRoutes>32)throw Error('brief detail budget mismatch');
 const {candidate,actors=[],supply=null,joint=null,nativeFrontier=null,selectedFrontier=null}=context;
 const summary={candidateId:decision.candidateId,state:decision.state,modeled:decision.evaluation?.modeled??null,actualFormation:null,actualOutcome:null,assumptions:decision.assumptions,target:decision.target,activeLayers:decision.activeLayers,missingLayers:decision.missingLayers,completeHour:decision.completeHour,selection:context.selection??null};
 const limitations=['conditional-model-not-actual-saju-outcome','no-empirical-efficacy-or-future-event-prediction','candidate-explicitly-selected-not-preferred','logical-counts-not-probabilities','grounded-structure-not-effective-action','selected-objectives-not-school-adequacy','priority-is-explanation-order-not-force','unavailable-or-omitted-details-not-negative-evidence','reference-validation-not-semantic-validation','supply-hypotheses-separate-from-explicit-assumptions'];
 const refs=[],add=(id,kind,path,required=false)=>refs.push({id,kind,path,required});
 add('scope','limitation',['summary'],true);add('limits','limitation',['limitations'],true);
 const coverage={scope:decision.certificate?.scopeComplete?'complete':decision.state,selection:context.selection?'explicit':'not-selected',details:'priority-ordered-route-cap',maxDetailRoutes,totalRoutes:decision.formula?.variables.length??0,detailedRoutes:0,omittedDetailRoutes:0,unavailableDetailRoutes:0,withheldScopeRoutes:0,opposingObservationCount:0};
 if(!decision.formula||!decision.certificate?.scopeComplete||!priority){
 // Do not leak partial structure as a complete inference. Native scope
 // state and caller assumptions are retained in the summary.
 coverage.withheldScopeRoutes=coverage.totalRoutes;
 return {summary,coverage,limitations,references:refs,analysis:null,selectionAuthority:false,empiricallyValidated:false,actualFormation:null};
 }
 if(!candidate||candidate.candidateId!==decision.candidateId)throw Error('brief candidate mismatch');
 const routes=new Map(candidate.routes.map(r=>[r.id,r])),alias=new Map(decision.formula.variables.map((id,i)=>[id,'R'+(i+1)]));
 const ref=id=>{const v=alias.get(id);if(!v)throw Error('brief route reference missing');return v;};
 const literal=l=>({routeRef:ref(l.routeId),effective:l.effective});
 const detailed=new Map(decision.routeEvidence.map(r=>[r.routeId,r])),supplyRoutes=new Map((supply?.routes??[]).map(r=>[r.routeId,r]));
 const ordered=priority.groups.flatMap(g=>g.routeIds),byPriority=new Map(priority.rows.map(r=>[r.routeId,r]));
 if(ordered.length!==alias.size||new Set(ordered).size!==alias.size||ordered.some(id=>!alias.has(id)||!byPriority.has(id)||!routes.has(id)))throw Error('brief route partition mismatch');
 const detailIds=new Set(ordered.filter(id=>detailed.has(id)).slice(0,maxDetailRoutes));
 const shortQuery=q=>q?{queried:q.queried,onePolarityDecisive:q.onePolarityDecisive,bothPolaritiesDecisive:q.bothPolaritiesDecisive,adaptiveFirst:q.adaptiveFirst,adaptiveSecondOf:q.adaptiveSecondOf.map(x=>({firstRouteRef:ref(x.firstRouteId),firstEffective:x.firstEffective})),countDifference:q.countDifference,ifEffective:q.ifEffective?.state??null,ifIneffective:q.ifIneffective?.state??null}:null;
 const rows=ordered.map((id,i)=>{
 const r=routes.get(id),p=byPriority.get(id),e=detailed.get(id),s=supplyRoutes.get(id),detailState=!e?'unavailable':detailIds.has(id)?'included':'omitted';
 const detail=detailState==='included'?{sources:e.sources.map(x=>({type:x.type,ruleId:x.ruleId,witnessId:x.witnessId,alternativeId:x.alternativeId,state:x.state,grounded:x.grounded,conditions:x.conditions,edges:x.edges,actualEffect:null})),observations:e.observations,conditionalTargetObserved:e.conditionalTargetObserved,conditionalCommandVariantIds:e.conditionalCommandVariantIds,actualEffect:null}:null;
 const opposedObservations=opposingObservations(e);
 const row={ref:ref(id),routeId:id,kind:r.kind,ruleId:r.ruleId,roles:r.roles,grounded:r.grounded,threatRefs:r.threatRouteIds.map(ref),priority:p.priority,reasons:p.reasons,explicitAssumption:p.explicitAssumption,nativeRequirement:p.nativeRequirement,selectedRequirement:p.selectedRequirement,nativeQuery:shortQuery(p.nativeQuery),selectedQuery:shortQuery(p.selectedQuery),literals:p.literals.map(l=>({effective:l.effective,classification:l.classification,mandatoryForSatisfaction:l.mandatoryForSatisfaction,decisiveBlock:l.decisiveBlock,evidenceState:l.evidenceState,unobservedConditionIds:l.unobservedConditionIds,opposedObservationIds:l.opposedObservationIds})),oppositeObjectiveLiteralObserved:p.oppositeObjectiveLiteralObserved,restrictionContacts:p.restrictionContacts.map(x=>({otherRouteRef:ref(x.otherRouteId),exactRescue:x.exactRescue,actualConflict:null})),supply:s?{rooted:s.rooted,allVisible:s.allVisible,singleRootCuts:s.singleRootCuts,actualSupply:null}:null,opposedObservations,detailState,detail,actualEffect:null};
 // A mandatory reference can be acknowledged in a conditional claim
 // without asserting that the route is actually effective.
 add(row.ref,'conditional',['analysis','routes',i],p.explicitAssumption!==null||required(p.nativeRequirement)||p.reasons.includes('selected-necessity'));
 if(opposedObservations.length)add('O'+ref(id).slice(1),'structural',['analysis','routes',i,'opposedObservations'],true);
 return row;
 });
 coverage.opposingObservationCount=rows.reduce((n,r)=>n+r.opposedObservations.length,0);
 coverage.detailedRoutes=rows.filter(r=>r.detailState==='included').length;coverage.omittedDetailRoutes=rows.filter(r=>r.detailState==='omitted').length;coverage.unavailableDetailRoutes=rows.filter(r=>r.detailState==='unavailable').length;
 const neededActors=new Set(rows.flatMap(r=>Object.values(r.roles))),actorRows=actors.filter(a=>neededActors.has(a.id)).map(a=>({id:a.id,stem:a.stem,position:a.position??null,layer:a.layer,tenGod:a.tenGod,scope:a.scope,transitLayer:a.transitLayer??null}));
 const queryPlan=f=>f?{resolution:f.resolution,minimumGuaranteedQueries:f.minimumGuaranteedQueries,complete:f.complete,root:f.root,guarantees:f.queries.filter(q=>q.bothPolaritiesDecisive||q.secondStep?.guaranteesDecision).map(q=>({firstRouteRef:ref(q.routeId),ifEffective:q.ifEffective?.state??null,ifIneffective:q.ifIneffective?.state??null,secondStep:q.secondStep?.guaranteesDecision?{ifEffective:q.secondStep.ifEffective.state==='query'?ref(q.secondStep.ifEffective.routeId):null,ifIneffective:q.secondStep.ifIneffective.state==='query'?ref(q.secondStep.ifIneffective.routeId):null}:null}))}:null;
 const native={supportRefs:decision.formula.supports.map(ref),threats:decision.formula.threats.map(t=>({threatRef:ref(t.threatId),rescueRefs:t.rescueIds.map(ref)})),support:decision.evaluation.support,clauses:decision.certificate.clauses.map(x=>({clauseId:x.id==='support'?'support':ref(x.id),state:x.state,satisfyChoices:x.satisfyChoices.map(literal),blockAssignments:x.blockAssignments.map(literal)})),satisfaction:{possible:decision.certificate.satisfaction.possible,minAdditionalAssignments:decision.certificate.satisfaction.minAdditionalAssignments,certificateCount:decision.certificate.satisfaction.certificateCount},blocking:{possible:decision.certificate.blocking.possible,minAdditionalAssignments:decision.certificate.blocking.minAdditionalAssignments},queryPlan:queryPlan(nativeFrontier),actualFormation:null};
 const selected=joint?{state:joint.state,objectives:joint.objectives.map(o=>({id:o.id,reference:o.reference,clauses:o.clauses.map(c=>c.map(t=>t.map(literal)))})),baseline:joint.baseline,jointCounts:joint.joint.counts,minimalConflicts:joint.minimalConflicts,conflictSearchComplete:joint.conflictSearchComplete,roleConflicts:joint.roleConflicts,jointUnderFixedMangpaiRoles:joint.jointUnderFixedMangpaiRoles,queryPlan:queryPlan(selectedFrontier),actualFormation:null}:null;
 const supplySummary=supply?{agreement:supply.comparison.agreement,scenarios:supply.comparison.scenarios.map(x=>({id:x.id,state:x.state,modeled:x.modeled,assumptions:x.assumptions.map(literal),actualFormation:null})),actualFormation:null}:null;
 const analysis={candidate:{candidateId:candidate.candidateId,family:candidate.family??null,kind:candidate.kind??null},actors:actorRows,missingActorIds:[...neededActors].filter(id=>!actorRows.some(a=>a.id===id)),native,selected,supply:supplySummary,routes:rows,invariantComplete:priority.invariantComplete,actualFormation:null};
 add('native','judgment',['analysis','native'],true);
 if(selected)add('selected','conditional',['analysis','selected'],true);
 if(supplySummary)add('supply','conditional',['analysis','supply']);
 if(actorRows.length)add('actors','structural',['analysis','actors']);
 add('coverage','limitation',['coverage'],true);
 return {summary,coverage,limitations,references:refs,analysis,selectionAuthority:false,empiricallyValidated:false,actualFormation:null};
}
