import {analyzeSelectiveRoleTransitChanges,SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION} from './selective-role-transit-change-v1.js';
import {selectClassicalStrategyEvidence} from './classical-strategy-judgment-v1.js';
import {SajuError} from '../../core/error.js';
export const SELECTIVE_ROLE_JUDGMENT_VERSION='selective-role-judgment-v1-preview';
const key=JSON.stringify,setKey=xs=>key([...xs].sort()),unique=xs=>[...new Set(xs)];
const bad=()=>new SajuError('selective-role-judgment-input','선택적 역할 종합 판단 정책과 조회 범위를 확인해 주세요.');
const shared=(a,b)=>a.filter(x=>b.includes(x));
// Exact participant overlap is not evidence of an effective restriction.
// A source-specific condition is never promoted to an existing rescue.
export function linkSelectiveRoleContext(context,residual,canonical,interaction,methods){
 const links=[];
 const affected=unique([...context.comparison.restrictedExposedRootIds,...context.comparison.preservedExposedRootIds]);
 for(const m of methods){
 const c=canonical.find(x=>x.candidateId===m.candidateId),i=interaction.find(x=>x.candidateId===m.candidateId);
 const nativeMembership=context.candidateIds.includes(m.candidateId);
 const routes=(c?.routes??[]).flatMap(r=>{
 const roleMatches=Object.entries(context.roles).flatMap(([contextRole,id])=>{
 const routeRoles=Object.keys(r.roles).filter(role=>r.roles[role]===id);
 return routeRoles.length?[{contextRole,actorId:id,routeRoles}]:[];
 });
 const fp=i?.footprints.find(f=>f.routeId===r.id);
 const sharedExposedRootIds=shared(fp?.physicalRootIds??[],affected);
 if(!roleMatches.length&&!sharedExposedRootIds.length)return [];
 // Grounded footprints contain only the source-screened edges. An
 // inherited threat edge inside a rescue is not a new remedial effect.
 const operationEdgeIds=(fp?.edges??[]).filter(e=>context.mechanism==='external-stem-combination'?e.kind==='combine'&&setKey([e.fromActorId,e.toActorId])===setKey([context.roles.helper,context.roles.restricted]):context.mechanism==='direct-stem-control'?e.kind==='control'&&e.fromActorId===context.roles.helper&&e.toActorId===context.roles.restricted:false).map(e=>e.id);
 return [{routeId:r.id,kind:r.kind,grounded:r.grounded,roleMatches,sharedExposedRootIds,operationEdgeIds,threatRouteIds:r.threatRouteIds,actualEffect:null}];
 });
 if(!nativeMembership&&!routes.length)continue;
 const purposeRefs=m.branches.flatMap((b,branchIndex)=>Object.entries(context.roles).flatMap(([contextRole,actorId])=>{
 const a=b.actors.find(a=>a.actorId===actorId);
 return a?[{branchIndex,assumedDirection:b.assumedDirection,contextRole,actorId,balanceMembership:a.balanceMembership,patternRouteIds:unique(a.pattern.map(p=>p.routeId)),damageRouteIds:unique(a.damage.map(p=>p.routeId)),climateRefs:a.climate.map(x=>({sourceId:x.sourceId,groupIndex:x.groupIndex,stem:x.stem,kind:x.kind})),actualPriority:null}]:[];
 }));
 const obligations=['resolve-selective-role-effect'];
 if(context.comparison.preservedSameOperationContext===true||context.comparison.preservedOtherDirectedPressure===true)obligations.push('review-preserved-role-exposure');
 if(residual.preserved.layer==='hidden')obligations.push('review-hidden-role-access');
 if(residual.sharedContextRootIds.length||residual.sharedScreenedSupplyRootIds.length)obligations.push('review-shared-supply');
 if(routes.some(r=>r.kind==='damage'))obligations.push('retain-existing-damage-context');
 if(purposeRefs.some(p=>p.climateRefs.length||p.balanceMembership===true||p.patternRouteIds.length))obligations.push('review-role-and-useful-purpose-together');
 links.push({candidateId:m.candidateId,nativeMembership,routes,purposeRefs,obligations,actualFormation:null,actualUsefulElement:null});
 }
 return links;
}
export function analyzeSelectiveRoleJudgment(input){
 if(!input||input.policy!==SELECTIVE_ROLE_JUDGMENT_VERSION||input.target!==undefined)throw bad();
 const transit=analyzeSelectiveRoleTransitChanges({...input,policy:SELECTIVE_ROLE_TRANSIT_CHANGE_VERSION});
 const residual=transit.base,conditions=residual.base,classical=conditions.base,v4=classical.resource.base,method=v4.synthesis,interaction=method.comparison.interaction,canonical=interaction.synthesis;
 const frames=conditions.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const r=residual.frames[f.index].scenarios[j],c=canonical.frames[f.index].scenarios[j],i=interaction.frames[f.index].scenarios[j],m=method.frames[f.index].scenarios[j];
 if([r,c,i,m].some(x=>setKey(x.activeLayers)!==setKey(s.activeLayers)))throw Error('selective judgment scope mismatch');
 const links=s.contexts.map(x=>{
 const supply=r.reviews.find(q=>q.contextId===x.id);
 if(!supply)throw Error('selective judgment residual missing');
 return {contextId:x.id,candidates:linkSelectiveRoleContext(x,supply,c.candidates,i.candidates,m.candidates),actualOutcome:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,links,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:SELECTIVE_ROLE_JUDGMENT_VERSION,status:transit.status,completeHour:transit.completeHour,transit,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['exact-role-and-grounded-footprint-reference','native-membership-not-pattern-selection','source-contact-not-effective-rescue','actor-purpose-not-element-vote','no-effect-promotion','three-source-motifs-only']};
}
export function selectSelectiveRoleEvidence(result,query){
 if(result?.version!==SELECTIVE_ROLE_JUDGMENT_VERSION)throw bad();
 const transit=result.transit,residual=transit.base,conditions=residual.base;
 const legacy=selectClassicalStrategyEvidence(conditions.base,query);
 const base={version:SELECTIVE_ROLE_JUDGMENT_VERSION,status:legacy.status,analysisStatus:result.status,completeHour:result.completeHour,target:legacy.target,activeLayers:legacy.activeLayers,legacy,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'prior-layer-deltas-not-current-reference-closure','no-unselected-candidate-full-links']};
 const v4=legacy.legacy,v3=v4.legacy,ev=v3.legacy.legacy.evidence;
 if(!ev)return {...base,contexts:[],residualReviews:[],links:[],dependencies:[],priorComparisons:[]};
 const i=query.frameIndex,selected=setKey(legacy.activeLayers),lookup=frames=>frames[i].scenarios.find(s=>setKey(s.activeLayers)===selected);
 const cond=lookup(conditions.frames),res=lookup(residual.frames),joined=lookup(result.frames),t=transit.frames[i];
 if(!cond||!res||!joined)throw Error('selective judgment packet scope');
 const links=joined.links.map(x=>({...x,candidates:x.candidates.filter(c=>query.candidateId===undefined||c.candidateId===query.candidateId)})).filter(x=>query.candidateId===undefined||x.candidates.length);
 const ids=new Set(links.map(x=>x.contextId));
 const contexts=cond.contexts.filter(c=>ids.has(c.id)),residualReviews=res.reviews.filter(r=>ids.has(r.contextId)),dependencies=t.dependencies.filter(d=>ids.has(d.contextId));
 const priorComparisons=[t.baselineToCurrent,...t.layerComparisons].filter(q=>q&&setKey(q.toLayers)===selected).map(q=>({...q,newContextIds:q.newContextIds.filter(id=>ids.has(id)),missingContextIds:[],matched:q.matched.filter(m=>ids.has(m.contextId))}));
 const profiles=new Map(v3.legacy.profiles.map(p=>[p.actorId,p])),hidden=new Map(v3.hidden.map(h=>[h.id,h])),hiddenActors=new Set(v3.hidden.map(h=>h.nativeActorId).filter(Boolean)),contacts=new Set(ev.contacts.map(c=>c.id));
 const actor=id=>profiles.has(id)||hiddenActors.has(id);
 const checkRoots=xs=>{if(xs.some(id=>!hidden.has(id)))throw Error('selective packet physical root missing');};
 const checkContacts=xs=>{if(xs.some(id=>!contacts.has(id)))throw Error('selective packet contact missing');};
 for(const c of contexts){
 if(c.mechanism!=='direct-stem-control')checkContacts([c.detail.contactId]);
 for(const p of c.participants){if(!actor(p.actorId))throw Error('selective packet role missing');checkRoots(p.roots.map(r=>r.id));checkContacts([...p.combinationContactIds,...p.roots.flatMap(r=>r.clashRefs)]);}
 const r=residualReviews.find(x=>x.contextId===c.id),link=links.find(x=>x.contextId===c.id);
 if(!r||!link||!dependencies.some(d=>d.contextId===c.id))throw Error('selective packet context missing');
 for(const p of [r.restricted,r.preserved]){
 if(!actor(p.actorId))throw Error('selective packet supply actor missing');
 checkRoots([...p.directRootIds,...p.directContextIds,...p.screenedPhysicalRootIds,...p.exactDirectRootIds]);
 checkContacts(p.combinationContactIds);
 for(const d of [...p.donors,...p.projectionReviews]){if(!profiles.has(d.actorId))throw Error('selective packet donor missing');checkRoots(d.physicalRootIds);checkContacts(d.combinationContactIds);}
 }
 for(const l of link.candidates){
 const can=v4.canonicalCandidates.find(x=>x.candidateId===l.candidateId),fp=v4.interactionCandidates.find(x=>x.candidateId===l.candidateId),m=v4.methodCandidates.find(x=>x.candidateId===l.candidateId);
 if(!m)throw Error('selective packet candidate missing');
 for(const ref of l.routes){const route=can?.routes.find(x=>x.id===ref.routeId);if(!route)throw Error('selective packet route missing');for(const x of ref.roleMatches)if(x.routeRoles.some(role=>route.roles[role]!==x.actorId))throw Error('selective packet role link missing');checkRoots(ref.sharedExposedRootIds);if(ref.operationEdgeIds.some(id=>!fp?.footprints.find(f=>f.routeId===ref.routeId)?.edges.some(e=>e.id===id)))throw Error('selective packet edge link missing');}
 for(const p of l.purposeRefs){const a=m.branches[p.branchIndex]?.actors.find(a=>a.actorId===p.actorId);if(!a||p.patternRouteIds.some(id=>!a.pattern.some(x=>x.routeId===id))||p.damageRouteIds.some(id=>!a.damage.some(x=>x.routeId===id))||p.climateRefs.some(x=>!a.climate.some(z=>z.sourceId===x.sourceId&&z.groupIndex===x.groupIndex&&z.stem===x.stem&&z.kind===x.kind)))throw Error('selective packet purpose missing');}
 }
 }
 return structuredClone({...base,contexts,residualReviews,links,dependencies,priorComparisons});
}
