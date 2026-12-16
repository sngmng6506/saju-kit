import {validateNatalPillars} from '../../core/natal.js';
import {elementRelation} from '../../core/elements.js';
import {buildPositionInventory} from './position-patterns-v1.js';
import {listFunctionalPatterns} from './functional-patterns-v1.js';

export const STRUCTURE_CONTRAST_VERSION='surface-hidden-structure-contrast-v1-preview';
const ELEMENTS=['wood','fire','earth','metal','water'];
const TEN_GODS=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
const SAMPLE_LIMIT=4;
const key=xs=>JSON.stringify(xs),copy=structuredClone;
const id=a=>a.nativeActorId??a.id;
const index=(xs,k='id')=>new Map((xs??[]).map(x=>[x[k],x]));
const uniq=xs=>[...new Set(xs)];
const matchesStatus=(count,complete)=>count?'structural-match':complete?'not-matched':'undetermined';
function nativeContext(prepared,complete){
 const efficacy=prepared?.bundle?.compoundEvidence?.efficacyReview,m=efficacy?.mechanismReview;
 const scope=complete?'diagnostic':'partial';
 if(efficacy?.status!==scope||!m||[m.rootContext,m.hiddenAccessContext,m.groundedSupply].some(x=>x?.status!==scope||x.selectionAuthority!==false))return null;
 return {root:m.rootContext,access:m.hiddenAccessContext,supply:m.groundedSupply};
}
function membershipProfiles(values,field,surface,expanded,complete){
 return values.map(value=>{
  const s=surface.filter(a=>a[field]===value),e=expanded.filter(a=>a[field]===value);
  const sIds=new Set(s.map(id));
  const additional=e.filter(a=>!sIds.has(id(a)));
  const hiddenOnly=!s.length&&e.length;
  return {value,surfaceCount:s.length,expandedCount:e.length,surfaceIds:s.map(a=>a.id),expandedOccurrenceIds:e.map(a=>a.id),
   additionalHiddenIds:additional.map(a=>a.id),presence:s.length?'surface-observed':hiddenOnly?complete?'hidden-only-observed':'hidden-observed-surface-unresolved':complete?'not-observed':'undetermined',
   actualForce:null};
 });
}
function projectionReview(h,visible,root,access,complete){
 const exact=visible.filter(v=>!v.dayReference&&v.stem===h.stem).map(v=>v.id);
 const same=visible.filter(v=>!v.dayReference&&v.stem!==h.stem&&v.element===h.element).map(v=>v.id);
 const dayReference=visible.some(v=>v.dayReference&&v.stem===h.stem);
 const slot=root?.get(h.id),a=access?.get(h.id);
 const status=exact.length?'exact-projection-observed':same.length?'same-element-other-stem-observed':dayReference?'day-reference-match-only':complete?'no-external-match-observed':'unresolved-missing-hour';
 if(slot&&a){
  const setEqual=(x,y)=>key([...x].sort())===key([...y].sort());
  if(slot.position!==h.position||a.position!==h.position||slot.stem!==h.stem||slot.role!==h.hiddenRole||a.stem!==h.stem||a.role!==h.hiddenRole||!setEqual(slot.exactProjectionIds,exact)||!setEqual(a.projections.map(p=>p.visibleId),exact)||!setEqual(slot.sameElementOtherStemIds,same)||slot.dayReferenceMatches!==dayReference)throw Error('hidden projection provenance mismatch');
 }
 return {status,coverage:complete?'complete':'partial',exactProjectionIds:exact,sameElementOtherStemIds:same,dayReferenceMatches:dayReference,
  nativeAccess:slot&&a?{slotState:slot.state,accessContext:a.accessContext,localSubstantialObserved:a.localSubstantialObserved,
   clashIds:copy(slot.clashIds),competingTargetFormationIds:copy(slot.competingTargetFormationIds),externalRootIds:copy(a.externalRootIds),nativeContextOnly:true,actualAccess:null}:null,
  actualProjectionEffect:null};
}
function enumerate(rule,actors){
 const candidates=rule.roles.map(g=>actors.filter(a=>g.includes(a.tenGod)));
 const witnesses=[];
 function visit(i,chosen){
  if(i===candidates.length){
   witnesses.push(chosen.map(id));return;
  }
  for(const a of candidates[i]){
   if(chosen.some(x=>id(x)===id(a)))continue;
   const rows=[...chosen,a];
   if(!rule.edges.every(([from,to,kind])=>{
    if(!rows[from]||!rows[to])return true;
    const r=elementRelation(rows[from].element,rows[to].element);
    return r.type===kind&&r.direction==='left-to-right';
   }))continue;
   visit(i+1,rows);
  }
 }
 visit(0,[]);return witnesses;
}
function roleScope(ids,byId,principalIds){
 const additional=ids.filter(x=>!principalIds.has(x)&&byId.get(x)?.layer==='hidden');
 const layers=ids.map(x=>byId.get(x)?.layer);
 const positions=uniq(ids.map(x=>byId.get(x).position));
 const sameBranch=positions.length===1&&layers.every(x=>x==='hidden');
 const depth=!additional.length?'surface':additional.some(x=>byId.get(x).hiddenRole==='residual')?'hidden-residual':'hidden-middle';
 return {visibility:additional.length?'hidden-required':'surface',depth,additionalHiddenIds:additional,placement:sameBranch?'within-single-branch':positions.length===1?'same-pillar':positions.length===ids.length?'across-distinct-pillars':'across-pillars',
  roles:additional.map(x=>byId.get(x).hiddenRole)};
}
function edgeReviewer(native,actors){
 const actions=index(native?.supply.actions,'edgeId'),within=new Map((native?.access.withinBranch??[]).map(x=>[key([x.from,x.to,x.kind]),x]));
 const dict=new Map();
 const review=(from,to,kind)=>{
  const k=key([from,to,kind]);if(dict.has(k))return dict.get(k).id;
  const a=actors.get(from),b=actors.get(to);
  const sameBranch=a.layer==='hidden'&&b.layer==='hidden'&&a.position===b.position;
  const action=actions.get(from+'>'+to),local=within.get(k);
  if(sameBranch&&action)throw Error('same branch unexpectedly has independent native action');
  if(action&&(action.from!==from||action.to!==to||action.kind!==kind||action.effective!==null))throw Error('action provenance mismatch');
  if(local&&(!sameBranch||local.graphEdge!==false||local.effective!==null))throw Error('within-branch provenance mismatch');
  const edgeReviewId="SC"+(dict.size+1);
  dict.set(k,{id:edgeReviewId,from,to,kind,placement:sameBranch?'within-single-branch':a.position===b.position?'same-pillar':'across-pillars',
   evidenceStatus:sameBranch?(local?'native-within-branch-context':'within-branch-element-context'):action?'native-action-context':native?'native-action-not-returned':'native-context-unavailable',
   nativeAction:action?{edgeId:action.edgeId,sourceBasis:action.sourceBasis,targetAccess:action.targetAccess,contextBlockers:copy(action.contextBlockers),
    relativeProfile:action.relativeProfile??null,generationScreen:action.generationScreen??null,sourceGroundedPathIds:copy(action.sourceGroundedPathIds),sourceScreenedPathIds:copy(action.sourceScreenedPathIds),actualEffect:null}:null,
   graphEdge:action?true:sameBranch?false:null,actualEffect:null});
  return edgeReviewId;
 };
 return {review,rows:()=>[...dict.values()]};
}
function functionalReview(rules,functional,surface,expanded,complete,reviewer,localRows){
 const byId=index(expanded),principalIds=new Set(surface.filter(a=>a.layer==='branch').map(id));
 const source=index(functional?.patterns),ruleIndex=index(rules);
 const functionalComparisons=[],localWitnessReviews=[];
 function witness(rule,ids,sourceRow){
  const {visibility,depth,additionalHiddenIds,placement,roles}=roleScope(ids,byId,principalIds);
  const nativeWitnessIndices=(sourceRow?.witnesses??[]).flatMap((w,i)=>key(w.participantIds)===key(ids)?[i]:[]);
  return {actorIds:ids,visibility,depth,additionalHiddenIds,additionalHiddenRoles:roles,placement,nativeWitnessIndices,
   edgeReviewIds:rule.edges.map(([from,to,kind])=>reviewer.review(ids[from],ids[to],kind)),actualEffect:null};
 }
 for(const rule of rules){
  const s=enumerate(rule,surface),e=enumerate(rule,expanded),sKeys=new Set(s.map(key)),eKeys=new Set(e.map(key));
  if(s.some(ids=>!eKeys.has(key(ids))))throw Error('surface witness missing from expanded inventory');
  const h=e.filter(ids=>!sKeys.has(key(ids))),sourceRow=source.get(rule.id);
  const exactNative=new Set((sourceRow?.witnesses??[]).map(w=>key(w.participantIds)));
  // Preserve all exact native-linked tuples, including hidden ones beyond
  // sampling. Only the non-native hidden examples are capped, and counts
  // always report the complete enumerated evidence.
  const nativeHidden=h.filter(ids=>exactNative.has(key(ids)));
  const participantKind=ids=>ids.every(x=>byId.get(x).layer==='hidden')?'hidden-only':'visible-and-hidden';
  const nativeKinds=new Set(nativeHidden.map(participantKind)),nonNative=h.filter(ids=>!exactNative.has(key(ids)));
  const coverageExamples=['visible-and-hidden','hidden-only'].filter(k=>!nativeKinds.has(k)).flatMap(k=>{const ex=nonNative.find(ids=>participantKind(ids)===k);return ex?[ex]:[];});
  const coverageKeys=new Set(coverageExamples.map(key));
  const sampleKeys=new Set([...nativeHidden,...coverageExamples,...nonNative.filter(ids=>!coverageKeys.has(key(ids))).slice(0,SAMPLE_LIMIT-coverageExamples.length)].map(key));
  const samples=h.filter(ids=>sampleKeys.has(key(ids)));
  const byRole={principal:0,middle:0,residual:0},byDepth={'hidden-middle':0,'hidden-residual':0},byPlacement={},byParticipants={'visible-and-hidden':0,'hidden-only':0},byParticipantDepth=Object.fromEntries(Object.keys(byParticipants).map(k=>[k,{'hidden-middle':0,'hidden-residual':0}]));
  for(const ids of h){
   const w=roleScope(ids,byId,principalIds);
   for(const role of uniq(w.roles))byRole[role]++;
   byDepth[w.depth]++;byParticipants[participantKind(ids)]++;byParticipantDepth[participantKind(ids)][w.depth]++;
   byPlacement[w.placement]=(byPlacement[w.placement]??0)+1;
  }
  functionalComparisons.push({patternId:rule.id,name:rule.name,sourcePatternStatus:sourceRow?.status??null,
   surfaceStatus:matchesStatus(s.length,complete),expandedStatus:matchesStatus(e.length,complete),
   contrast:s.length?h.length?'surface-with-hidden-additions':'surface-no-hidden-additions-observed':h.length?complete?'hidden-required-only':'hidden-observed-surface-unresolved':complete?'not-observed':'undetermined',
   surfaceWitnessCount:s.length,expandedWitnessCount:e.length,additionalHiddenWitnessCount:h.length,hiddenRoleWitnessCounts:byRole,hiddenDepthCounts:byDepth,hiddenParticipantCounts:byParticipants,hiddenParticipantDepthCounts:byParticipantDepth,hiddenPlacementCounts:byPlacement,
   surfaceWitnesses:s.map(ids=>witness(rule,ids,sourceRow)),
   hiddenWitnessExamples:samples.map(ids=>witness(rule,ids,sourceRow)),hiddenWitnessOmittedCount:h.length-samples.length,
   unmatchedNativeWitnessIndices:(sourceRow?.witnesses??[]).flatMap((w,i)=>eKeys.has(key(w.participantIds))?[]:[i]),
   actualFormation:null});
 }
 for(const local of localRows??[]){
  const rule=ruleIndex.get(local.patternId);
  if(!rule)throw Error('unbound position pattern definition');
  localWitnessReviews.push({positionPatternId:local.id,patternId:local.patternId,position:local.position,
   witnesses:local.witnesses.map((w,i)=>({positionWitnessIndex:i,...witness(rule,w.participants.map(a=>a.nativeActorId),source.get(rule.id))})),actualFormation:null});
 }
 return {functionalComparisons,localWitnessReviews};
}
export function projectStructureContrast(prepared,{birthBasis,functional,positionPatterns}){
 const p=validateNatalPillars(prepared.saju),completeHour=!!p.hour;
 const base={version:STRUCTURE_CONTRAST_VERSION,completeHour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['surface-branch-principal-single-alias','expanded-not-additive-to-surface','day-reference-excluded-from-functional-roles','counts-not-weighted-strength','hidden-principal-represented-not-necessarily-projected','same-element-not-exact-projection','within-branch-not-independent-action','native-context-not-effective-action','exact-native-witness-identity-only','hidden-examples-not-a-probability-or-priority','no-formation-confirmation']};
 const empty=()=>({...base,status:'restricted',nativeContextStatus:'unavailable',inventory:null,elementProfiles:[],tenGodProfiles:[],hourElementContrast:null,functionalComparisons:[],localWitnessReviews:[],edgeReviews:[],summary:null});
 if(birthBasis!=='verified-chart')return empty();
 const rows=buildPositionInventory(p),visible=rows.map(r=>r.visible),
  surface=rows.flatMap(r=>[r.visible,{...r.branch,nativeActorId:r.principalId}]),expanded=rows.flatMap(r=>[r.visible,...r.hidden]);
 const native=nativeContext(prepared,completeHour);
 const rootSlots=index(native?.root.slots),rootOccurrences=index(native?.root.occurrences),accessSlots=index(native?.access.slots);
 const hidden=rows.flatMap(r=>r.hidden.map(h=>({...copy(h),surfaceAliasId:h.id===r.principalId?r.branch.id:null,
  branchGlyph:r.branch.glyph,projection:projectionReview(h,visible,rootSlots,accessSlots,completeHour)})));
 const visibleRoots=visible.map(v=>{
  const root=rootOccurrences.get(v.id);
  return {actorId:v.id,rootObservation:root?{roots:copy(root.roots),uncontestedRootIds:copy(root.uncontestedRootIds),contestedRootIds:copy(root.contestedRootIds),rootAxes:copy(root.rootAxes),seasonal:copy(root.seasonal),contexts:copy(root.contexts),actualRootEffect:null}:null};
 });
 const elementProfiles=membershipProfiles(ELEMENTS,'element',surface,expanded,completeHour);
 const functionalSurface=surface.filter(a=>!a.dayReference),functionalExpanded=expanded.filter(a=>!a.dayReference);
 const tenGodProfiles=membershipProfiles(TEN_GODS,'tenGod',functionalSurface,functionalExpanded,completeHour);
 const hour=visible.find(v=>v.position==='hour');
 const hourElementContrast=hour?{
  anchorId:hour.id,element:hour.element,profileValue:hour.element,
  surfaceUnique:elementProfiles.find(x=>x.value===hour.element).surfaceCount===1,
  expandedUnique:elementProfiles.find(x=>x.value===hour.element).expandedCount===1,
  sameStemHiddenIds:hidden.filter(h=>h.stem===hour.stem).map(h=>h.id),
  sameElementOtherStemHiddenIds:hidden.filter(h=>h.element===hour.element&&h.stem!==hour.stem).map(h=>h.id),
  actualFormation:null}:null;
 const reviewer=edgeReviewer(native,index(expanded));
 const comparisons=functionalReview(listFunctionalPatterns(),functional,functionalSurface,functionalExpanded,completeHour,reviewer,positionPatterns?.pillarPatterns);
 return {...base,status:completeHour?'diagnostic':'partial',nativeContextStatus:native?(completeHour?'diagnostic':'partial'):'unavailable',
  inventory:{surfaceSlotCount:surface.length,expandedOccurrenceCount:expanded.length,dayReferenceId:visible.find(v=>v.dayReference).id,
   surfaceAliases:surface.map(a=>({surfaceId:a.id,occurrenceId:id(a)})),hiddenOccurrences:hidden,visibleRoots},elementProfiles,tenGodProfiles,hourElementContrast,
  ...comparisons,summary:{surfaceMatchedPatternIds:comparisons.functionalComparisons.filter(x=>x.surfaceWitnessCount>0).map(x=>x.patternId),
   hiddenRequiredOnlyPatternIds:comparisons.functionalComparisons.filter(x=>x.contrast==='hidden-required-only').map(x=>x.patternId),
   surfaceWithHiddenAdditionsPatternIds:comparisons.functionalComparisons.filter(x=>x.contrast==='surface-with-hidden-additions').map(x=>x.patternId),
   unresolvedPatternIds:comparisons.functionalComparisons.filter(x=>x.surfaceStatus==='undetermined').map(x=>x.patternId)},edgeReviews:reviewer.rows()};
}
