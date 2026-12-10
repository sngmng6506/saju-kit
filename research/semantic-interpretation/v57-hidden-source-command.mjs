import {reviewHiddenEndpointWitness} from '../../src/features/pattern/hidden-endpoint-conditions.js';
import {joinProjectionDomain} from './v57-projection-domain.mjs';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],rooted=new Set(['direct-root-observed','rooted-generation-observed']);
const inc=(o,k)=>o[k]=(o[k]??0)+1;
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
 return {sourceId,availableModes:available.map(v=>v.mode),exactModes:exact.map(v=>v.mode),unavailableModes:vs.filter(v=>!v.available).map(v=>v.mode),state:!available.length?'unavailable':!exact.length?'no-exact-command-context':exact.length===vs.length?'all-listed-modes-exact':exact.length===available.length?'available-modes-exact-incomplete':'mode-sensitive-exact-context',actualEffect:null};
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
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,originalState:w.state,sources,variants,bySource,blockers,state,novelContext,actualAccess:null,actualEffect:null};
}
function bucket(){return {rows:0,states:{},blockers:{},novel:0,novelByKind:{},novelByFamily:{},novelByRule:{},sourceRoles:{},novelSourceRoles:{},exactContexts:0,modeStableContexts:0,exactButProjectionGrounded:0,sourceStates:{}}}
function add(b,row,family,projected){
 b.rows++;inc(b.states,row.state);for(const x of row.blockers)inc(b.blockers,x);
 for(const s of row.sources)inc(b.sourceRoles,s.role);
 for(const s of row.bySource)inc(b.sourceStates,key([s.sourceId,s.state]));
 if(row.variants.some(v=>v.exact)){b.exactContexts++;if(projected?.alternatives.some(a=>a.state==='projected-route-grounded'))b.exactButProjectionGrounded++;}
 if(row.bySource.some(s=>s.state==='all-listed-modes-exact'))b.modeStableContexts++;
 if(row.novelContext){b.novel++;inc(b.novelByKind,row.kind);inc(b.novelByFamily,family);inc(b.novelByRule,row.ruleId);for(const s of row.sources)inc(b.novelSourceRoles,s.role);}
}
export function createHiddenSourceCommandAudit(){
 const all=bucket(),current=bucket(),chartPresence={hiddenSource:0,novel:0};let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,v3=classical.resource.base.synthesis.comparison.interaction.synthesis.base,access=v3.hidden.transit.access,cap=access.capacity;
 let seen=false,novel=false;
 for(const f of cap.frames){
 const raw=cap.v2.review.pattern.frames[f.index];
 for(const [j,s] of f.scenarios.entries()){
 const h=access.frames[f.index].scenarios[j],p=v3.hidden.frames[f.index].scenarios[j],command=v3.command.frames[f.index].scenarios[j];
 if([h,p,command].some(q=>key(q.activeLayers)!==key(s.activeLayers)))throw Error('hidden command scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,hidden:h.hidden};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('hidden command candidate missing');
 for(const {original:w,projected} of joinProjectionDomain(c,pc,rc,h.hidden)){
 const row=reviewHiddenSourceCommand(w,projected,scope,command);if(!row)continue;
 add(all,row,rc.family,projected);if(j===f.scenarios.length-1)add(current,row,rc.family,projected);
 seen=true;if(row.novelContext)novel=true;
 }
 }
 }
 }
 if(seen)chartPresence.hiddenSource++;if(novel)chartPresence.novel++;charts++;
 },summary(){return {charts,all,current,chartPresence,scope:'source-specific-command-context-not-actual-hidden-action',actualSelection:null};}};
}
