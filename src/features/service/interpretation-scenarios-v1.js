// Editorial ordering of native conditional evidence; never a new classifier,
// probability estimate or a solver over unknown classical conditions.
export const INTERPRETATION_SCENARIOS_VERSION='interpretation-scenarios-v1-preview';
const H='/modules/hypothesisSynthesis',P='/modules/parallelFormationReview',T='/modules/temporalMethodSynthesis',N='/modules/unified/natal/packet';
const copy=structuredClone;
function primaryScope(packet,hypotheses){
 if(packet.status==='special'){
  const family=packet.special?.family;
  return {basis:'native-special-family-context',sourcePointer:N+'/special/family',ids:hypotheses.filter(h=>h.kind==='special'&&h.family===family).map(h=>h.id)};
 }
 return {basis:'native-ordinary-month-classification',sourcePointer:packet.judgment?.ordinaryClassification?N+'/judgment/ordinaryClassification':null,ids:hypotheses.filter(h=>h.priority==='preferred-ordinary-family').map(h=>h.id)};
}
function variantEvidence(h,v,pointer,parallel){
 const a=v.formationAssessment,native=parallel.candidates.find(c=>c.id===v.candidateId);
 if(!native)throw Error('scenario native candidate missing');
 const reading=native.nativeReading??null;
 const nativeScreen=h.kind==='ordinary'?({
  'formation-favored':'formation-support-review','rescue-favored':'rescue-supported-review','mixed':'mixed-review','damage-concern':'damage-concern-review','insufficient-evidence':'insufficient-evidence','partial':'partial-evidence'
 }[reading]??'unresolved-native-reading'):'special-conditions-unresolved';
 return {candidateId:v.candidateId,sourcePointer:pointer,classificationPriority:v.priority,nativeScreen,nativeReading:reading,nativeReadingBasis:native.nativeReadingBasis??null,
  conditionalModelState:a.conditionalPossibility.state,modelReason:a.conditionalPossibility.reason,conditionPointer:v.conditionPointer,
  scopeObligations:copy(a.scopeObligations),additionalRequirements:copy(a.additionalRequirements),h7Status:a.h7Status,
  allocationEvidencePointer:v.allocationEvidencePointer,routeCoverage:copy(a.routeCoverage),actualFormation:null};
}
function jointReviews(joint){
 return (joint?.subsets??[]).flatMap((s,i)=>{
  if(s.hypothesisIds.length<2)return [];
  const sourcePointer=H+'/jointHypotheses/subsets/'+i;
  return [{hypothesisIds:copy(s.hypothesisIds),state:s.state,enumerationComplete:s.enumerationComplete,sourcePointer,
   witnessCandidateIds:copy(s.witness?.candidateIds??[]),witnessPointer:s.witness?sourcePointer+'/witness':null,
   conflictExamplePointer:s.conflictExample?sourcePointer+'/conflictExample':null,unresolvedExamplePointer:s.unresolvedExample?sourcePointer+'/unresolvedExample':null,actualCompatibility:null}];
 });
}
function relationToPrimary(id,ids,joints){
 return ids.filter(x=>x!==id).map(primaryId=>{
  const row=joints.find(x=>x.hypothesisIds.length===2&&x.hypothesisIds.includes(id)&&x.hypothesisIds.includes(primaryId));
  return {primaryHypothesisId:primaryId,state:row?.state??'unresolved',sourcePointer:row?.sourcePointer??null,witnessCandidateIds:copy(row?.witnessCandidateIds??[]),actualCompatibility:null};
 });
}
function editorialRole(h,primary,relations){
 if(primary.includes(h.id))return 'primary-classification-context';
 // A witness for one primary variant is not compatibility with all primaries.
 if(relations.some(r=>r.state==='joint-model-witness'))return 'conditional-joint-reading';
 if(relations.length&&relations.every(r=>r.state==='joint-model-conflict'))return 'model-conflicting-alternative';
 return 'unresolved-alternative';
}
function frameReview(h,t,scenarios,i){
 if(t&&JSON.stringify(t.target)!==JSON.stringify(h.target))throw Error('scenario target mismatch');
 const hp=H+'/frames/'+i,tp=T+'/frames/'+i;
 const rows=scenarios.map(s=>{
  const j=h.candidateRoutes.findIndex(r=>r.candidateId===s.candidateId&&r.hypothesisId===s.hypothesisId),route=h.candidateRoutes[j];
  const k=s.temporalMethodScenarioIndex===null?-1:(t?.scenarioReviews??[]).findIndex(r=>r.scenarioIndex===s.temporalMethodScenarioIndex),method=t?.scenarioReviews[k];
  const methodPointer=k<0?null:tp+'/scenarioReviews/'+k;
  const conditionReviews=(method?.arrivalReviews??[]).flatMap((a,ai)=>a.layerSetReviews.map((l,li)=>({arrivalId:a.arrivalId,requiredTransitLayers:copy(l.requiredTransitLayers),patternState:l.patternState,reviewReasons:copy(l.reviewReasons),sourcePointer:methodPointer+'/arrivalReviews/'+ai+'/layerSetReviews/'+li,actualEffect:null})));
  return {scenarioId:s.id,routeStatus:route?.status??'unavailable',routePointer:route?hp+'/candidateRoutes/'+j:null,
   methodCoverage:method?.patternCoverage??'unavailable',methodPointer,conditionReviews,actualTransition:null};
 });
 return {target:copy(h.target),status:h.status,sourcePointer:hp,temporalMethodPointer:t?tp:null,temporalMethodStatus:t?.status??'unavailable',rows,actualImpact:null};
}
export function projectInterpretationScenarios(result){
 const h=result.modules.hypothesisSynthesis,p=result.modules.parallelFormationReview,t=result.modules.temporalMethodSynthesis,packet=result.modules.unified.natal.packet;
 const base={version:INTERPRETATION_SCENARIOS_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,selectedScenarioId:null,
  limitations:['editorial-priority-not-formation-probability','classification-priority-not-evidence-strength','native-screen-not-effective-condition','model-witness-not-actual-coformation','joint-conflict-not-universal-doctrinal-incompatibility','unresolved-not-absence','strength-branches-not-ranked','route-counts-not-votes','special-methods-not-rebased','exact-temporal-layer-sets-only']};
 const empty=status=>({...base,status,primaryBasis:null,primarySourcePointer:null,primaryHypothesisIds:[],readingOrder:[],hypotheses:[],scenarios:[],jointReviews:[],jointSearchPointer:null,natalDirectionsPointer:null,sharedMethodMembershipsPointer:null,bodyUseContextPointer:null,frames:[]});
 if(h?.status!=='diagnostic')return empty(h?.status??'unavailable');
 const primary=primaryScope(packet,h.hypotheses),joints=jointReviews(h.jointHypotheses),scenarios=[];
 const hypotheses=h.hypotheses.map((g,gi)=>{
  const ptr=H+'/hypotheses/'+gi,relations=relationToPrimary(g.id,primary.ids,joints);
  const variants=g.variants.map((v,vi)=>{
   const vp=ptr+'/variants/'+vi,evidence=variantEvidence(g,v,vp,p);
   const methods=v.methodScenarios.length?v.methodScenarios:[null];
   const scenarioIds=methods.map((m,mi)=>{
    const native=p.candidates.find(c=>c.id===v.candidateId);
    const candidates=(t?.scenarios??[]).map((s,i)=>({s,i})).filter(({s})=>m&&s.candidateId===native.nativeCandidateId&&s.assumedDirection===m.assumedDirection&&s.sourcePointer===m.sourcePointer);
    if(candidates.length>1)throw Error('ambiguous temporal method scenario');
    const id='scenario:'+scenarios.length;
    scenarios.push({id,hypothesisId:g.id,candidateId:v.candidateId,variantPointer:vp,assumedDirection:m?.assumedDirection??null,
     assumptions:copy(v.assumptions),methodScope:v.methodScope,methodPointer:m?vp+'/methodScenarios/'+mi:null,
     nativeMethodPointer:m?.sourcePointer??null,reviewObligations:copy(m?.reviewObligations??[]),temporalMethodScenarioIndex:candidates[0]?.i??null,actualOutcome:null});
    return id;
   });
   return {...evidence,scenarioIds};
  });
  return {id:g.id,label:g.label,kind:g.kind,sourcePointer:ptr,role:editorialRole(g,primary.ids,relations),classificationPriority:g.priority,
   // Preserve the complete vector, including disagreement between family aliases.
   nativeScreens:[...new Set(variants.map(v=>v.nativeScreen))],relationsToPrimary:relations,variants,actualFormation:null};
 });
 const readingOrder=['primary-classification-context','conditional-joint-reading','unresolved-alternative','model-conflicting-alternative'].map(role=>({role,hypothesisIds:hypotheses.filter(h=>h.role===role).map(h=>h.id)})).filter(g=>g.hypothesisIds.length);
 const frames=h.frames.map((f,i)=>frameReview(f,t?.frames[i],scenarios,i));
 return {...base,status:'diagnostic',primaryBasis:primary.basis,primarySourcePointer:primary.sourcePointer,primaryHypothesisIds:primary.ids,
  readingOrder,hypotheses,scenarios,jointReviews:joints,jointSearchPointer:h.jointHypotheses?H+'/jointHypotheses':null,natalDirectionsPointer:H+'/natalDirections',sharedMethodMembershipsPointer:H+'/sharedOrdinaryMethodMemberships',bodyUseContextPointer:h.bodyUseContext?H+'/bodyUseContext':null,frames};
}
