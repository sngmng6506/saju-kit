// Evidence index only: conditions are scoped questions, not Boolean facts.
// Matching labels across candidates/routes does not establish common efficacy.
export const INTERPRETATION_CONDITION_REVIEW_VERSION='interpretation-condition-review-v1-preview';
const S='/modules/interpretationScenarios',H='/modules/hypothesisSynthesis',T='/modules/temporalMethodSynthesis';
const copy=structuredClone,uniq=xs=>[...new Set(xs)],key=JSON.stringify;
const consequence=kind=>({support:'formation-support-review',damage:'breakage-pressure-review',rescue:'bound-threat-recovery-review',regulation:'regulation-review',exception:'exception-review'}[kind]??'conditional-route-review');
const resolve=(r,p)=>p?.split('/').slice(1).reduce((x,k)=>x?.[k],r);
function natalConditions(result,h,v,vi,hi){
 const n=resolve(result,v.conditionPointer),rows=[],routes=[],threats=[];
 if(n&&n.candidateId!==v.candidateId)throw Error('condition candidate mismatch');
 const add=(id,origin,sourcePointer,metadata={})=>{
  const i=rows.length;
  rows.push({id,origin,sourcePointer,state:'unresolved',...metadata,actualSatisfied:null});return i;
 };
 (n?.scopeObligations??[]).forEach((o,i)=>add(o.id,'formation-scope',v.conditionPointer+'/scopeObligations/'+i,{nativeStatus:o.status}));
 (n?.additionalRequirements??[]).forEach((id,i)=>add(id,'special-requirement',v.conditionPointer+'/additionalRequirements/'+i));
 const route=(r,kind,pointer,threatPointer=null)=>{
  const indices=[];
  for(const [field,origin] of [['requiredConditions','route-required'],['unresolvedConditions','route-unresolved']]){
   (r[field]??[]).forEach((id,i)=>indices.push(add(id,origin,pointer+'/'+field+'/'+i,{ruleId:r.ruleId,witnessId:r.witnessId,routeKind:kind})));
  }
  const idx=routes.length;
  routes.push({ruleId:r.ruleId,witnessId:r.witnessId,kind,sourcePointer:pointer,screen:r.screen,hypothesis:r.hypothesis,conditionIndices:indices,threatPointer,conditionalConsequence:consequence(kind),conditionsSufficient:null,actualEffect:null});
  return idx;
 };
 for(const k of ['support','damage','regulation','exceptions']) (n?.[k]??[]).forEach((r,i)=>route(r,k==='exceptions'?'exception':k,v.conditionPointer+'/'+k+'/'+i));
 (n?.rescue??[]).forEach((t,i)=>{
  const p=v.conditionPointer+'/rescue/'+i;
  const threatRouteIndices=routes.flatMap((r,j)=>r.kind==='damage'&&r.ruleId===t.threat.ruleId&&r.witnessId===t.threat.witnessId?[j]:[]);
  const alternativeRouteIndices=t.alternatives.map((r,j)=>route(r,'rescue',p+'/alternatives/'+j,p+'/threat'));
  threats.push({sourcePointer:p,threatRouteIndices,alternativeRouteIndices,coverage:t.coverage,actualRescue:null});
 });
 return {hypothesisId:h.id,candidateId:v.candidateId,kind:h.kind,sourcePointer:S+'/hypotheses/'+hi+'/variants/'+vi,nativeConditionPointer:v.conditionPointer,
  coverage:n?'native-condition-inventory':'unavailable',conditions:rows,routes,threats,decisionBlockersPointer:n?.decisionBlockers?v.conditionPointer+'/decisionBlockers':null,actualFormation:null};
}
// Same label only grouped within the same role/scope/rule namespace. A common
// question is not a shared cause. Missing inventory never means false.
function comparisons(variants){
 const groups=new Map();
 variants.forEach((v,vi)=>v.conditions.forEach((c,ci)=>{
  const scope=c.origin==='formation-scope'?(v.kind==='ordinary'?'ordinary-scope':v.hypothesisId):c.origin==='special-requirement'?v.hypothesisId:'route-rule';
  const k=key([scope,c.origin,c.routeKind??null,c.ruleId??null,c.id]);
  if(!groups.has(k))groups.set(k,{id:c.id,scope,origin:c.origin,routeKind:c.routeKind??null,ruleId:c.ruleId??null,references:[]});
  groups.get(k).references.push({variantIndex:vi,conditionIndex:ci});
 }));
 return [...groups.values()].map(g=>{
  const present=uniq(g.references.map(r=>r.variantIndex)),hypotheses=uniq(present.map(i=>variants[i].hypothesisId));
  return {...g,hypothesisIds:hypotheses,variantIndices:present,unrepresentedVariantIndices:variants.flatMap((_,i)=>present.includes(i)?[]:[i]),
   coverage:present.length===variants.length?'shared-question-all-retained-variants':g.scope==='ordinary-scope'&&variants.every((v,i)=>v.kind!=='ordinary'||present.includes(i))?'shared-question-all-ordinary-variants':hypotheses.length===1?'hypothesis-local-question':'subset-question',
   actualDiscrimination:null};
 });
}
function directionRows(rows,prefix){
 return (rows??[]).flatMap((r,i)=>r.commonDirection||r.crossTensions?.length||r.withinHypothesisTensions?.length||r.state==='variant-dependent'?[{element:r.element,arrivalId:r.id??null,transitLayer:r.transitLayer??null,state:r.state,commonDirection:r.commonDirection,
  sourcePointer:prefix+'/'+i,actualFavorability:null}]:[]);
}
function methodQuestions(result,s,i){
 const m=resolve(result,s.nativeMethodPointer);
 if(m&&(m.assumedDirection!==s.assumedDirection))throw Error('method assumption mismatch');
 return {scenarioId:s.id,candidateId:s.candidateId,assumedDirection:s.assumedDirection,sourcePointer:S+'/scenarios/'+i,
  obligations:s.reviewObligations.map((id,j)=>({id,sourcePointer:S+'/scenarios/'+i+'/reviewObligations/'+j,actualSatisfied:null})),
  nativeMethodPointer:s.nativeMethodPointer,actualOutcome:null};
}
function balanceDifferences(result,scenarios){
 const byCandidate=new Map();
 scenarios.forEach(s=>{if(!byCandidate.has(s.candidateId))byCandidate.set(s.candidateId,[]);byCandidate.get(s.candidateId).push(s);});
 return [...byCandidate].flatMap(([candidateId,ss])=>{
  const a=ss.find(s=>s.assumedDirection==='strong'),b=ss.find(s=>s.assumedDirection==='weak');
  if(!a?.nativeMethodPointer||!b?.nativeMethodPointer)return [];
  const am=resolve(result,a.nativeMethodPointer),bm=resolve(result,b.nativeMethodPointer);
  return am.elements.flatMap((e,i)=>{
   const j=bm.elements.findIndex(x=>x.element===e.element),f=bm.elements[j];
   return f&&e.balanceMembership!==f.balanceMembership?[{candidateId,element:e.element,strongMembership:e.balanceMembership,weakMembership:f.balanceMembership,
    strongPointer:a.nativeMethodPointer+'/elements/'+i,weakPointer:b.nativeMethodPointer+'/elements/'+j,actualDirection:null}]:[];
  });
 });
}
function frameReview(result,frame,i,variants,hf,tf){
 if(JSON.stringify(frame.target)!==JSON.stringify(hf?.target)||tf&&JSON.stringify(frame.target)!==JSON.stringify(tf.target))throw Error('condition frame mismatch');
 const methodRoutes=tf?.routeReviews??[];
 const native=variants.map((v,vi)=>{
  const hIndex=hf.candidateRoutes.findIndex(r=>r.candidateId===v.candidateId&&r.hypothesisId===v.hypothesisId),h=hf.candidateRoutes[hIndex],hp=H+'/frames/'+i+'/candidateRoutes/'+hIndex;
  if(v.kind==='special'){
   const s=h?.specialReview;
   const rows=(s?.conditionReviews??[]).flatMap((c,j)=>{
    const conditionIndices=v.conditions.flatMap((b,k)=>b.origin==='formation-scope'&&b.id===c.id?[k]:[]);
    if(!conditionIndices.length)return [];
    return [{conditionId:c.id,conditionIndices,state:c.state,sourcePointer:hp+'/specialReview/conditionReviews/'+j,evidencePointers:copy(c.sourcePointers),arrivalIds:copy(c.arrivalIds),actualSatisfied:null}];
   });
   return {variantIndex:vi,coverage:h?.status??'unavailable',sourcePointer:h?hp:null,ordinaryRoutes:[],specialConditions:rows,actualTransition:null};
  }
  const c=resolve(result,v.sourcePointer),nativeCandidateId=result.modules.parallelFormationReview.candidates.find(x=>x.id===c.candidateId)?.nativeCandidateId;
  const matches=methodRoutes.flatMap((r,j)=>{
   if(r.candidateId!==nativeCandidateId)return [];
   const raw=resolve(result,r.sourcePointer),e=raw?.evidence;
   if(!e||e.candidateId!==nativeCandidateId||e.ruleId!==r.ruleId)throw Error('temporal condition route mismatch');
   const existing=r.routeType==='existing-contact';
   const exactRouteIndices=existing?v.routes.flatMap((n,k)=>n.ruleId===e.ruleId&&n.witnessId===e.witnessId&&n.kind===r.kind?[k]:[]):[];
   const conditionReviews=(e.conditions??[]).map((id,k)=>{
    const refs=v.conditions.flatMap((b,l)=>b.id===id&&b.ruleId===r.ruleId&&b.routeKind===r.kind&&(existing?b.witnessId===e.witnessId:true)?[l]:[]);
    return {id,sourcePointer:r.sourcePointer+'/evidence/conditions/'+k,natalConditionIndices:refs,binding:refs.length?(existing?'same-native-witness-condition':'same-rule-question-new-witness'):'temporal-question-only',actualSatisfied:null};
   });
   return [{kind:r.kind,ruleId:r.ruleId,witnessId:e.witnessId,routeType:r.routeType,sourcePointer:r.sourcePointer,methodRoutePointer:T+'/frames/'+i+'/routeReviews/'+j,
    requiredTransitLayers:copy(r.requiredTransitLayers),arrivalIds:r.links.map(l=>l.arrivalId),exactNatalRouteIndices:exactRouteIndices,conditionReviews,conditionalConsequence:consequence(r.kind),conditionsSufficient:null,actualEffect:null}];
  });
  return {variantIndex:vi,coverage:h?.status??'unavailable',sourcePointer:h?hp:null,ordinaryRoutes:matches,specialConditions:[],actualTransition:null};
 });
 return {target:copy(frame.target),sourcePointer:S+'/frames/'+i,variants:native,directionalReviews:directionRows(hf.arrivals,H+'/frames/'+i+'/arrivals'),actualImpact:null};
}
export function projectInterpretationConditionReview(result){
 const s=result.modules.interpretationScenarios,h=result.modules.hypothesisSynthesis,t=result.modules.temporalMethodSynthesis;
 const base={version:INTERPRETATION_CONDITION_REVIEW_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,selectedConditionId:null,
  limitations:['condition-label-not-validated-predicate','explicit-required-and-unresolved-conditions-not-negations','same-rule-new-witness-not-same-natal-witness','unrepresented-not-false','common-direction-not-common-effect','conditional-balance-membership-not-strength-decision','special-obligation-contacts-not-satisfaction','exact-required-layer-sets-not-independent-effects','no-probability-or-counterfactual-effect']};
 const empty=status=>({...base,status,variants:[],questionComparisons:[],methodQuestions:[],balanceDifferences:[],natalDirectionalReviews:[],sharedOrdinaryMethodPointer:null,frames:[]});
 if(s?.status!=='diagnostic')return empty(s?.status??'unavailable');
 const variants=s.hypotheses.flatMap((g,i)=>g.variants.map((v,j)=>natalConditions(result,g,v,j,i)));
 return {...base,status:'diagnostic',variants,questionComparisons:comparisons(variants),methodQuestions:s.scenarios.map((q,i)=>methodQuestions(result,q,i)),balanceDifferences:balanceDifferences(result,s.scenarios),
  natalDirectionalReviews:directionRows(h.natalDirections,H+'/natalDirections'),sharedOrdinaryMethodPointer:s.sharedMethodMembershipsPointer,
  frames:s.frames.map((f,i)=>frameReview(result,f,i,variants,h.frames[i],t?.frames[i]))};
}
