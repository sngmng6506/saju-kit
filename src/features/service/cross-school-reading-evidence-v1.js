import {CROSS_SCHOOL_SYNTHESIS_VERSION} from './cross-school-synthesis-v1.js';
import {SajuError} from '../../core/error.js';

export const CROSS_SCHOOL_READING_EVIDENCE_VERSION='cross-school-reading-evidence-v1-preview';
const supported=['bodyUse','flow','imagery','palace','dynamic'];
const bad=()=>new SajuError('cross-school-reading-evidence-input','통합 해설 근거 범위와 정책을 확인해 주세요.');
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const visible=a=>a?.layer==='visible';
const directional=k=>k==='generate'||k==='control';
const normalized=k=>k==='element-generate'?'generate':k==='element-control'?'control':k;
// Exact occurrence identity and direction only; never equate a branch with
// its hidden constituent, opposite edges, or two different sampled frames.
const relationId=(kind,ids)=>key([kind,directional(kind)?ids:[...ids].sort()]);
function relationIndex(){
 const map=new Map();
 return {map,add(kind,ids,ref){
  kind=normalized(kind);const id=relationId(kind,ids);
  if(!map.has(id))map.set(id,{id,kind,participantIds:directional(kind)?[...ids]:[...ids].sort(),sourceRefs:[],independentEvidence:false,actualEffect:null});
  const r=map.get(id);
  if(!r.sourceRefs.some(x=>key(x)===key(ref)))r.sourceRefs.push(ref);
  return id;
 }};
}
const rowRef=r=>({module:r.module,kind:r.kind,recordId:r.id,sourceId:r.sourceId});
function classify(ids,actors){
 return ids.some(id=>!actors.has(id))?'unresolved':ids.some(id=>!visible(actors.get(id)))?'hidden-dependent':'visible-only';
}
function natalReading(n,selected,includeLatent){
 const {identity}=n.action,actors=new Map(identity.actors.map(a=>[a.id,a])),branches=new Map(identity.branches.map(b=>[b.id,b]));
 const surface=new Set([...identity.actors.filter(visible).map(a=>a.id),...branches.keys()]);
 const direct=relationIndex(),edgeLinks=new Map(),hiddenEdges=[],hiddenRows=[],conditional=[],scenarios=[],symbolic=[];
 const directActors=identity.actors.filter(visible);
 // Branch rows retain their own identity but do not expose the hidden inventory.
 const directBranches=identity.branches.map(({hiddenActorIds,...b})=>b);
 const actionRows=n.action.rows.filter(r=>selected.includes(r.module));
 const symbolicRows=n.symbolic.rows.filter(r=>selected.includes(r.module));
 for(const e of n.action.edges){
  const refs=e.refs.filter(r=>selected.includes(r.module));if(!refs.length)continue;
  const basis=classify([e.from,e.to],actors);
  if(basis!=='visible-only'){hiddenEdges.push({...e,refs,recordIds:actionRows.filter(r=>r.edgeIds.includes(e.id)).map(r=>r.id),recordModules:unique(actionRows.filter(r=>r.edgeIds.includes(e.id)).map(r=>r.module)),actorBasis:basis});continue;}
  for(const r of refs)edgeLinks.set(e.id,direct.add(e.kind,[e.from,e.to],{module:r.module,sourceId:r.sourceId,sourceEdgeId:e.id,screen:r.screen,blockers:r.blockers}));
 }
 const imagery=n.symbolic.modules.imagery;
 if(selected.includes('imagery')){
  for(const c of imagery.compositions){
   if(!c.occurrenceIds.every(id=>surface.has(id)))continue;
   // Only the native relation vocabulary can be shared with action edges.
   if(['element-generate','element-control','stem.combine'].includes(c.kind)||c.kind.startsWith('branch.')){
    direct.add(c.kind,c.occurrenceIds,{module:'imagery',sourceId:c.id,recordId:symbolicRows.find(r=>r.kind==='composition'&&r.sourceId===c.id)?.id??null});
   }
  }
 }
 for(const r of actionRows){
  const basis=classify(r.actorIds,actors);
  if(r.kind==='scenario'&&r.module==='bodyUse'){
   const source=n.action.modules.bodyUse.contexts.flatMap(c=>c.scenarios.map(s=>({contextId:c.id,...s}))).find(s=>key([s.contextId,s.id])===r.sourceId);
   if(!source)throw bad();
   // Scenario membership is not an edge; show the explicit assumption and
   // surface subset even when the rest of the scenario is hidden-dependent.
   scenarios.push({source:rowRef(r),contextId:source.contextId,scenarioId:source.id,assumption:source.assumption,
    bodyActorIds:source.bodyActorIds.filter(id=>visible(actors.get(id))),useActorIds:source.useActorIds.filter(id=>visible(actors.get(id))),
    hiddenOrUnresolvedBodyCount:source.bodyActorIds.filter(id=>!visible(actors.get(id))).length,
    hiddenOrUnresolvedUseCount:source.useActorIds.filter(id=>!visible(actors.get(id))).length,actorBasis:basis,conditionSatisfied:null,actualEffect:null});
   if(basis!=='visible-only')hiddenRows.push(r);
   continue;
  }
  const contextVisible=r.contextActorIds.every(id=>visible(actors.get(id)));
  const edgesResolved=r.edgeIds.every(id=>edgeLinks.has(id));
  if(basis!=='visible-only'||!contextVisible||!edgesResolved){hiddenRows.push(r);continue;}
  conditional.push({source:rowRef(r),actorIds:r.actorIds,contextActorIds:r.contextActorIds,roles:r.roles,relationIds:unique(r.edgeIds.map(id=>edgeLinks.get(id))),actorBasis:basis,actualEffect:null});
 }
 for(const r of symbolicRows){
  const ids=[...r.actorIds,...r.branchIds,...r.contextActorIds,...r.contextBranchIds];
  if(!ids.every(id=>surface.has(id))||r.virtualTargetIds.length){hiddenRows.push(r);continue;}
  const c=r.module==='imagery'&&r.kind==='composition'?imagery.compositions.find(x=>x.id===r.sourceId):null;
  const relation=c?direct.map.get(relationId(normalized(c.kind),c.occurrenceIds)):null;
  symbolic.push({source:rowRef(r),occurrenceIds:unique([...r.actorIds,...r.branchIds]),contextIds:unique([...r.contextActorIds,...r.contextBranchIds]),relationId:relation?.id??null,scope:'symbolic-context',actualEffect:null});
 }
 const imageryVocabulary=selected.includes('imagery')?imagery.occurrences.filter(o=>surface.has(o.id)).map(o=>{
  const k=imagery.knowledge.find(k=>k.id===o.symbol);
  return {occurrenceId:o.id,symbol:o.symbol,facets:k?.facets??[],actualImage:null};
 }):[];
 const palaces=selected.includes('palace')?n.symbolic.modules.palace.palaces.map(p=>({id:p.id,position:p.position,layer:p.layer,name:p.name,focus:p.focus,available:p.available,
  occurrenceId:p.available?(p.layer==='stem'?'visible:':'branch:')+p.position:null,
  visibleOccupants:p.occupants.filter(o=>visible(actors.get(o.id))).map(o=>({id:o.id,schoolTenGod:o.schoolTenGod,canonicalTenGod:o.canonicalTenGod})),actualTrait:null})):[];
 const hiddenActorIds=new Set([...hiddenRows.flatMap(r=>[...r.actorIds,...r.contextActorIds]),...hiddenEdges.flatMap(e=>[e.from,e.to])]);
 return {primaryEvidence:{actors:directActors,branches:directBranches,relations:[...direct.map.values()]},
  structuralEvidence:{imageryVocabulary,palaces,symbolic,actualEffect:null},
  conditionalEvidence:{bodyUseScenarios:scenarios,records:conditional,actualEffect:null},
  latentEvidence:includeLatent?{actors:identity.actors.filter(a=>!visible(a)&&hiddenActorIds.has(a.id)),edges:hiddenEdges,records:hiddenRows,actualEffect:null}:null,
  coverage:{omittedNonSurfaceRows:includeLatent?0:hiddenRows.length,omittedNonSurfaceEdges:includeLatent?0:hiddenEdges.length,excludedModuleRows:[...n.action.rows,...n.symbolic.rows].filter(r=>!selected.includes(r.module)).length},
  relationMap:direct.map};
}
function frameReading(f,t,natal,selected,includeLatent){
 const meta={index:f.index,target:f.target,status:f.status,layers:f.layers,missingLayers:f.missingLayers,actualImpact:null};
 if(['restricted','unavailable'].includes(f.status))return {...meta,primaryEvidence:null,structuralEvidence:null,conditionalEvidence:null,latentEvidence:null,coverage:null};
 const nodes=new Map((f.nodes??[]).map(n=>[n.id,n]));
 const isVisibleNode=id=>{const n=nodes.get(id);return !!n&&n.actorIds.length===1&&(n.actorIds[0].startsWith('visible:')||/^transit:[^:]+:visible$/.test(n.actorIds[0]));};
 const directEdges=[],hiddenEdges=[],edgeIndex=new Map();
 for(const e of f.edges){
  const refs=e.refs.filter(r=>selected.includes(r.module));if(!refs.length)continue;
  const row={...e,refs,independentEvidence:false,actualEffect:null};
  if(isVisibleNode(e.from)&&isVisibleNode(e.to)){directEdges.push(row);for(const r of refs)edgeIndex.set(key([r.module,r.sourceId]),e.id);}
  else hiddenEdges.push(row);
 }
 const contacts=f.contacts.flatMap(c=>{
  const refs=c.refs.filter(r=>selected.includes(r.module));return refs.length?[{...c,refs,independentEvidence:false,actualEffect:null}]:[];
 });
 const records=[],hiddenRecords=[],unprojected=[];
 for(const r of f.rows.filter(r=>selected.includes(r.module))){
  const source=t.modules[r.module]?.frames[f.index];
  const collection=r.module==='bodyUse'&&r.kind==='remedy'?source?.newPaths:r.module==='flow'&&r.kind==='generation-path'?source?.newPaths:r.module==='flow'&&r.kind==='remedy'?source?.remedies:null;
  if(r.module==='dynamic'&&r.kind==='natal-contact'){
   const link=source?.links.find(x=>x.id===r.sourceId);if(!link)throw bad();
   const contact=contacts.find(c=>c.refs.some(x=>x.module==='dynamic'&&x.sourceId===link.transitContactId));
   records.push({source:rowRef(r),kind:link.kind,natalContactSourceId:link.natalContactId,contactId:contact?.id??null,sharedPositions:link.sharedPositions,required:r.required,actualEffect:null});
   continue;
  }
  if(!collection){unprojected.push(rowRef(r));continue;}
  const p=collection.find(x=>x.id===r.sourceId);if(!p)throw bad();
  // Native path edge IDs use ordered graph nodes. If an edge is natal,
  // bind its visible occurrence endpoints to the natal shared relation.
  // A missing or non-visible endpoint never becomes direct evidence.
  const links=p.edgeIds.map(id=>{
   const temporalId=edgeIndex.get(key([r.module,id]));
   if(temporalId)return {scope:'temporal',id:temporalId};
   let parts;try{parts=JSON.parse(id);}catch{return null;}
   if(!Array.isArray(parts)||parts.length!==3||!directional(parts[2])||!isVisibleNode(parts[0])||!isVisibleNode(parts[1]))return null;
   const ids=parts.slice(0,2).map(k=>nodes.get(k).actorIds[0]);
   if(!ids.every(id=>id.startsWith('visible:')))return null;
   const k=relationId(parts[2],ids);return natal.relationMap.has(k)?{scope:'natal',id:k}:null;
  });
  if(!links.length||links.some(x=>!x)){hiddenRecords.push({row:r,source:p,reason:'non-surface-or-unresolved-edge'});continue;}
  records.push({source:rowRef(r),kind:p.kind??r.kind,required:r.required,edgeRefs:links,actualEffect:null});
 }
 return {...meta,primaryEvidence:{edges:directEdges,contacts},
  structuralEvidence:{branchGroups:selected.includes('dynamic')?(t.modules.dynamic.frames[f.index].groups??[]):[],actualEffect:null},
  conditionalEvidence:{records,actualEffect:null},
  latentEvidence:includeLatent?{edges:hiddenEdges,records:hiddenRecords,actualEffect:null}:null,
  coverage:{omittedNonSurfaceEdges:includeLatent?0:hiddenEdges.length,omittedNonSurfaceRows:includeLatent?0:hiddenRecords.length,unprojectedRecords:unprojected}};
}
export function projectCrossSchoolReadingEvidence(result,options){
 if(result?.version!==CROSS_SCHOOL_SYNTHESIS_VERSION||!options||options.policy!==CROSS_SCHOOL_READING_EVIDENCE_VERSION||
 Object.keys(options).some(k=>!['policy','modules','includeLatent'].includes(k))||
 options.includeLatent!==undefined&&typeof options.includeLatent!=='boolean')throw bad();
 const selected=options.modules??supported;
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(m=>!supported.includes(m)))throw bad();
 const base={version:CROSS_SCHOOL_READING_EVIDENCE_VERSION,status:result.status,completeHour:result.completeHour,modules:[...selected],
  selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  guidance:['Use the native chart judgment separately. This is not a combined judgment or a school ranking.','A relation is listed once by exact occurrence and direction; sourceRefs are provenance, not votes.','A branch and its hidden stems are distinct observations, not independent supplies.','Body/use roles and symbolic imagery are conditional interpretations, not additional forces.','Missing or omitted context is not evidence of absence. No event or transformation is confirmed.'],
  limitations:['selected-reading-projection-not-compute-reduction','shared-identity-not-independent-evidence','no-cross-school-role-equivalence','frame-local-transit-identities','exact-relation-dedup-not-semantic-equivalence','non-surface-and-unresolved-paths-optional','no-new-pattern-useful-element-or-fortune-judgment']};
 if(result.status==='restricted')return structuredClone({...base,natal:null,frames:[]});
 const natal=natalReading(result.natal,selected,options.includeLatent===true);
 const {relationMap,...reading}=natal;
 const frames=(result.timeline?.frames??[]).map(f=>frameReading(f,result.timeline,natal,selected,options.includeLatent===true));
 return structuredClone({...base,natal:reading,frames});
}
