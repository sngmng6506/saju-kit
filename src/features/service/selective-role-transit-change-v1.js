import {analyzeSelectiveRoleResidualSupply,SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION} from './selective-role-residual-supply-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';
export const SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION='selective-role-transit-change-v1-preview';
const key=JSON.stringify,setKey=xs=>key([...xs].sort()),subset=(a,b)=>a.every(x=>b.includes(x)),diff=(a,b)=>a.filter(x=>!b.includes(x)),unique=xs=>[...new Set(xs)];
const changes=(before,after)=>({added:diff(after,before),lost:diff(before,after)});
const changed=d=>d.added.length>0||d.lost.length>0;
// Compare the same exact occurrence only; a new context is not recovery.
export function compareResidualRoleProfiles(before,after,complete){
 if(before.actorId!==after.actorId||before.layer!==after.layer)throw Error('role transit participant changed');
 const direct=changes(before.directRootIds,after.directRootIds),context=changes(before.directContextIds,after.directContextIds),screened=changes(before.screenedPhysicalRootIds,after.screenedPhysicalRootIds),donors=changes(before.screenedDonorIds,after.screenedDonorIds),projection=changes(before.projectionReviews.map(p=>p.actorId),after.projectionReviews.map(p=>p.actorId)),combination=changes(before.combinationContactIds,after.combinationContactIds);
 const oldDonors=new Map(before.donors.map(d=>[d.actorId,d])),oldProjection=new Map(before.projectionReviews.map(d=>[d.actorId,d]));
 const donorChanges=after.donors.flatMap(d=>{
 const p=oldDonors.get(d.actorId);
 const roots=changes(p?.physicalRootIds??[],d.physicalRootIds),controllers=changes(p?.controllerIds??[],d.controllerIds),contacts=changes(p?.combinationContactIds??[],d.combinationContactIds);
 return !p||changed(roots)||changed(controllers)||changed(contacts)||p.eligibleUnderRestrictedDonorScreen!==d.eligibleUnderRestrictedDonorScreen?[{actorId:d.actorId,previousEligible:p?.eligibleUnderRestrictedDonorScreen??null,currentEligible:d.eligibleUnderRestrictedDonorScreen,roots,controllers,contacts,actualSupplyChange:null}]:[];
 });
 const projectionChanges=after.projectionReviews.flatMap(d=>{
 const p=oldProjection.get(d.actorId),roots=changes(p?.physicalRootIds??[],d.physicalRootIds),contacts=changes(p?.combinationContactIds??[],d.combinationContactIds);
 return !p||changed(roots)||changed(contacts)?[{actorId:d.actorId,roots,contacts,actualSubstitution:null}]:[];
 });
 const gain=[direct,context,screened,donors,projection].some(d=>d.added.length),loss=[direct,context,screened,donors,projection].some(d=>d.lost.length);
 return {actorId:after.actorId,previousState:before.state,currentState:after.state,direct,context,screened,donors,projection,combination,donorChanges,projectionChanges,state:!complete?'scope-incomplete':gain&&loss?'mixed-supply-context-change':gain?'additional-supply-context':loss?'reduced-supply-context':changed(combination)||donorChanges.length||projectionChanges.length||before.state!==after.state?'contact-or-screen-review':'unchanged-covered-context',actualRecovery:null,actualForceChange:null};
}
function compareScenarios(before,after,kind){
 if(!subset(before.activeLayers,after.activeLayers))throw Error('role transit invalid layer comparison');
 const old=new Map(before.reviews.map(r=>[r.contextId,r])),next=new Map(after.reviews.map(r=>[r.contextId,r]));
 const complete=before.completeScope&&after.completeScope;
 const newContextIds=after.reviews.filter(r=>!old.has(r.contextId)).map(r=>r.contextId),missingContextIds=before.reviews.filter(r=>!next.has(r.contextId)).map(r=>r.contextId);
 const matched=after.reviews.flatMap(r=>{
 const p=old.get(r.contextId);if(!p)return [];
 return [{contextId:r.contextId,restricted:compareResidualRoleProfiles(p.restricted,r.restricted,complete),preserved:compareResidualRoleProfiles(p.preserved,r.preserved,complete),sharedSupplyRoots:changes(p.sharedScreenedSupplyRootIds,r.sharedScreenedSupplyRootIds),preservedDistinctRoots:changes(p.preservedDistinctRootIds,r.preservedDistinctRootIds),actualPreservation:null}];
 });
 return {kind,fromLayers:before.activeLayers,toLayers:after.activeLayers,addedLayers:diff(after.activeLayers,before.activeLayers),completeScope:complete,newContextIds,missingContextIds,matched,actualOutcome:null};
}
export function roleSupplyConditionSets(rows,predicate,complete){
 // Rows only include scenarios in which the exact context is present.
 const yes=rows.filter(r=>predicate(r.review)).map(r=>r.activeLayers),no=rows.filter(r=>!predicate(r.review)).map(r=>r.activeLayers);
 return {observedLayerSets:yes,notObservedLayerSets:complete?no:[],unresolvedLayerSets:complete?[]:no,minimalObservedLayerSets:minimalLayerSets(yes),nonmonotone:complete?yes.some(a=>no.some(b=>subset(a,b))):null,actualEffect:null};
}
export function projectSelectiveRoleTransitChanges(base){
 const frames=base.frames.map(f=>{
 const empty={index:f.index,target:f.target,status:f.status,baselineToCurrent:null,layerComparisons:[],dependencies:[],actualOutcome:null};
 if(!f.scenarios.length)return empty;
 const available=unique(f.scenarios.flatMap(s=>s.activeLayers)),bySet=new Map(f.scenarios.map(s=>[setKey(s.activeLayers),s]));
 const baseline=bySet.get('[]'),current=bySet.get(setKey(available));
 if(!baseline||!current||bySet.size!==2**available.length)throw Error('role transit subset coverage');
 const layerComparisons=[];
 for(const s of f.scenarios)for(const l of available.filter(l=>!s.activeLayers.includes(l))){
 const next=bySet.get(setKey([...s.activeLayers,l]));
 if(!next)throw Error('role transit missing subset');
 layerComparisons.push(compareScenarios(s,next,'single-layer-addition'));
 }
 const ids=unique(f.scenarios.flatMap(s=>s.reviews.map(r=>r.contextId)));
 const dependencies=ids.map(contextId=>{
 const rows=f.scenarios.flatMap(s=>{const review=s.reviews.find(r=>r.contextId===contextId);return review?[{activeLayers:s.activeLayers,review}]:[];});
 const first=rows[0].review,complete=f.scenarios.every(s=>s.completeScope);
 const presenceLayerSets=rows.map(r=>r.activeLayers),outsideContextLayerSets=f.scenarios.filter(s=>!s.reviews.some(r=>r.contextId===contextId)).map(s=>s.activeLayers);
 const of=role=>({direct:roleSupplyConditionSets(rows,r=>r[role].directRootIds.length>0,complete),screenedDonor:roleSupplyConditionSets(rows,r=>r[role].screenedDonorIds.length>0,complete),exactProjection:roleSupplyConditionSets(rows,r=>r[role].projectionReviews.length>0,complete)});
 return {contextId,motif:first.motif,candidateIds:first.candidateIds,presenceLayerSets,outsideContextLayerSets,minimalPresenceLayerSets:minimalLayerSets(presenceLayerSets),restricted:of('restricted'),preserved:of('preserved'),distinctPreservedRoot:roleSupplyConditionSets(rows,r=>r.preservedDistinctRootIds.length>0,complete),actualRecovery:null};
 });
 return {...empty,baselineToCurrent:compareScenarios(baseline,current,'baseline-to-current'),layerComparisons,dependencies};
 });
 return {version:SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION,status:base.status,completeHour:base.completeHour,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['within-target-layer-subsets-not-chronological-transitions','new-context-not-recovery','same-occurrence-comparisons-only','outside-context-not-supply-absence','partial-scope-not-negative-evidence','screen-change-not-actual-force-change','minimal-sets-not-upward-closed','no-final-role-selection']};
}
export function analyzeSelectiveRoleTransitChanges(input){
 if(!input||input.policy!==SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION||input.target!==undefined)throw new SajuError('selective-role-transit-change-input','선택적 역할 행운 변화 정책과 시점을 확인해 주세요.');
 const base=analyzeSelectiveRoleResidualSupply({...input,policy:SELECTIVE_ROLE_RESIDUAL_SUPPLY_VERSION});
 return {...projectSelectiveRoleTransitChanges(base),base};
}
