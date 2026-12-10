import {elementRelation} from '../../src/core/elements.js';
import {joinProjectionDomain} from './v57-projection-domain.mjs';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],rooted=new Set(['direct-root-observed','rooted-generation-observed']),grounded=new Set(['direct-root-route','route-with-indirect-supply']);
const inc=(o,k)=>o[k]=(o[k]??0)+1;
// A physical hidden target can be identified without granting it the
// acting capacity of a visible stem. This predicate is intentionally
// directional: it cannot establish a hidden source or an effective
// generation/control of a hidden constituent.
export function reviewHiddenEndpointWitness(w,projected,scope){
 const {complete,profiles,hidden}=scope;
 const byProfile=new Map(profiles.map(p=>[p.actorId,p])),byHidden=new Map(hidden.filter(h=>h.nativeActorId).map(h=>[h.nativeActorId,h]));
 const participant=id=>{
 const p=byProfile.get(id),h=byHidden.get(id);
 if(Boolean(p)===Boolean(h))throw Error('hidden endpoint occurrence mismatch');
 return p?{layer:'visible',element:p.element,profile:p}:{layer:'hidden',element:h.element,hidden:h};
 };
 const edges=w.edges.map(e=>{
 const from=participant(e.fromActorId),to=participant(e.toActorId);
 const relation=elementRelation(from.element,to.element);
 const literalDirection=e.kind==='combine'?null:relation.type===e.kind&&relation.direction==='left-to-right';
 if(literalDirection===false)throw Error('hidden endpoint direction mismatch');
 return {edgeId:e.edgeId,kind:e.kind,fromActorId:e.fromActorId,toActorId:e.toActorId,sourceLayer:from.layer,targetLayer:to.layer,literalDirection,
 sourceBasis:from.profile?.basis??null,sourceRootIds:from.profile?.rootIds??[],sourceGenerationIds:from.profile?.rootedGenerationIds??[],sourceCombinationIds:from.profile?.combinationContactIds??[],
 sourcePressureActorIds:unique(e.protections?.map(p=>p.threatActorId)??[]),
 targetHiddenId:to.hidden?.id??null,targetMonthAnchor:to.hidden?.monthAnchorPosition??null,targetHiddenRole:to.hidden?.role??null,targetClashRefs:to.hidden?.clashRefs??[],targetBranchContactIds:to.hidden?.branchContactIds??[],targetExactProjectionActorIds:to.hidden?.exactProjectionActorIds??[],targetCombinationIds:to.profile?.combinationContactIds??[],actualEffect:null};
 });
 if(!edges.some(e=>e.sourceLayer==='hidden'||e.targetLayer==='hidden'))return null;
 const projectionGrounded=projected?.alternatives.some(a=>a.state==='projected-route-grounded')??false;
 const hiddenSource=edges.some(e=>e.sourceLayer==='hidden'),hiddenTargets=edges.filter(e=>e.targetLayer==='hidden');
 const blockers=[];
 if(hiddenSource)blockers.push('hidden-source-access-required');
 if(edges.some(e=>e.kind==='combine'))blockers.push('combination-operation-review');
 if(edges.some(e=>e.sourceLayer==='visible'&&!rooted.has(e.sourceBasis)))blockers.push('visible-source-supply-unresolved');
 if(hiddenTargets.some(e=>!e.targetMonthAnchor))blockers.push('non-month-hidden-target');
 if(hiddenTargets.some(e=>e.targetHiddenRole==='residual'))blockers.push('residual-hidden-target');
 if(hiddenTargets.some(e=>e.targetClashRefs.length))blockers.push('hidden-target-clash-exposure');
 if(edges.some(e=>e.sourceCombinationIds.length||e.targetCombinationIds.length))blockers.push('visible-participant-combination-review');
 const state=!complete?'scope-incomplete':hiddenSource?'hidden-source-access-required':edges.some(e=>e.kind==='combine')?'combination-operation-review':blockers.includes('visible-source-supply-unresolved')?'visible-source-supply-unresolved':blockers.length?'hidden-target-context-review':'rooted-visible-to-month-hidden-target';
 const novelContext=state==='rooted-visible-to-month-hidden-target'&&!grounded.has(w.state)&&!projectionGrounded;
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,originalState:w.state,projectionGrounded,edges,hiddenSource,hiddenTargetIds:unique(hiddenTargets.map(e=>e.targetHiddenId)),blockers,state,novelContext,actualAccess:null,actualEffect:null,actualRescue:null};
}
function bucket(){return {originalWitnesses:0,hiddenEndpointWitnesses:0,states:{},blockers:{},novelContexts:0,novelByKind:{},novelByFamily:{},novelByRule:{},novelSourcePressure:0,novelOtherTargetContacts:0};}
function add(b,w,row,family){
 b.originalWitnesses++;if(!row)return;
 b.hiddenEndpointWitnesses++;inc(b.states,row.state);for(const x of row.blockers)inc(b.blockers,x);
 if(row.novelContext){b.novelContexts++;inc(b.novelByKind,w.kind);inc(b.novelByFamily,family);inc(b.novelByRule,w.ruleId);
 if(row.edges.some(e=>e.sourcePressureActorIds.length))b.novelSourcePressure++;
 if(row.edges.some(e=>e.targetBranchContactIds.length))b.novelOtherTargetContacts++;
 }
}
export function createHiddenEndpointAudit(){
 const all=bucket(),current=bucket(),chartPresence={hiddenEndpoint:0,novelContext:0};let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,can=classical.resource.base.synthesis.comparison.interaction.synthesis,v3=can.base,access=v3.hidden.transit.access,cap=access.capacity;
 let seen=false,novel=false;
 for(const f of cap.frames){
 const raw=cap.v2.review.pattern.frames[f.index];
 for(const [j,s] of f.scenarios.entries()){
 const h=access.frames[f.index].scenarios[j],p=v3.hidden.frames[f.index].scenarios[j];
 if(key(s.activeLayers)!==key(h.activeLayers)||key(s.activeLayers)!==key(p.activeLayers))throw Error('hidden endpoint audit scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,hidden:h.hidden};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('hidden endpoint candidate missing');
 for(const {original:w,projected} of joinProjectionDomain(c,pc,rc,h.hidden)){
 const row=reviewHiddenEndpointWitness(w,projected,scope);
 add(all,w,row,rc.family);if(j===f.scenarios.length-1)add(current,w,row,rc.family);
 if(row)seen=true;if(row?.novelContext)novel=true;
 }
 }
 }
 }
 if(seen)chartPresence.hiddenEndpoint++;if(novel)chartPresence.novelContext++;charts++;
 },summary(){return {charts,all,current,chartPresence,scope:'directional-physical-hidden-target-context-not-access-or-effective-action',actualSelection:null};}};
}
