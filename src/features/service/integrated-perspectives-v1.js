import {SajuError} from '../../core/error.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {projectPalaceStarKnowledge,PALACE_STAR_KNOWLEDGE_VERSION} from './palace-star-knowledge-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {projectBodyUseReview,BODY_USE_REVIEW_VERSION} from './body-use-review-v1.js';
import {BODY_USE_CONVENTION} from './body-use-v1.js';
import {projectStemPerspectives,STEM_PERSPECTIVES_VERSION} from './stem-perspectives-v1.js';
import {summarizeStemPerspectives,STEM_PERSPECTIVE_EVIDENCE_VERSION} from './stem-perspective-evidence-v1.js';

export const INTEGRATED_PERSPECTIVES_VERSION='integrated-perspectives-v1-preview';
const bad=()=>new SajuError('integrated-perspectives-input','통합 관점 정책, 학파 및 분석 대상의 범위를 확인해 주세요.');
const key=JSON.stringify;
const unique=xs=>[...new Set(xs)];
const identity=a=>key([a.id,a.position,a.layer,a.stem,a.element,a.hiddenRole]);
function validate(input){
 if(!input||input.policy!==INTEGRATED_PERSPECTIVES_VERSION||input.palaceConvention!==PALACE_STARS_CONVENTION||input.bodyUseConvention!==BODY_USE_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
}
export function analyzeIntegratedPerspectives(input){
 validate(input);
 if(!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw bad();
 return projectIntegratedPerspectives(analyzeComprehensiveChart({birth:input.birth,birthBasis:input.birthBasis,policy:COMPREHENSIVE_CHART_VERSION}),input);
}
function internRows(arrays){
 const values=[],seen=new Map();
 const indices=arrays.map(rows=>rows.map(row=>{
  const k=key(row);if(!seen.has(k)){seen.set(k,values.length);values.push(row);}
  return seen.get(k);
 }));
 return {values,indices};
}
function restoreRows(values,indices){
 if(!Array.isArray(values)||!Array.isArray(indices)||indices.some(i=>!Number.isInteger(i)||i<0||i>=values.length))throw bad();
 return indices.map(i=>structuredClone(values[i]));
}
export function projectIntegratedPerspectives(result,input){
 validate(input);
 if(result?.version!==COMPREHENSIVE_CHART_VERSION)throw bad();
 const palace=projectPalaceStarKnowledge(result,{policy:PALACE_STAR_KNOWLEDGE_VERSION,convention:input.palaceConvention,palaceIds:input.palaceIds});
 const bodyUse=projectBodyUseReview(result,{policy:BODY_USE_REVIEW_VERSION,convention:input.bodyUseConvention,contextIds:input.contextIds});
 const raw=projectStemPerspectives(result,{policy:STEM_PERSPECTIVES_VERSION,referencePositions:input.referencePositions,includeNonMatches:true});
 const stem=summarizeStemPerspectives(raw,{policy:STEM_PERSPECTIVE_EVIDENCE_VERSION});
 const native=bodyUse.body.native;
 const actors=bodyUse.body.actors;
 const actorMap=new Map(actors.map(a=>[a.id,a]));
 for(const a of [...palace.actors,...stem.actors]){
  if(!actorMap.has(a.id)||identity(a)!==identity(actorMap.get(a.id)))throw Error('integrated actor scope mismatch');
 }
 const actorIndex=actors.map(a=>{
  const palaceSlot=palace.palaces.find(p=>p.occupants.some(x=>x.id===a.id));
  const occupant=palaceSlot?.occupants.find(x=>x.id===a.id);
  const perspectives=raw.views.filter(v=>v.available).map(v=>{
   if(v.anchorId===a.id)return {position:v.position,role:'anchor',relativeTenGod:null,motifs:[]};
   const rel=v.relations.find(r=>r.targetId===a.id);
   const motifs=v.motifs.flatMap(m=>{
    const roleIndices=m.roleInventory.filter(r=>r.actorIds.includes(a.id)).map(r=>r.role);
    const count=m.witnesses.filter(w=>w.participantIds.includes(a.id)).length;
    return roleIndices.length?[{motifId:m.id,roleIndices,witnessCount:count}]:[];
   });
   return {position:v.position,role:'relative-actor',relativeTenGod:rel.tenGod,motifs};
  });
  const bodyContexts=bodyUse.contexts.flatMap(c=>{
   const scenarios=c.scenarios.flatMap(s=>{
    const roles=[...(s.bodyActorIds.includes(a.id)?['body']:[]),...(s.useActorIds.includes(a.id)?['use']:[])];
    return roles.length?[{scenarioId:s.id,roles}]:[];
   });
   const virtualCandidates=c.virtualCandidates.flatMap(v=>{
    const role=v.participantIds.includes(a.id)?'combination-participant':v.relations.some(r=>r.actorId===a.id)?'virtual-element-context':null;
    return role?[{formationId:v.formationId,role}]:[];
   });
   return scenarios.length||virtualCandidates.length?[{contextId:c.id,scenarios,virtualCandidates}]:[];
  });
  const directRouteIds=(native?.routes??[]).filter(r=>Object.values(r.participants??{}).some(x=>x?.id===a.id)).map(r=>r.id);
  return {actorId:a.id,canonicalTenGod:a.tenGod,palace:occupant?{palaceId:palaceSlot.id,knowledgeId:occupant.knowledgeId,schoolTenGod:occupant.schoolTenGod,schoolReference:occupant.schoolReference}:null,
   perspectives,bodyContexts,directRouteIds,independentEvidence:false};
 });
 // Store exact identical edge/route values once. Keep module-local order
 // and all other fields unchanged. Same ID alone is never enough to merge.
 const edges=internRows([palace.edges,stem.edges,bodyUse.body.edges]);
 const routes=internRows([palace.nativeRoutes,native?.routes??[]]);
 const {edges:pe,nativeRoutes:pr,...palaceRest}=palace;
 const {edges:se,...stemRest}=stem;
 const {edges:be,native:bn,...bodyRest}=bodyUse.body;
 const nativeRest=bn?Object.fromEntries(Object.entries(bn).filter(([k])=>k!=='routes')):null;
 return structuredClone({version:INTEGRATED_PERSPECTIVES_VERSION,status:bodyUse.status,completeHour:bodyUse.completeHour,canonicalReference:'day',canonicalJudgmentStatus:bodyUse.body.canonicalJudgmentStatus,
 modules:{palace:{...palaceRest,edgeIndices:edges.indices[0],routeIndices:routes.indices[0]},stem:{...stemRest,edgeIndices:edges.indices[1]},bodyUse:{...bodyUse,body:{...bodyRest,edgeIndices:edges.indices[2],native:nativeRest?{...nativeRest,routeIndices:routes.indices[1]}:null}}},
 evidence:{edges:edges.values,routes:routes.values},actorIndex,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['independent-school-scopes-not-merged-judgment','same-actor-not-same-interpretive-role','shared-evidence-not-independent-confirmation','exact-value-interning-only','motif-role-inventory-not-witness-membership','body-use-scenario-not-selected-use','summary-not-lossless-original-stem-tuples','no-semantic-or-empirical-validation','same-request-actor-ids-not-portable']});
}
export function expandIntegratedPerspectives(result){
 if(result?.version!==INTEGRATED_PERSPECTIVES_VERSION)throw bad();
 const {palace,stem,bodyUse}=result.modules,{edges,routes}=result.evidence;
 const {edgeIndices:pi,routeIndices:ri,...p}=palace,{edgeIndices:si,...s}=stem;
 const {edgeIndices:bi,native,...b}=bodyUse.body;
 let n=null;if(native){const {routeIndices:ni,...rest}=native;n={...rest,routes:restoreRows(routes,ni)};}
 return structuredClone({palace:{...p,edges:restoreRows(edges,pi),nativeRoutes:restoreRows(routes,ri)},stem:{...s,edges:restoreRows(edges,si)},bodyUse:{...bodyUse,body:{...b,edges:restoreRows(edges,bi),native:n}}});
}
export function selectIntegratedActorEvidence(result,{policy,actorId}={}){
 if(result?.version!==INTEGRATED_PERSPECTIVES_VERSION||policy!==INTEGRATED_PERSPECTIVES_VERSION||typeof actorId!=='string')throw bad();
 const link=result.actorIndex.find(a=>a.actorId===actorId);
 if(!link)return null; // Includes restricted and missing-hour actors.
 const {palace,stem,bodyUse}=expandIntegratedPerspectives(result);
 const actor=bodyUse.body.actors.find(a=>a.id===actorId);
 const slot=palace.palaces.find(p=>p.id===link.palace?.palaceId);
 const occupant=slot?.occupants.find(a=>a.id===actorId);
 const perspectives=link.perspectives.map(x=>{
  const v=stem.views.find(v=>v.position===x.position);
  return {...x,anchorView:x.role==='anchor'?v:null,relation:x.role==='relative-actor'?v.relations.find(r=>r.targetId===actorId):null,
   motifReviews:x.motifs.map(m=>({membership:m,motif:v.motifs.find(r=>r.id===m.motifId)}))};
 });
 const contexts=bodyUse.contexts.filter(c=>link.bodyContexts.some(x=>x.contextId===c.id));
 // Retain entire matching context and all its alternatives, not only the
 // scenarios that mention the selected actor. Whole-chart native context
 // retains all conditions/routes, including opposed and unresolved routes.
 const pairIds=new Set(contexts.flatMap(c=>c.scenarios.flatMap(s=>s.pairIds)));
 const pairs=bodyUse.pairs.filter(p=>pairIds.has(p.id));
 const pressures=new Set(pairs.flatMap(p=>p.pressureEdgeIds));
 for(const e of bodyUse.body.edges)if(e.kind==='control'&&e.to===actorId)pressures.add(e.id);
 const pressureReviews=bodyUse.pressureReviews.filter(p=>pressures.has(p.pressureEdgeId));
 return structuredClone({version:INTEGRATED_PERSPECTIVES_VERSION,status:result.status,completeHour:result.completeHour,actor,link,
  palace:slot?{definition:Object.fromEntries(Object.entries(slot).filter(([k])=>k!=='occupants')),occupant,knowledge:palace.knowledge.find(k=>k.id===occupant.knowledgeId),force:palace.forceEvidence.find(f=>f.actorId===actorId),interaction:palace.interaction}:null,
  perspectives,stemPaths:stem.paths,stemSharedRoots:stem.sharedRoots,
  bodyUse:{contexts,definitions:bodyUse.body.contexts.filter(c=>contexts.some(x=>x.id===c.id)),pairs,pressureReviews,formationContacts:bodyUse.body.formationContacts},
  canonical:bodyUse.body.native,actors:bodyUse.body.actors,profiles:bodyUse.profiles,edges:bodyUse.body.edges,
  scopeLimitations:{palace:palace.limitations,stem:stem.limitations,bodyUse:bodyUse.limitations},
  selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'actor-selection-not-full-analysis','whole-chart-native-context-not-actor-specific-judgment','unselected-context-not-negative-evidence','graph-node-paths-distinct-from-occurrence-triples']});
}
