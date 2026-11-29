// Final descriptive projection of existing selection scenarios. A shared
// element is not agreement about usefulness, and absence is not opposition.
const key=(id,direction)=>JSON.stringify([id,direction]);
const elements=['wood','fire','earth','metal','water'];
const unique=xs=>new Set(xs).size===xs.length;
export function projectSynthesisInterpretation(s,selection,patternView){
 const base={version:'synthesis-conditional-interpretation-v1',completeHour:s.completeHour,
  selectionAuthority:false,selectedMethod:null,usefulElement:null,favorableElements:null,unfavorableElements:null,methodOrder:null};
 const empty=status=>({...base,status,methods:null,strengthComparison:null,scenarios:[]});
 if(!['diagnostic','partial'].includes(s.status))return empty(s.status);
 if(selection.status!=='abstained'||selection.selectionAuthority!==false||selection.selectedElement!==null||
  selection.selectedMethod!==null||patternView?.selectionAuthority!==false||
  !['conditional','partial'].includes(patternView.status)||patternView.completeHour!==s.completeHour||
  patternView.selectedPattern!==null)return empty('invalid-evidence');
 const active=s.candidates.filter(c=>c.status!=='out-of-scope');
 const ids=active.map(c=>c.candidateId),byId=new Map(patternView.candidates.map(c=>[c.candidateId,c]));
 const priority=new Map(s.priorityReview.candidates.map(c=>[c.candidateId,c]));
 if(!unique(ids)||byId.size!==patternView.candidates.length||priority.size!==s.priorityReview.candidates.length||
  ids.some(id=>!byId.has(id)||!priority.has(id)))return empty('invalid-evidence');
 const directions=s.balance.branches.length?s.balance.branches.map(b=>b.assumedDirection):[null];
 const expected=new Set(ids.flatMap(id=>directions.map(d=>key(id,d))));
 const actual=selection.scenarios.map(q=>key(q.candidateId,q.assumedDirection));
 if(!unique(actual)||actual.length!==expected.size||actual.some(k=>!expected.has(k)))return empty('invalid-evidence');
 const scenarios=[];
 for(const q of selection.scenarios){
  const pattern=byId.get(q.candidateId),p=priority.get(q.candidateId);
  if(q.family!==pattern.family||q.methodOrder!==null||q.selectedElement!==null||
   q.rows.length!==elements.length||!unique(q.rows.map(r=>r.element))||
   q.rows.some(r=>!elements.includes(r.element)||r.selected!==null))return empty('invalid-evidence');
  const rows=q.rows.map(r=>{
   const contexts=[];
   const add=(method,role,refs)=>{if(refs.length)contexts.push({method,role,refs});};
   add('pattern','anchor-not-useful-element',r.pattern.anchorIds);
   add('pattern','route-participant',r.pattern.participantRoles.map(x=>({...x})));
   if(r.balance.membership==='candidate')add('balance','direction-dependent-candidate',[q.assumedDirection]);
   add('climate','baseline-element-membership',r.climate.baselineGroupIds);
   add('climate','conditional-alternative-membership',r.climate.conditionalAlternativeIds);
   add('climate','exact-stem-participant',r.climate.exactParticipantIds);
   add('mediation','mediator-requirement',r.mediation.pairRefs.map(x=>({...x})));
   add('remedy','remedy-requirement',r.remedy.motifIds);
   return {element:r.element,contexts,balanceMembership:r.balance.membership,
    crossMethodContext:new Set(contexts.map(c=>c.method)).size>1?'shared-element-not-agreement':'no-shared-element-established',
    usefulnessConfirmed:null};
  });
  scenarios.push({candidateId:q.candidateId,family:q.family,assumedDirection:q.assumedDirection,
   patternInterpretationStatus:pattern.status,jointPlanStatus:q.jointPlanStatus,
   elements:rows,possibleSupplyContacts:p.contacts.map(c=>({ruleId:c.ruleId,witnessId:c.witnessId,
    occurrenceId:c.climateOccurrenceId,scope:c.scope,anchorId:c.anchorId??null,edgeKind:c.edgeKind,
    from:c.from,to:c.to,baselineGroupIds:[...c.baselineGroupIds],conditionalAlternativeIds:[...c.conditionalAlternativeIds],interferenceConfirmed:null})),
   priorityClauseIds:[...p.clauseIds],reviewObligations:[...q.reviewObligations],
   reviewDependencies:s.priorityReview.reviewDependencies.filter(d=>d.candidateId===q.candidateId).map(d=>({...d,resolved:null})),
   selectedElement:null,precedenceConfirmed:null});
 }
 // Keep chart-level method evidence available even without a pattern
 // candidate. Do not manufacture a pattern scenario in that case.
 const methods={
  pattern:{status:patternView.status,familyHypothesis:patternView.familyHypothesis,candidateIds:ids},
  balance:{status:s.balance.status,branches:s.balance.branches.map(b=>({assumedDirection:b.assumedDirection,candidateElements:[...new Set(b.candidates.map(c=>c.element))]}))},
  climate:{status:s.climate.status,baselineGroups:s.climate.groups.map(g=>({id:g.id,stems:[...g.stems]})),
   alternatives:s.climate.alternatives.map(g=>({id:g.id,when:g.when,stems:[...g.stems],conditionResolved:false}))},
  mediation:{status:s.supplementaryMethods.mediation.status,pairs:s.supplementaryMethods.mediation.pairs.map(p=>({from:p.from,to:p.to,via:p.via,routeCount:p.routeCount}))},
  remedy:{status:s.supplementaryMethods.remedy.status,motifs:s.supplementaryMethods.remedy.motifs.map(m=>({id:m.id,remedyElement:m.remedyElement,observedRemedyCount:m.remedies.length}))}
 };
 return {...base,status:s.completeHour?'conditional':'partial',methods,
  strengthComparison:{balanceDirection:s.balance.direction,patternDirection:s.balance.patternDirection,state:s.balance.directionComparison,confirmedDirection:null},
  scenarios,limitations:['no-method-vote','shared-element-is-not-agreement','outside-candidate-is-not-opposition','exact-climate-stem-not-element-substitution','priority-review-not-precedence','contact-not-confirmed-interference','no-final-selection']};
}
