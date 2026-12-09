import {analyzeUsefulMethodSynthesis,USEFUL_METHOD_SYNTHESIS_VERSION} from './useful-method-synthesis-v1.js';
import {selectConditionalJudgmentEvidenceV3} from './conditional-judgment-v3.js';
import {SajuError} from '../../core/error.js';
export const CONDITIONAL_JUDGMENT_V4_VERSION='conditional-judgment-v4-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),setKey=xs=>key([...xs].sort());
const bad=()=>new SajuError('conditional-judgment-v4-input','조건부 판단 V4 정책 또는 조회 범위를 확인해 주세요.');
export function analyzeConditionalJudgmentV4(input){
 if(!input||input.policy!==CONDITIONAL_JUDGMENT_V4_VERSION||input.target!==undefined)throw bad();
 const synthesis=analyzeUsefulMethodSynthesis({...input,policy:USEFUL_METHOD_SYNTHESIS_VERSION});
 return {version:CONDITIONAL_JUDGMENT_V4_VERSION,status:synthesis.status,completeHour:synthesis.completeHour,synthesis,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['v54-canonical-evidence-and-purpose-review','native-preference-preserved','no-independent-votes','no-final-selection']};
}
export function selectConditionalJudgmentEvidenceV4(result,query){
 if(result?.version!==CONDITIONAL_JUDGMENT_V4_VERSION)throw bad();
 const method=result.synthesis,comparison=method.comparison,interaction=comparison.interaction,canonical=interaction.synthesis;
 if(query?.candidateId!==undefined&&!comparison.natal.selection?.candidates.some(c=>c.id===query.candidateId))throw bad();
 const legacy=selectConditionalJudgmentEvidenceV3(canonical.base,query);
 const base={version:CONDITIONAL_JUDGMENT_V4_VERSION,status:legacy.status,analysisStatus:result.status,completeHour:result.completeHour,target:legacy.target,activeLayers:legacy.activeLayers,missingLayers:legacy.missingLayers,legacy,natal:comparison.natal,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'selected-scenario','other-candidate-comparison-summaries-not-full-evidence']};
 if(!legacy.legacy.legacy.evidence)return {...base,canonicalCandidates:[],interactionCandidates:[],candidateReviews:[],comparisonPeers:[],comparisons:[],methodCandidates:[]};
 const i=query.frameIndex,selected=setKey(legacy.activeLayers),lookup=f=>f.scenarios.find(s=>setKey(s.activeLayers)===selected);
 const can=lookup(canonical.frames[i]),inter=lookup(interaction.frames[i]),cmp=lookup(comparison.frames[i]),methods=lookup(method.frames[i]);
 if(!can||!inter||!cmp||!methods)throw Error('conditional v4 scope mismatch');
 const keep=c=>query.candidateId===undefined||c.candidateId===query.candidateId;
 const canonicalCandidates=can.candidates.filter(keep),interactionCandidates=inter.candidates.filter(keep),candidateReviews=cmp.candidates.filter(keep),methodCandidates=methods.candidates.filter(keep);
 const comparisons=cmp.pairs.filter(p=>query.candidateId===undefined||[p.leftCandidateId,p.rightCandidateId].includes(query.candidateId));
 const peerIds=new Set(comparisons.flatMap(p=>[p.leftCandidateId,p.rightCandidateId]));
 const comparisonPeers=cmp.candidates.filter(c=>peerIds.has(c.candidateId)&&!keep(c)).map(c=>({candidateId:c.candidateId,kind:c.kind,family:c.family,graphCovered:c.graphCovered,nativePreferred:c.nativePreferred,reviewAxes:c.reviewAxes,actualPreference:null}));
 const evidence=legacy.legacy.legacy.evidence;
 const profiles=new Map(legacy.legacy.profiles.map(p=>[p.actorId,p]));
 const roots=new Set(evidence.rootReviews.flatMap(r=>r.roots.map(x=>x.id)));
 const hidden=new Set(legacy.hidden.map(h=>h.id));
 // Contextual hidden roles can remain in grounded rescue witnesses whose
 // actual direction edges involve visible actors only.
 const hiddenActors=new Set(legacy.hidden.flatMap(h=>h.nativeActorId===null?[]:[h.nativeActorId]));
 const old=new Map(legacy.legacy.candidates.map(c=>[c.candidateId,c]));
 const projected=new Map(legacy.projectedCandidates.map(c=>[c.candidateId,c]));
 const climate=legacy.legacy.objectives.climate;
 for(const c of canonicalCandidates){
 const original=old.get(c.candidateId),projection=projected.get(c.candidateId);
 if(!original||!projection)throw Error('conditional v4 canonical source candidate missing');
 const originals=new Map(original.witnesses.map(w=>[wk(w),w])),alternatives=new Map(projection.witnesses.map(w=>[wk(w),w]));
 const routes=new Map(c.routes.map(r=>[r.id,r]));
 for(const r of c.routes){
 for(const s of r.sources){
 if(s.type==='original'?!originals.has(wk(s)):!alternatives.get(wk(s))?.alternatives.some(a=>a.id===s.alternativeId))throw Error('conditional v4 source missing');
 }
 if(r.threatRouteIds.some(id=>routes.get(id)?.kind!=='damage'))throw Error('conditional v4 threat missing');
 }
 const ctx=interactionCandidates.find(x=>x.candidateId===c.candidateId);
 if(!ctx)throw Error('conditional v4 interaction missing');
 const fp=new Map(ctx.footprints.map(x=>[x.routeId,x]));
 for(const f of ctx.footprints){
 const route=routes.get(f.routeId);
 if(!route?.grounded||setKey(f.actorIds)!==setKey([...new Set(Object.values(route.roles))])||f.actorIds.some(id=>!profiles.has(id)&&!hiddenActors.has(id)))throw Error('conditional v4 footprint role reference missing');
 // Only actual grounded direction edges and supplies require visible
 // capacity profiles. Hidden contextual roles are not free actors.
 if(f.edges.some(e=>!profiles.has(e.fromActorId)||!profiles.has(e.toActorId)||!f.actorIds.includes(e.fromActorId)||!f.actorIds.includes(e.toActorId)))throw Error('conditional v4 footprint edge actor missing');
 for(const s of f.supplies)if(!profiles.has(s.actorId)||s.donorActorIds.some(id=>!profiles.has(id))||s.rootIds.some(id=>!roots.has(id))||s.physicalRootIds.some(id=>!hidden.has(id)))throw Error('conditional v4 supply missing');
 }
 for(const p of ctx.interactions)if(!fp.has(p.leftRouteId)||!fp.has(p.rightRouteId))throw Error('conditional v4 interaction endpoint missing');
 for(const t of c.threats)if(!routes.has(t.threatRouteId)||t.rescueRouteIds.some(id=>!routes.has(id)))throw Error('conditional v4 rescue route missing');
 }
 for(const c of methodCandidates){
 const review=candidateReviews.find(x=>x.candidateId===c.candidateId);
 const routes=new Map((canonicalCandidates.find(x=>x.candidateId===c.candidateId)?.routes??[]).map(r=>[r.id,r]));
 const fp=new Map((interactionCandidates.find(x=>x.candidateId===c.candidateId)?.footprints??[]).map(r=>[r.routeId,r]));
 if(!review||review.graphCovered!==c.graphCovered)throw Error('conditional v4 method candidate missing');
 for(const b of c.branches)for(const a of b.actors){
 if(!profiles.has(a.actorId)||a.rootIds.some(id=>!roots.has(id)))throw Error('conditional v4 actor missing');
 for(const p of a.pattern)if(routes.get(p.routeId)?.roles[p.role]!==a.actorId)throw Error('conditional v4 pattern role missing');
 for(const p of [...a.damage,...a.climateContacts])if(!fp.get(p.routeId)?.edges.some(e=>e.id===p.edgeId))throw Error('conditional v4 contact edge missing');
 for(const m of a.climate){
 const src=climate.find(x=>x.sourceId===m.sourceId),g=m.groupIndex===null?src?.ungrouped:src?.groups?.[m.groupIndex];
 if(!g?.members.some(x=>x.stem===m.stem&&x.options.some(o=>o.actorId===a.actorId)))throw Error('conditional v4 climate member missing');
 }
 }
 }
 return structuredClone({...base,canonicalCandidates,interactionCandidates,candidateReviews,comparisonPeers,comparisons,methodCandidates});
}
