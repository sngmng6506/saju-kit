// Read-only V16 projection. Counts are coverage, not evidence weights.
export const INTERPRETATION_BRIEF_VERSION='interpretation-brief-v1-preview';
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o?.[k]!==undefined).map(k=>[k,o[k]]));
const list=x=>Array.isArray(x)?x:[];
const ptr=(module,...parts)=>'/modules/'+[module,...parts].join('/');
const read=(r,p)=>typeof p==='string'&&p.startsWith('/')?(p.split('/').slice(1).reduce((v,k)=>v?.[k],r)??null):null;
const bounded=(rows,limit=16)=>({total:rows.length,returned:Math.min(rows.length,limit),omitted:Math.max(0,rows.length-limit),items:rows.slice(0,limit)});
const byKind=rows=>Object.fromEntries([...new Set(rows.map(x=>x.kind))].map(k=>[k,bounded(rows.filter(x=>x.kind===k))]));
const narrative=(x)=>pick(x,['patternId','name','tier','scope','theme','traditionalContext','reviewConditions','localPatternIds','observedDepths','interpretationScope','activationReview','example','actualFormation','actualEffect']);
const roles=v=>({...pick(v,['position','available','body','scope','strengthContext','lifeStages']),roles:list(v.roles).map(x=>pick(x,['actorId','relativeTenGod','role'])),arrivalRoles:list(v.arrivalRoles).map(x=>pick(x,['actorId','arrivalId','relativeTenGod','role','requiredTransitLayers']))});
function compactAux(c){
 const m=c.modules;
 return {statuses:c.statuses,sourcePointer:ptr('cycles'),scope:'symbolic-observation-only',
  nayin:pick(m.nayinTaiyuan,['pillars','taiyuan']),palaces:pick(m.minggongShengong,['views']),
  minorLuck:m.minorLuck?pick(m.minorLuck,['status','direction','age','pillar','rows','views']):null,
  void: list(m.gongmang?.references).map(x=>pick(x,['position','scope','available','anchor','xun','targets'])),
  stars:bounded(list(m.shinsal?.observations).map(x=>pick(x,['id','label','basis','target','theme','description','effectsConfirmed'])),32),
  stages:list(m.lifeStages?.references).map(x=>({position:x.position,stem:x.stem,available:x.available,relations:list(x.relations).map(y=>pick(y,['targetPosition','branch','stage','lifeStage']))}))};
}
function nativeVariant(r,v,index){
 const m=r.modules,e=m.interpretationConditionEvidence.variants[index],g=m.interpretationConditionSensitivity.variants[index];
 return {candidateId:v.candidateId,coverage:v.coverage,sourcePointer:ptr('interpretationConditionReview','variants',index),
  conditionInventory:bounded(list(v.conditions).map((c,i)=>({...pick(c,['id','origin','state','nativeStatus','ruleId','witnessId']),coverage:e?.conditions?.find(y=>y.sourcePointer===ptr('interpretationConditionReview','variants',index,'conditions',i))?.coverage??null,diagnosticState:e?.conditions?.find(y=>y.sourcePointer===ptr('interpretationConditionReview','variants',index,'conditions',i))?.diagnosticState??null,sourcePointer:ptr('interpretationConditionReview','variants',index,'conditions',i)})),32),
  routes:byKind(list(v.routes).map((x,i)=>({...pick(x,['kind','ruleId','witnessId','screen','hypothesis','conditionIndices']),sourcePointer:ptr('interpretationConditionReview','variants',index,'routes',i)}))),
  threats:bounded(list(v.threats).map((x,i)=>({...pick(x,['threatRouteIndices','alternativeRouteIndices','state','status']),sourcePointer:ptr('interpretationConditionReview','variants',index,'threats',i)}))),
  specialPair:read(r,e?.specialPair),specialScreen:read(r,e?.specialScreen),
  sensitivity:g?{coverage:g.coverage,baseline:g.baseline,premises:bounded(list(g.premises).map((x,i)=>({index:i,...pick(x,['id','scope','routeIndices']),actualSatisfied:null})),24),gates:bounded(list(g.gates).map((x,i)=>({index:i,...pick(x,['routeIndex','kind','ruleId','requiredPremiseIndices','nativeScreen','nativeHypothesis']),actualOutcome:null})),24),pairSearch:g.pairSearch,pairReviews:bounded(list(g.pairReviews).map((x,i)=>({...pick(x,['routeIndices','relationship','jointAssumptionState']),sourcePointer:ptr('interpretationConditionSensitivity','variants',index,'pairReviews',i)}))),sourcePointer:ptr('interpretationConditionSensitivity','variants',index)}:null};
}
function temporal(r,i){
 const m=r.modules,t=m.temporalMethodSynthesis?.frames[i],h=m.hypothesisSynthesis.frames[i],f=m.interpretationConditionReview.frames[i],b=m.bodyUseTransition?.frames[i],q=m.touqingReview?.frames[i];
 const variants=list(f?.variants).map((v,j)=>{
  const rows=list(v.ordinaryRoutes).map((x,k)=>{
   const method=read(r,x.methodRoutePointer);
   return {...pick(x,['kind','ruleId','witnessId','routeType','requiredTransitLayers','arrivalIds','exactNatalRouteIndices','conditionalConsequence']),nativeStatus:method?.nativeStatus??null,links:list(method?.links).map(y=>pick(y,['arrivalId','participantRoles','support','damage','signals'])),conditions:list(x.conditionReviews).map(y=>pick(y,['id','binding','natalConditionIndices'])),sourcePointer:ptr('interpretationConditionReview','frames',i,'variants',j,'ordinaryRoutes',k),actualEffect:null};
  });
  // Only identical non-rescue contexts are grouped; exact rescue bindings stay separate.
  const groups=new Map();
  for(const row of rows){const {witnessId,sourcePointer,...signature}=row;const key=row.kind==='rescue'?sourcePointer:JSON.stringify(signature);const g=groups.get(key);if(g)g.witnessCount++;else groups.set(key,{...signature,witnessCount:1,exampleWitnessId:witnessId,examplePointer:sourcePointer});}
  const spec=read(r,v.sourcePointer)?.specialReview;
  return {variantIndex:v.variantIndex,candidateId:m.interpretationConditionReview.variants[v.variantIndex]?.candidateId,coverage:v.coverage,sourcePointer:ptr('interpretationConditionReview','frames',i,'variants',j),routeGroups:byKind([...groups.values()]),routeWitnessCount:rows.length,specialConditions:list(v.specialConditions).map(x=>pick(x,['conditionId','state','arrivalIds','conditionIndices','actualSatisfied'])),specialLayers:list(spec?.layerReviews).map(x=>({...pick(x,['transitLayer','pillar','status','visibleStatus']),arrivalSignals:list(x.arrivalSignals).map(y=>pick(y,['arrivalId','layer','hiddenRole','role','direction']))})),specialPair:spec?.pairReview?pick(spec.pairReview,['status','h7Status','competingPartnerIds','actualTransformation']):null};
 });
 const tensions=list(t?.scenarioReviews).flatMap((s,j)=>list(s.arrivalReviews).flatMap((a,k)=>list(a.layerSetReviews).flatMap((l,n)=>l.reviewReasons?.length?[{scenarioIndex:s.scenarioIndex,arrivalId:a.arrivalId,balanceMembership:a.balanceMembership,...pick(l,['requiredTransitLayers','patternState','reviewReasons']),sourcePointer:ptr('temporalMethodSynthesis','frames',i,'scenarioReviews',j,'arrivalReviews',k,'layerSetReviews',n)}]:[])));
 return {target:h.target,status:h.status,sourcePointer:ptr('hypothesisSynthesis','frames',i),missingLayers:t?.missingLayers??h.specialTemporalObservations?.missingLayers??[],layers:h.specialTemporalObservations?.layers??[],
  arrivals:list(t?.arrivals).map(x=>({...pick(x,['arrivalId','stem','element','transitLayer','layer','hiddenRole','balance']),climate:list(x.climate).map(y=>pick(y,['groupId','groupKind','match','matchingElementStems','requiredStems','when','conditionResolved'])),canonicalTenGod:h.specialTemporalObservations?.arrivals?.find(y=>y.id===x.arrivalId)?.canonicalTenGod??null})),
  variants,tensions:bounded(tensions,24),bodyViews:list(b?.views).map(roles),
  touqing:q?{status:q.status,sourcePointer:ptr('touqingReview','frames',i),projections:bounded(list(q.projectionReviews).map(x=>pick(x,['hiddenActorId','stem','tenGod','hiddenRole','arrivalId','transitLayer','requiredTransitLayers','state','nativeAccessState','actualEffect'])),24)}:null};
}
export function projectInterpretationBrief(r){
 const m=r.modules,p=m.unified.natal.packet,s=m.interpretationScenarios,h=m.hypothesisSynthesis,n=m.classicalPatterns.tenGodNarrative;
 const base={version:INTERPRETATION_BRIEF_VERSION,status:r.status,birthBasis:r.birthBasis,completeHour:r.completeHour,requested:r.requested,fullSourceModuleStatuses:{...r.moduleStatuses},selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['lossy-editorial-projection-not-a-new-judgment','counts-not-strength-or-probability','source-pointers-address-full-result-not-this-packet','omitted-is-not-absent','surface-primary-hidden-supplementary','no-event-prediction','auxiliary-symbolic-only'],
  chart:m.unified.chart,fullSourceDomainCoverage:list(m.interpretationContext?.domainCoverage).map(x=>pick(x,['id','label','status','reason']))};
 if(r.status==='restricted')return {...base,natal:null,frames:[]};
 const methods=p.methodReview?.methods;
 const natal={classification:p.judgment?.ordinaryClassification??null,formation:p.judgment?.formation??null,strength:m.interpretationConditionEvidence.nativeEvidence?.strength??null,useful:p.judgment?.useful??null,
  surface:list(n?.surfacePatterns).map(narrative),latent:list(n?.latentSupplements).map(narrative),internal:list(n?.internalComposition).map(x=>pick(x,['patternId','name','scope','localPatternIds','witnessCount','example'])),hourSingle:m.classicalPatterns.positionPatterns?.hourSingleElement??null,
  primaryHypothesisIds:s.primaryHypothesisIds,hypotheses:s.hypotheses,jointReviews:bounded(list(s.jointReviews),32),scenarios:s.scenarios,
  variants:list(m.interpretationConditionReview.variants).map((v,i)=>nativeVariant(r,v,i)),
  directions:list(h.natalDirections).map(x=>pick(x,['element','state','commonDirection','supportHypothesisIds','oppositionHypothesisIds','mixedHypothesisIds','crossTensions','withinHypothesisTensions'])),
  methods:methods?{pattern:methods.pattern,balance:methods.balance,climate:methods.climate,mediation:methods.mediation,remedy:methods.remedy?{status:methods.remedy.status,motifs:bounded(list(methods.remedy.motifs),16)}:null}:null,
  bodyViews:list(m.bodyUseTransition?.natal?.views).map(roles),auxiliary:compactAux(m.cycles),
  namedPatterns:bounded(list(m.classicalPatterns.patterns).filter(x=>x.status!=='no-match').map(x=>({id:x.id,family:x.family,status:x.status,presentation:x.presentation,variants:list(x.analysis?.variants).map(y=>pick(y,['id','status','required','unresolved']))})),24)};
 return {...base,natal,frames:list(m.unified.temporal?.frames).map((x,i)=>h.frames[i]?temporal(r,i):{target:x.target,status:x.status,coverage:'hypothesis-temporal-review-unavailable',sourcePointer:ptr('unified','temporal','frames',i),missingLayers:[],layers:[],arrivals:[],variants:[],tensions:bounded([]),bodyViews:[],touqing:null}),detailOmissions:['native force and route evidence graphs','full body-use pressure/rescue networks','full auxiliary and optional family/event/contact diagnostics','unlisted native source fields; bounded rows expose omitted counts']};
}
