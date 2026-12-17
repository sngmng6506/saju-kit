// A scoped, hypothetical prerequisite model. Gate openness is NOT actual
// formation, damage, rescue, causal effect, or doctrinal sufficiency.
export const INTERPRETATION_CONDITION_SENSITIVITY_VERSION='interpretation-condition-sensitivity-v1-preview';
const C='/modules/interpretationConditionReview',E='/modules/interpretationConditionEvidence',S='/modules/interpretationScenarios';
const copy=structuredClone,uniq=xs=>[...new Set(xs)],PAIR_LIMIT=128;
const at=(v,ri)=>C+'/variants/'+v+'/routes/'+ri;
function gateStates(gates,assumptions){
 const yes=new Set(assumptions.met),no=new Set(assumptions.notMet);
 if([...yes].some(x=>no.has(x)))throw Error('inconsistent hypothetical premise assignment');
 return gates.map(g=>g.requiredPremiseIndices.length===0?'unmodeled':g.requiredPremiseIndices.some(x=>no.has(x))?'blocked-in-model':g.requiredPremiseIndices.every(x=>yes.has(x))?'open-in-model':'undetermined');
}
const summary=states=>({openRouteIndices:states.flatMap((s,i)=>s==='open-in-model'?[i]:[]),blockedRouteIndices:states.flatMap((s,i)=>s==='blocked-in-model'?[i]:[]),undeterminedRouteIndices:states.flatMap((s,i)=>s==='undetermined'?[i]:[]),unmodeledRouteIndices:states.flatMap((s,i)=>s==='unmodeled'?[i]:[])});
const transition=(a,b)=>a.flatMap((s,i)=>s!==b[i]?[{routeIndex:i,from:s,to:b[i]}]:[]);
function variantModel(v,vi,e,scenarioIndices){
 const premises=[],keys=new Map();
 const gates=v.routes.map((r,ri)=>{
  const requiredPremiseIndices=uniq(r.conditionIndices.flatMap(ci=>{
   const c=v.conditions[ci];if(c.origin!=='route-required')return [];
   if(c.ruleId!==r.ruleId||c.witnessId!==r.witnessId||c.routeKind!==r.kind)throw Error('premise route mismatch');
   // One explicit candidate applicability premise. All other conditions are
   // route-local, even if their text matches another route or variant.
   const scope=c.id==='family-applicable'?'candidate-applicability':'route-local';
   const k=JSON.stringify([scope,scope==='route-local'?ri:null,c.id]);
   let i=keys.get(k);
   if(i===undefined){i=premises.length;keys.set(k,i);premises.push({id:c.id,scope,routeIndices:[],conditionIndices:[],sourcePointers:[],evidencePointers:[],actualSatisfied:null});}
   const p=premises[i];p.routeIndices.push(ri);p.conditionIndices.push(ci);p.sourcePointers.push(C+'/variants/'+vi+'/conditions/'+ci);
   if(e?.conditions[ci]?.conditionId===c.id)p.evidencePointers.push(E+'/variants/'+vi+'/conditions/'+ci);
   return [i];
  }));
  return {routeIndex:ri,kind:r.kind,ruleId:r.ruleId,witnessId:r.witnessId,sourcePointer:at(vi,ri),requiredPremiseIndices,
   unresolvedQuestionPointers:r.conditionIndices.filter(ci=>v.conditions[ci].origin==='route-unresolved').map(ci=>C+'/variants/'+vi+'/conditions/'+ci),
   nativeScreen:r.screen,nativeHypothesis:r.hypothesis,conditionsSufficient:null,actualEffect:null};
 });
 const baseline=gateStates(gates,{met:[],notMet:[]});
 const premiseSensitivity=premises.map((p,i)=>{
  const met=gateStates(gates,{met:[i],notMet:[]}),notMet=gateStates(gates,{met:[],notMet:[i]});
  return {premiseIndex:i,affectedRouteIndices:uniq(p.routeIndices),assumeMet:transition(baseline,met),assumeNotMet:transition(baseline,notMet),actualEffect:null};
 });
 const activationScenarios=gates.flatMap(g=>{
  if(!g.requiredPremiseIndices.length)return [];
  const met=copy(g.requiredPremiseIndices),states=gateStates(gates,{met,notMet:[]});
  return [{routeIndex:g.routeIndex,assumeMet:met,gateReview:summary(states),
   sensitivity:met.map(i=>({flipPremiseIndex:i,assumeNotMet:[i],changedRoutes:transition(states,gateStates(gates,{met:met.filter(x=>x!==i),notMet:[i]}))})),
   actualOutcome:null}];
 });
 // Pair reviews are not a global satisfiability claim. Inspect explicitly
 // opposing support/damage gates and the exact bound threat/rescue relation.
 const bound=new Map();
 v.threats.forEach((t,i)=>{
  for(const d of t.threatRouteIndices)for(const a of t.alternativeRouteIndices)bound.set(JSON.stringify([d,a].sort((x,y)=>x-y)),i);
 });
 const pairs=[];
 let eligiblePairCount=0;
 function reviewPair(a,b,ti){
  const x=gates[a],y=gates[b],supportDamage=[x.kind,y.kind].includes('support')&&[x.kind,y.kind].includes('damage');
  if(!x.requiredPremiseIndices.length||!y.requiredPremiseIndices.length)return;
  eligiblePairCount++;
  if(pairs.length>=PAIR_LIMIT)return;
  const met=uniq([...x.requiredPremiseIndices,...y.requiredPremiseIndices]),states=gateStates(gates,{met,notMet:[]});
  const tension=supportDamage&&met.some(i=>premises[i].id==='all-relevant-damage-absent-or-resolved')&&met.some(i=>premises[i].id==='damage-not-adequately-resolved');
  pairs.push({routeIndices:[a,b],relationship:ti!==undefined?'bound-threat-and-rescue-review':tension?'potentially-conflicting-premises':'support-damage-review',
   jointAssumptionState:tension?'potential-premise-tension':'not-tested',threatPointer:ti===undefined?null:C+'/variants/'+vi+'/threats/'+ti,assumeMet:met,gateReview:summary(states),actualCompatibility:null,actualRescue:null,actualOutcome:null});
 }
 // Keep the exact rescue pairs first under a finite review budget.
 for(const [k,ti] of bound){const [a,b]=JSON.parse(k);reviewPair(a,b,ti);}
 for(let a=0;a<gates.length;a++)for(let b=a+1;b<gates.length;b++){
  if(bound.has(JSON.stringify([a,b])))continue;
  const kinds=[gates[a].kind,gates[b].kind];
  if(kinds.includes('support')&&kinds.includes('damage'))reviewPair(a,b,undefined);
 }
 return {variantIndex:vi,candidateId:v.candidateId,kind:v.kind,sourcePointer:C+'/variants/'+vi,
  coverage:v.coverage==='unavailable'?'unavailable':gates.some(g=>g.requiredPremiseIndices.length)?'explicit-route-prerequisites':'no-covered-explicit-route-prerequisites',
  premises,gates,baseline:summary(baseline),premiseSensitivity,activationScenarios,pairReviews:pairs,
  pairSearch:{eligiblePairCount,reviewedPairCount:pairs.length,limit:PAIR_LIMIT,enumerationComplete:eligiblePairCount===pairs.length},
  methodScenarioIndices:scenarioIndices,scopeQuestionPointers:v.conditions.flatMap((c,i)=>['formation-scope','special-requirement'].includes(c.origin)?[C+'/variants/'+vi+'/conditions/'+i]:[]),actualFormation:null};
}
function temporalFrames(q,models){
 return q.frames.map((f,fi)=>({target:copy(f.target),sourcePointer:C+'/frames/'+fi,variants:f.variants.map((v,vi)=>{
  const model=models[v.variantIndex];
  return {variantIndex:v.variantIndex,sourcePointer:C+'/frames/'+fi+'/variants/'+vi,coverage:v.coverage,
   ordinaryRoutes:v.ordinaryRoutes.map((r,ri)=>{
    const p=C+'/frames/'+fi+'/variants/'+vi+'/ordinaryRoutes/'+ri;
    // New witnesses expose questions, not native explicit prerequisite gates.
    const exactGateIndices=r.routeType==='existing-contact'?r.exactNatalRouteIndices.filter(i=>model.gates[i]?.ruleId===r.ruleId&&model.gates[i]?.witnessId===r.witnessId&&model.gates[i]?.kind===r.kind):[];
    return {routeType:r.routeType,sourcePointer:p,requiredTransitLayers:copy(r.requiredTransitLayers),arrivalIds:copy(r.arrivalIds),ruleId:r.ruleId,
     exactGateIndices,questionChecklist:r.conditionReviews.map((c,i)=>({conditionId:c.id,sourcePointer:p+'/conditionReviews/'+i,actualSatisfied:null})),
     reviewScope:r.routeType==='new-structural-witness'?'new-witness-questions-only':'existing-contact-context-only',actualEffect:null};
   }),
   specialQuestions:v.specialConditions.map((c,i)=>({conditionId:c.conditionId,sourcePointer:C+'/frames/'+fi+'/variants/'+vi+'/specialConditions/'+i,actualSatisfied:null})),actualTransition:null};
 }),actualImpact:null}));
}
export function projectInterpretationConditionSensitivity(result){
 const q=result.modules.interpretationConditionReview,e=result.modules.interpretationConditionEvidence,s=result.modules.interpretationScenarios;
 const base={version:INTERPRETATION_CONDITION_SENSITIVITY_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['explicit-required-premises-only','gate-open-is-not-formation-or-effect','assumed-premises-not-native-diagnostic-state','unknown-unrepresented-not-false','route-local-except-explicit-family-applicability','pair-union-not-joint-satisfiability','no-rescue-cancellation','no-latent-booleanization','new-transit-witness-questions-not-gates','special-scope-obligations-not-boolean-gates']};
 const empty=status=>({...base,status,variants:[],frames:[],balanceDifferencesPointer:null,directionalReviewPointer:null,jointSearchPointer:null,methodScenariosPointer:null});
 if(q?.status!=='diagnostic')return empty(q?.status??'unavailable');
 const variants=q.variants.map((v,i)=>{
  const ev=e?.variants[i];if(ev&&ev.candidateId!==v.candidateId)throw Error('sensitivity candidate mismatch');
  return variantModel(v,i,ev,s.scenarios.flatMap((a,j)=>a.candidateId===v.candidateId?[j]:[]));
 });
 return {...base,status:'diagnostic',variants,frames:temporalFrames(q,variants),balanceDifferencesPointer:C+'/balanceDifferences',
  directionalReviewPointer:C+'/natalDirectionalReviews',jointSearchPointer:s.jointSearchPointer,methodScenariosPointer:S+'/scenarios'};
}
