import {reviewHiddenEndpointWitness} from './hidden-endpoint-conditions.js';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],rooted=new Set(['direct-root-observed','rooted-generation-observed']);
// Source-specific conditional command context; not a grant of hidden
// acting capacity, nor a vote across duplicated computational modes.
export function reviewHiddenSourceCommand(w,projected,scope,command){
 const row=reviewHiddenEndpointWitness(w,projected,scope);
 if(!row?.hiddenSource)return null;
 const physical=new Map(scope.hidden.filter(h=>h.nativeActorId).map(h=>[h.nativeActorId,h]));
 const sources=unique(row.edges.filter(e=>e.sourceLayer==='hidden').map(e=>e.fromActorId)).map(id=>{
 const h=physical.get(id);if(!h)throw Error('hidden command source missing');
 return {actorId:id,hiddenId:h.id,stem:h.stem,element:h.element,role:h.role,monthAnchorPosition:h.monthAnchorPosition,clashRefs:h.clashRefs,branchContactIds:h.branchContactIds,exactProjectionActorIds:h.exactProjectionActorIds,actualAccess:null};
 });
 const variants=command.variants.map(v=>{
 const matches=sources.map(s=>{
 const m=v.members.find(m=>m.hiddenId===s.hiddenId);
 if(s.monthAnchorPosition&&!m)throw Error('hidden command month member missing');
 return {hiddenId:s.hiddenId,match:!s.monthAnchorPosition?'outside-month':m.match};
 });
 const exact=v.command!==null&&matches.every(m=>m.match==='exact-command-stem');
 return {id:v.id,sourceId:v.sourceId,mode:v.mode,available:v.command!==null,matches,exact,actualCommandEffect:null};
 });
 const bySource=unique(variants.map(v=>v.sourceId)).map(sourceId=>{
 const vs=variants.filter(v=>v.sourceId===sourceId),available=vs.filter(v=>v.available),exact=available.filter(v=>v.exact);
 return {sourceId,availableModes:available.map(v=>v.mode),exactModes:exact.map(v=>v.mode),unavailableModes:vs.filter(v=>!v.available).map(v=>v.mode),state:!available.length?'unavailable':!exact.length?'no-exact-command-context':exact.length===vs.length&&['literal-days','normalized-30'].every(mode=>exact.some(v=>v.mode===mode))?'all-listed-modes-exact':exact.length===available.length?'available-modes-exact-incomplete':'mode-sensitive-exact-context',actualEffect:null};
 });
 const blockers=[];
 if(sources.some(s=>!s.monthAnchorPosition))blockers.push('non-month-hidden-source');
 if(sources.some(s=>s.clashRefs.length))blockers.push('hidden-source-clash-exposure');
 if(row.edges.some(e=>e.kind==='combine'))blockers.push('combination-operation-review');
 if(row.edges.some(e=>e.sourceLayer==='visible'&&!rooted.has(e.sourceBasis)))blockers.push('visible-source-supply-unresolved');
 if(row.edges.some(e=>e.sourceCombinationIds.length||e.targetCombinationIds.length))blockers.push('visible-participant-combination-review');
 if(row.edges.some(e=>e.targetLayer==='hidden'&&(!e.targetMonthAnchor||e.targetHiddenRole==='residual'||e.targetClashRefs.length)))blockers.push('hidden-target-context-review');
 const anyExact=variants.some(v=>v.exact),stableWithinSource=bySource.some(v=>v.state==='all-listed-modes-exact');
 const state=!scope.complete?'scope-incomplete':!variants.some(v=>v.available)?'command-unavailable':!anyExact?'no-exact-command-context':blockers.length?'exact-command-with-other-blockers':stableWithinSource?'source-mode-stable-conditional-context':'mode-dependent-or-incomplete-command-context';
 const novelContext=!row.projectionGrounded&&w.state==='basis-unresolved'&&state==='source-mode-stable-conditional-context';
 const sourceAgreement={exactSourceIds:bySource.filter(s=>s.exactModes.length).map(s=>s.sourceId),opposedSourceIds:bySource.filter(s=>s.availableModes.some(m=>!s.exactModes.includes(m))).map(s=>s.sourceId),incompleteSourceIds:bySource.filter(s=>s.unavailableModes.length||s.availableModes.length<2).map(s=>s.sourceId),allListedSourcesExact:bySource.length>0&&bySource.every(s=>s.state==='all-listed-modes-exact'),actualCommand:null};
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,originalState:w.state,sources,variants,bySource,sourceAgreement,blockers,state,novelContext,actualAccess:null,actualEffect:null};
}
