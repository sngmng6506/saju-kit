import {reviewHiddenSourceCommand} from '../pattern/hidden-source-command.js';
import {reviewHiddenEndpointWitness} from '../pattern/hidden-endpoint-conditions.js';
import {joinProjectionDomain} from '../pattern/hidden-projection-domain.js';
import {CONDITIONAL_JUDGMENT_V4_VERSION} from './conditional-judgment-v4.js';
import {SajuError} from '../../core/error.js';
export const HIDDEN_ENDPOINT_EVIDENCE_VERSION='hidden-endpoint-evidence-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),unique=xs=>[...new Set(xs)],inc=(o,k)=>o[k]=(o[k]??0)+1;
const bad=()=>new SajuError('hidden-endpoint-evidence-input','V4의 선택된 근거 패킷을 확인해 주세요.');
// No additional chart analysis; the existing V4 selector owns scenario
// and candidate validation. This view retains the exact source IDs.
export function projectHiddenEndpointEvidence(packet,options){
 if(options!==undefined&&(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).some(k=>k!=='includeSourceCommand')||options.includeSourceCommand!==undefined&&typeof options.includeSourceCommand!=='boolean'))throw bad();
 const includeSourceCommand=options?.includeSourceCommand===true;
 if(packet?.version!==CONDITIONAL_JUDGMENT_V4_VERSION||!packet.legacy?.legacy?.legacy)throw bad();
 const v3=packet.legacy,v2=v3.legacy,ev=v2.legacy.evidence;
 const base={version:HIDDEN_ENDPOINT_EVIDENCE_VERSION,status:packet.status,target:packet.target,activeLayers:packet.activeLayers,missingLayers:packet.missingLayers,completeHour:packet.completeHour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['selected-v4-packet-only','novel-conditional-context-not-grounded-route','hidden-source-not-promoted','original-canonical-and-threat-ids-reference-input-packet','no-effective-action-or-selection']};
 if(!ev)return {...base,candidates:[],actors:[],hidden:[],roots:[],contacts:[],...(includeSourceCommand?{sourceCommandIncluded:true,commandVariants:[]}: {})};
 if(includeSourceCommand&&!v3.command)throw Error('hidden source command packet missing');
 const scope={complete:packet.completeHour&&!packet.missingLayers.length,profiles:v2.profiles,hidden:v3.hidden};
 const actors=new Set(),hiddenIds=new Set(),rootIds=new Set(),contactIds=new Set();
 const byProfile=new Map(v2.profiles.map(p=>[p.actorId,p])),byHidden=new Map(v3.hidden.map(h=>[h.id,h])),byNative=new Map(v3.hidden.filter(h=>h.nativeActorId).map(h=>[h.nativeActorId,h]));
 const candidates=v2.candidates.map(c=>{
 const raw=ev.patternCandidates.find(x=>x.candidateId===c.candidateId),projected=v3.projectedCandidates.find(x=>x.candidateId===c.candidateId),can=packet.canonicalCandidates.find(x=>x.candidateId===c.candidateId);
 if(!raw||!projected||!can)throw Error('hidden endpoint packet candidate missing');
 const originalRoutes=new Map(can.routes.flatMap(r=>r.sources.filter(s=>s.type==='original').map(s=>[wk(s),r])));
 const states={},blockers={},sourceStates={},sourceBlockers={},sourceContexts=[];let hiddenEndpointWitnesses=0,hiddenSourceWitnesses=0;
 const contexts=joinProjectionDomain(c,projected,raw,v3.hidden).flatMap(({original:w,raw:r,projected:p})=>{
 const row=reviewHiddenEndpointWitness(w,p,scope);
 if(!row)return [];
 hiddenEndpointWitnesses++;inc(states,row.state);for(const b of row.blockers)inc(blockers,b);
 const source=includeSourceCommand&&row.hiddenSource?reviewHiddenSourceCommand(w,p,scope,v3.command):null;
 if(source){hiddenSourceWitnesses++;inc(sourceStates,source.state);for(const b of source.blockers)inc(sourceBlockers,b);}
 if(!row.novelContext&&!source?.novelContext)return [];
 const route=originalRoutes.get(wk(w));
 if(!route||route.ruleId!==w.ruleId||key(Object.entries(route.roles).sort())!==key(Object.entries(r.roles).sort()))throw Error('hidden endpoint packet original route missing');
 for(const id of Object.values(r.roles)){
 if(byProfile.has(id))actors.add(id);else if(byNative.has(id))hiddenIds.add(byNative.get(id).id);else throw Error('hidden endpoint packet role missing');
 }
 for(const e of row.edges){
 if(e.sourceLayer==='visible')actors.add(e.fromActorId);
 if(e.targetLayer==='visible')actors.add(e.toActorId);
 for(const id of [...e.sourceGenerationIds,...e.sourcePressureActorIds,...e.targetExactProjectionActorIds])actors.add(id);
 for(const id of e.sourceRootIds)rootIds.add(id);
 for(const id of [...e.sourceCombinationIds,...e.targetCombinationIds,...e.targetClashRefs,...e.targetBranchContactIds])contactIds.add(id);
 if(e.targetHiddenId)hiddenIds.add(e.targetHiddenId);
 }
 const refs={roles:r.roles,canonicalRouteId:route.id,threatRouteIds:route.threatRouteIds,unresolvedClassicalConditions:w.unresolvedClassicalConditions};
 if(source?.novelContext){
 for(const h of source.sources){hiddenIds.add(h.hiddenId);for(const id of h.exactProjectionActorIds)actors.add(id);}
 sourceContexts.push({...source,...refs,edges:row.edges,projectionGrounded:row.projectionGrounded});
 }
 return row.novelContext?[{...row,...refs}]:[];
 });
 return {candidateId:c.candidateId,family:raw.family,originalWitnesses:c.witnesses.length,hiddenEndpointWitnesses,states,blockers,contexts,actualFormation:null,...(includeSourceCommand?{sourceCommand:{hiddenSourceWitnesses,states:sourceStates,blockers:sourceBlockers,contexts:sourceContexts}}:{})};
 });
 const hidden=[...hiddenIds].map(id=>{
 const h=byHidden.get(id);if(!h)throw Error('hidden endpoint packet physical target missing');
 for(const id of h.branchContactIds)contactIds.add(id);
 const {bridges,...rest}=h;return rest;
 });
 const actorRows=[...actors].map(id=>{
 const p=byProfile.get(id);if(!p)throw Error('hidden endpoint packet visible participant missing');
 for(const id of p.rootIds)rootIds.add(id);
 for(const id of p.combinationContactIds)contactIds.add(id);
 return {actorId:id,stem:p.stem,element:p.element,scope:p.scope,slot:p.slot,basis:p.basis,rootIds:p.rootIds,combinationContactIds:p.combinationContactIds,actualForce:null};
 });
 const rootIndex=new Map(ev.rootReviews.flatMap(r=>r.roots.map(x=>[x.id,x])));
 const roots=[...rootIds].map(id=>{const r=rootIndex.get(id);if(!r)throw Error('hidden endpoint packet root missing');for(const x of [...r.clashRefs,...r.otherContactRefs])contactIds.add(x);return r;});
 const contactIndex=new Map(ev.contacts.map(c=>[c.id,c]));
 const contacts=[...contactIds].map(id=>{const c=contactIndex.get(id);if(!c)throw Error('hidden endpoint packet contact missing');return c;});
 const commandVariants=includeSourceCommand?v3.command.variants.map(v=>({id:v.id,sourceId:v.sourceId,mode:v.mode,status:v.status,command:v.command,slotBasis:v.slotBasis,commandResolved:false})):[];
 return structuredClone({...base,candidates,actors:actorRows,hidden,roots,contacts,...(includeSourceCommand?{sourceCommandIncluded:true,commandVariants}:{})});
}
