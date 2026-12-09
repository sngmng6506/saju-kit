import {analyzeHiddenActionAccess,HIDDEN_ACTION_ACCESS_VERSION} from './hidden-action-access-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';
export const HIDDEN_TRANSIT_CHANGE_VERSION='hidden-transit-change-v1-preview';
const key=JSON.stringify,setKey=xs=>key([...xs].sort()),subset=(a,b)=>a.every(x=>b.includes(x));
const diff=(a,b)=>a.filter(x=>!b.includes(x));
const union=xs=>[...new Set(xs)];
const clear=h=>h.unclashedExactProjectionActorIds.length>0;
function conditionSets(rows,predicate,complete){
 const yes=rows.filter(r=>predicate(r.hidden)).map(r=>r.activeLayers);
 const no=rows.filter(r=>!predicate(r.hidden)).map(r=>r.activeLayers);
 const nonmonotone=rows.some(a=>predicate(a.hidden)&&rows.some(b=>subset(a.activeLayers,b.activeLayers)&&!predicate(b.hidden)));
 return {observedLayerSets:yes,notObservedLayerSets:complete?no:[],unresolvedLayerSets:complete?[]:no,minimalObservedLayerSets:minimalLayerSets(yes),nonmonotone,actualEffect:null};
}
function compareHidden(before,after,kind){
 if(!subset(before.activeLayers,after.activeLayers))throw Error('hidden transit scope mismatch');
 const old=new Map(before.hidden.map(h=>[h.id,h]));
 const next=new Map(after.hidden.map(h=>[h.id,h]));
 if([...old.keys()].some(id=>!next.has(id)))throw Error('hidden transit physical occurrence disappeared');
 const changes=[];
 for(const h of after.hidden){
 const b=old.get(h.id);
 if(!b)continue;
 const addedProjectionActorIds=diff(h.exactProjectionActorIds,b.exactProjectionActorIds);
 const gainedClearActorIds=diff(h.unclashedExactProjectionActorIds,b.unclashedExactProjectionActorIds);
 const lostClearActorIds=diff(b.unclashedExactProjectionActorIds,h.unclashedExactProjectionActorIds);
 const addedClashRefs=diff(h.clashRefs,b.clashRefs),addedBranchContactIds=diff(h.branchContactIds,b.branchContactIds);
 const priorBridges=new Map(b.bridges.map(x=>[x.actorId,x]));
 const bridgeChanges=h.bridges.flatMap(x=>{
 const p=priorBridges.get(x.actorId);
 if(!p)return [{actorId:x.actorId,rootId:x.rootId,match:x.match,dayReference:x.dayReference,change:'new-bridge',previousUnclashedSubstantial:null,currentUnclashedSubstantial:x.unclashedSubstantial,addedCombinationContactIds:x.combinationContactIds,actualEffect:null}];
 const addedCombinationContactIds=diff(x.combinationContactIds,p.combinationContactIds);
 return p.unclashedSubstantial!==x.unclashedSubstantial||addedCombinationContactIds.length?[{actorId:x.actorId,rootId:x.rootId,match:x.match,dayReference:x.dayReference,change:'bridge-context-changed',previousUnclashedSubstantial:p.unclashedSubstantial,currentUnclashedSubstantial:x.unclashedSubstantial,addedCombinationContactIds,actualEffect:null}]:[];
 });
 if(!addedProjectionActorIds.length&&!gainedClearActorIds.length&&!lostClearActorIds.length&&!addedBranchContactIds.length&&!bridgeChanges.length&&b.state===h.state)continue;
 const firstProjection=b.exactProjectionObserved===false&&h.exactProjectionObserved===true;
 changes.push({hiddenId:h.id,nativeActorId:h.nativeActorId,scope:h.scope,role:h.role,monthAnchorPosition:h.monthAnchorPosition,previousState:b.state,currentState:h.state,addedProjectionActorIds,gainedClearActorIds,lostClearActorIds,addedClashRefs,addedBranchContactIds,bridgeChanges,projectionChange:firstProjection?'first-covered-projection':addedProjectionActorIds.length?(b.exactProjectionObserved===null?'projection-observed-prior-unknown':'additional-projection'):'no-added-projection',actualActivation:null,actualForceChange:null});
 }
 return {kind,fromLayers:before.activeLayers,toLayers:after.activeLayers,addedLayers:diff(after.activeLayers,before.activeLayers),completeScope:before.completeScope&&after.completeScope,newHiddenIds:after.hidden.filter(h=>!old.has(h.id)).map(h=>h.id),changes,actualOutcome:null};
}
export function projectHiddenTransitChanges(access){
 const frames=access.frames.map(f=>{
 const empty={index:f.index,target:f.target,status:f.status,baselineToCurrent:null,layerComparisons:[],dependencies:[],actualOutcome:null};
 if(!f.scenarios.length)return empty;
 const layers=access.capacity.v2.review.pattern.frames[f.index].layers.filter(l=>l.pillar).map(l=>l.id);
 const bySet=new Map(f.scenarios.map(s=>[setKey(s.activeLayers),s]));
 const baseline=bySet.get('[]'),current=bySet.get(setKey(layers));
 if(!baseline||!current||bySet.size!==2**layers.length)throw Error('hidden transit subset coverage mismatch');
 const layerComparisons=[];
 for(const s of f.scenarios)for(const l of layers.filter(l=>!s.activeLayers.includes(l))){
 const next=bySet.get(setKey([...s.activeLayers,l]));
 if(!next)throw Error('hidden transit next subset missing');
 layerComparisons.push(compareHidden(s,next,'single-layer-addition'));
 }
 const dependencies=current.hidden.map(h=>{
 const rows=f.scenarios.flatMap(s=>{const hidden=s.hidden.find(x=>x.id===h.id);return hidden?[{activeLayers:s.activeLayers,hidden}]:[];});
 if(rows.length!==2**(layers.length-h.requiredTransitLayers.length))throw Error('hidden transit occurrence coverage mismatch');
 const exact=conditionSets(rows,x=>x.exactProjectionActorIds.length>0,current.completeScope);
 const substantial=conditionSets(rows,clear,current.completeScope);
 const actorIds=union(rows.flatMap(r=>r.hidden.exactProjectionActorIds));
 const perActor=actorIds.map(actorId=>({actorId,exact:conditionSets(rows,x=>x.exactProjectionActorIds.includes(actorId),current.completeScope),substantial:conditionSets(rows,x=>x.unclashedExactProjectionActorIds.includes(actorId),current.completeScope)}));
 const baselineRow=baseline.hidden.find(x=>x.id===h.id);
 return {hiddenId:h.id,nativeActorId:h.nativeActorId,scope:h.scope,role:h.role,monthAnchorPosition:h.monthAnchorPosition,requiredTransitLayers:h.requiredTransitLayers,presenceLayerSets:rows.map(r=>r.activeLayers),baselineState:baselineRow?.state??null,currentState:h.state,exact,substantial,perActor,actualActivation:null};
 });
 return {...empty,baselineToCurrent:compareHidden(baseline,current,'baseline-to-current'),layerComparisons,dependencies};
 });
 return {version:HIDDEN_TRANSIT_CHANGE_VERSION,status:access.status,completeHour:access.completeHour,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['within-frame-available-layer-subsets','physical-presence-not-access','exact-projection-not-effective-activation','clear-projection-screen-not-force','minimal-sets-not-upward-closure','missing-scope-not-absence','new-transit-hidden-not-free-actor','contact-not-confirmed-destruction','no-final-pattern-change']};
}
export function analyzeHiddenTransitChanges(input){
 if(!input||input.policy!==HIDDEN_TRANSIT_CHANGE_VERSION||input.target!==undefined)throw new SajuError('hidden-transit-change-input','지장간 행운 변화 정책과 시점을 확인해 주세요.');
 const access=analyzeHiddenActionAccess({...input,policy:HIDDEN_ACTION_ACCESS_VERSION});
 return {...projectHiddenTransitChanges(access),access};
}
