// Projection of request-owned diagnostics. The engine's effective-force gate
// is NOT released by a supported observation or by a route-level hypothesis.
export const INTERPRETATION_CONDITION_EVIDENCE_VERSION='interpretation-condition-evidence-v1-preview';
const ROOT='/modules/interpretationConditionEvidence',C='/modules/interpretationConditionReview';
const copy=structuredClone,uniq=xs=>[...new Set(xs)];
const read=(r,p)=>p?.split('/').slice(1).reduce((x,k)=>x?.[k],r);
const states=new Set(['supported','opposed','conflicting','unresolved']);
const scopeContexts={
 'ordinary-applicability':'formationScreen','exceptional-alternatives':'formationScreen',
 'independent-day-support':'day','opposing-support-access':'day','support-compatibility':'day',
 'wealth-dominance':'roleInventory','officer-dominance':'roleInventory','peer-dominance':'roleInventory',
 'joint-support-dominance':'roleInventory','output-led-flow':'roleInventory','wealth-reception':'roleInventory',
 'effective-officer-opposition':'day','effective-drain-or-control':'day',
 'day-pair-effective-transformation':'specialPair','pair-transformation':'specialPair',
 'chart-wide-target-coherence':'specialScreen','maintenance-and-rescue':'specialScreen',
 'pattern-maintenance':'specialScreen','ordinary-alternative':'formationScreen'
};
const blockerContext={
 'hidden-participant-access-unresolved':['visible-participant-access'],
 'source-local-rooted-control':['source-pressure'],
 'relative-evidence-conflict':['directional-control-evidence','relative-generation-context'],
 'relative-evidence-unresolved':['directional-control-evidence','relative-generation-context'],
 'target-evidence-dominates-control-source':['directional-control-evidence']
};
const roleContext={
 'food-killing-balance':['output-killing-relative-evidence'],
 'day-capacity':['day-capacity'],
 'resource-light':['resource-root-and-supply-context'],
 'killing-uncontrolled':['output-killing-relative-evidence'],
 'wealth-effective':['wealth-resource-relative-evidence','wealth-restrains-resource'],
 'resource-effective':['resource-root-and-supply-context']
};
function nativeRoute(c,raw,route,p){
 const e=raw.efficacyReview.mechanismReview,m=e.candidates.find(x=>x.candidateId===c.nativeCandidateId),
  d=raw.decisionReview.candidates.find(x=>x.candidateId===c.nativeCandidateId),n=raw.reviews.find(x=>x.candidateId===c.nativeCandidateId);
 if(m?.status!=='diagnostic'||!d||!n)return null;
 const match=x=>x.ruleId===route.ruleId&&x.witnessId===route.witnessId;
 const q=m.routes.find(match),rule=n.rules.find(x=>x.id===route.ruleId&&x.kind===route.kind),w=rule?.witnesses.find(x=>x.id===route.witnessId);
 const z=Object.values(d.structural).filter(Array.isArray).flat().find(match);
 if(!q||!w||!z||q.kind!==route.kind)return null;
 if(q.effective!==null||w.effective!==null)throw Error('condition evidence cannot promote native effect');
 const edges=w.edges.map(x=>{
  const row=m.edges.find(y=>y.from===x.from&&y.to===x.to&&y.kind===x.kind);
  return {from:x.from,to:x.to,kind:x.kind,blockers:copy(x.blockers??[]),screen:x.screen,diagnostic:copy(row??null),effective:null};
 });
 const actorIds=uniq([...Object.values(w.roles),...edges.flatMap(x=>[x.from,x.to])]);
 const actors=actorIds.flatMap(id=>{
  const j=p.actors.findIndex(a=>a.id===id);return j<0?[]:[j];
 });
 const special=(obj)=>copy(obj?.routes?.find(match)??null);
 return {candidateId:c.id,nativeCandidateId:c.nativeCandidateId,ruleId:route.ruleId,witnessId:route.witnessId,kind:route.kind,
  source:'request-local-pattern-outcome-decision-v10',nativeScreen:z.status,nativeHypothesis:q.status,
  roles:copy(w.roles),actorIndices:actors,edges,mechanismConditions:copy(q.conditions),classicalQuestions:copy(q.unresolvedClassicalConditions),
  flags:copy(z.flags??[]),edgeBlockers:copy(z.edgeBlockers??[]),nativeRouteQuestions:copy(z.conditions??[]),
  roleConditions:special(m.roleConditions),branchAccess:special(m.branchAccess),combinationRoles:special(m.combinationRoles),
  threatWitnessId:w.threatWitnessId??null,actualEffect:null};
}
function scopeLink(c,v,global,scope){
 const kind=scopeContexts[c.id];if(!kind||!['formation-scope','special-requirement'].includes(c.origin))return [];
 const root=ROOT+'/nativeEvidence/';
 if(kind==='specialPair')return v.specialPair?[{kind:'context',pointer:v.specialPair,reason:'exact-day-pair-and-h7-context'}]:[];
 if(kind==='specialScreen')return v.specialScreen?[{kind:'context',pointer:v.specialScreen,reason:'native-special-screen-not-confirmed-formation'}]:[];
 if(global[kind]==null)return [];
 return [{kind:'context',pointer:root+kind,reason:'native-scope-context-not-effective-condition'}];
}
function classify(c,route,ptr,global,v){
 const links=scopeLink(c,v,global);
 if(route){
  for(const [i,x] of route.mechanismConditions.entries())if(x.id===c.id&&states.has(x.state))links.push({kind:'native-diagnostic',pointer:ptr+'/mechanismConditions/'+i,reason:'exact-route-condition-id',state:x.state});
  for(const field of ['flags','edgeBlockers'])route[field].forEach((id,i)=>{if(id===c.id)links.push({kind:'observed-blocker',pointer:ptr+'/'+field+'/'+i,reason:'exact-native-witness-blocker'});});
  for(const [i,e] of route.edges.entries()){
   e.blockers.forEach((id,j)=>{if(id===c.id)links.push({kind:'observed-blocker',pointer:ptr+'/edges/'+i+'/blockers/'+j,reason:'exact-mandatory-edge-blocker'});});
   (e.diagnostic?.conditions??[]).forEach((x,j)=>{if(x.id===c.id&&states.has(x.state))links.push({kind:'native-diagnostic',pointer:ptr+'/edges/'+i+'/diagnostic/conditions/'+j,reason:'exact-condition-on-mandatory-edge',state:x.state});else if(e.blockers.includes(c.id)&&blockerContext[c.id]?.includes(x.id)&&states.has(x.state))links.push({kind:'context',pointer:ptr+'/edges/'+i+'/diagnostic/conditions/'+j,reason:'explicit-blocker-related-diagnostic-on-same-edge',state:x.state});});
  }
  for(const [i,x] of (route.roleConditions?.conditions??[]).entries())if(roleContext[c.id]?.includes(x.id))links.push({kind:'context',pointer:ptr+'/roleConditions/conditions/'+i,reason:x.id===c.id?'native-exact-role-question-not-confirmed':'explicit-related-role-diagnostic'});
  if(c.id==='day-capacity'&&global.strength)links.push({kind:'context',pointer:ROOT+'/nativeEvidence/strength',reason:'natal-strength-hypothesis-not-day-capacity-confirmation'});
  if(c.id==='family-applicable'&&global.formationScreen)links.push({kind:'context',pointer:ROOT+'/nativeEvidence/formationScreen',reason:'ordinary-applicability-screen-not-confirmation'});
  // A classical question returned by the native engine has not been tested.
  for(const [i,id] of route.classicalQuestions.entries())if(id===c.id)links.push({kind:'unassessed-question',pointer:ptr+'/classicalQuestions/'+i,reason:'native-classical-condition-unresolved'});
 }
 const diagnosticStates=uniq(links.filter(x=>x.kind==='native-diagnostic').map(x=>x.state));
 const diagnostic=diagnosticStates.length===1?diagnosticStates[0]:diagnosticStates.length>1?'mixed-diagnostics':null;
 const coverage=diagnostic?'native-diagnostic-linked':links.some(x=>x.kind==='observed-blocker')?'native-blocker-linked':links.some(x=>x.kind==='context')?'related-context-linked':'unassessed';
 return {conditionId:c.id,coverage,diagnosticState:diagnostic,relatedDiagnosticStates:uniq(links.filter(x=>x.kind==='context'&&x.state).map(x=>x.state)),links,actualSatisfied:null};
}
function temporalFrame(result,f,fi,variants,global){
 return {target:copy(f.target),sourcePointer:C+'/frames/'+fi,variants:f.variants.map((v,vi)=>{
  const natal=variants[v.variantIndex];if(!natal)throw Error('missing condition variant');
  const ordinaryRoutes=v.ordinaryRoutes.map((r,ri)=>{
   const raw=read(result,r.sourcePointer)?.evidence;
   const ptr=C+'/frames/'+fi+'/variants/'+vi+'/ordinaryRoutes/'+ri;
   const exact=r.routeType==='existing-contact';
   const conditions=r.conditionReviews.map((x,ci)=>{
    const same=exact?x.natalConditionIndices.filter(i=>natal.conditions[i]?.conditionId===x.id):[];
    const natalEvidencePointers=same.map(i=>ROOT+'/variants/'+v.variantIndex+'/conditions/'+i);
    const contextPointers=x.id==='day-capacity'&&global.strength?[ROOT+'/nativeEvidence/strength']:[];
    return {conditionId:x.id,sourcePointer:ptr+'/conditionReviews/'+ci,binding:same.length?'natal-witness-context-only':x.binding==='same-rule-question-new-witness'?'new-witness-no-natal-diagnostic-transfer':'temporal-structure-only',
     natalEvidencePointers,contextPointers,actualSatisfied:null};
   });
   // New temporal actors are not in the natal force registry. Preserve only
   // actual natal participant context, and never assign it to an incoming stem.
   const ids=exact?[]:uniq((raw?.participants??[]).map(p=>p.actorId).filter(id=>!id.startsWith('transit:')));
   return {sourcePointer:ptr,routeType:r.routeType,requiredTransitLayers:copy(r.requiredTransitLayers),
    natalActorIndices:ids.flatMap(id=>{const i=global.actors.findIndex(a=>a.id===id);return i<0?[]:[i]}),
    conditions,transitEffectiveForce:null,actualEffect:null};
  });
  const specialConditions=v.specialConditions.map((x,ci)=>({conditionId:x.conditionId,sourcePointer:C+'/frames/'+fi+'/variants/'+vi+'/specialConditions/'+ci,
   natalEvidencePointers:x.conditionIndices.map(j=>ROOT+'/variants/'+v.variantIndex+'/conditions/'+j),observationPointers:copy(x.evidencePointers),actualSatisfied:null}));
  return {variantIndex:v.variantIndex,coverage:v.coverage,ordinaryRoutes,specialConditions,actualTransition:null};
 }),actualImpact:null};
}
export function projectInterpretationConditionEvidence(result,bundle){
 const q=result.modules.interpretationConditionReview;
 const base={version:INTERPRETATION_CONDITION_EVIDENCE_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['native-diagnostics-not-effective-force','exact-candidate-rule-witness-and-edge','blocker-observation-not-condition-false','related-context-not-predicate-equivalence','new-transit-witness-not-natal-force','natal-strength-not-transit-recalculation','h7-not-reassessed','no-score-or-actual-condition-release']};
 const empty=status=>({...base,status,nativeEvidence:null,variants:[],frames:[]});
 if(q?.status!=='diagnostic')return empty(q?.status??'unavailable');
 const raw=bundle?.compoundEvidence,scope=bundle?.formationScope,m=raw?.efficacyReview?.mechanismReview;
 if(raw?.version!=='pattern-outcome-decision-v10'||raw.integrity?.status!=='consistent'||raw.completeHour!==true||m?.selectionAuthority!==false||scope?.status!=='diagnostic')return empty('native-evidence-unavailable');
 const global={source:'request-local-native-formation-and-mechanism-diagnostics',strength:copy(raw.regulationStrength??null),
  formationScreen:copy(bundle.result.packet.formation),day:copy(scope.day),roleInventory:copy(scope.roleInventory),h7:copy(scope.h7),
  actors:copy(m.roleCapacity.occurrences),specialPairs:[],specialScreens:[],routes:[]};
 const variants=q.variants.map((v,vi)=>{
  const c=result.modules.parallelFormationReview.candidates.find(x=>x.id===v.candidateId);
  if(!c)throw Error('condition evidence candidate mismatch');
  const identity={specialPair:null,specialScreen:null};
  if(c.kind==='special'){
   identity.specialScreen=ROOT+'/nativeEvidence/specialScreens/'+global.specialScreens.length;
   global.specialScreens.push({candidateId:c.id,screen:copy(c.nativeScreen),actualFormation:null});
   if(c.family==='huaqi'){
    const f=scope.formations.find(x=>x.id===c.nativeScreen.formationId&&x.dayParticipates&&x.layer==='stem');
    if(f){identity.specialPair=ROOT+'/nativeEvidence/specialPairs/'+global.specialPairs.length;
     global.specialPairs.push({candidateId:c.id,formation:copy(f),h7Status:scope.h7.status,actualTransformation:null});}
   }
  }
  const routeRefs=v.routes.map((r,ri)=>{
   const n=nativeRoute(c,raw,r,global);if(!n)return null;
   const i=global.routes.length;global.routes.push(n);return i;
  });
  const conditions=v.conditions.map((c,ci)=>{
   const ri=v.routes.findIndex(r=>r.conditionIndices.includes(ci)),ni=routeRefs[ri],n=ni==null?null:global.routes[ni];
   return {...classify(c,n,ni==null?null:ROOT+'/nativeEvidence/routes/'+ni,global,identity),sourcePointer:C+'/variants/'+vi+'/conditions/'+ci};
  });
  return {candidateId:v.candidateId,sourcePointer:C+'/variants/'+vi,routeRefs,...identity,conditions,actualFormation:null};
 });
 return {...base,status:'diagnostic',nativeEvidence:global,variants,frames:q.frames.map((f,i)=>temporalFrame(result,f,i,variants,global))};
}
