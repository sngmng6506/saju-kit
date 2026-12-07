import {analyzeReferenceContext,REFERENCE_CONTEXT_VERSION} from './reference-context-v1.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce,compareForceProfiles} from '../../core/relative-force.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_FORCE_VERSION='reference-force-v1-preview';
export function analyzeReferenceForce({saju,policy}={}){
 if(policy!==REFERENCE_FORCE_VERSION)throw new SajuError('reference-force-policy','다중 기준 작용력 정책을 명시해 주세요.');
 const context=analyzeReferenceContext({saju,policy:REFERENCE_CONTEXT_VERSION});
 const force=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(force);
 const byId=new Map(force.occurrences.map(o=>[o.id,o]));
 const references=context.references.map(r=>{
  if(!r.available)return {...r,force:null};
  const o=byId.get(r.anchorId),profile=relative.profiles[r.anchorId];
  return {...r,force:{graphNodeId:o.graphNodeId,profile,seasonal:o.seasonal,roots:o.roots,rootBasis:o.rootBasis,rootEvidenceKind:o.rootEvidenceKind,diagnostics:o.diagnostics,
   generationReceived:o.generationReceived,controlReceived:o.controlReceived,outputAndControl:o.outputAndControl,peers:o.peers,protectionAndMediation:o.protectionAndMediation,
   edgeIds:relative.edges.filter(e=>e.from===r.anchorId||e.to===r.anchorId).map(e=>e.id),effectiveForce:null,forceClass:null}};
 });
 const visible=references.filter(r=>r.available),comparisons=[];
 for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){
  const a=visible[i],b=visible[j];
  comparisons.push({left:a.anchorId,right:b.anchorId,...compareForceProfiles(a.force.profile,b.force.profile,{completeHour:context.completeHour})});
 }
 return {...context,version:REFERENCE_FORCE_VERSION,references,forceEvidence:{version:force.version,relativeVersion:relative.version,sources:force.sources,occurrenceNodes:force.occurrences.map(o=>({actorId:o.id,graphNodeId:o.graphNodeId})),edges:relative.edges,comparisons},selectionAuthority:false,limitations:[...context.limitations,'evidence-dominance-not-force-dominance','graph-nodes-may-share-hidden-occurrences','protection-not-confirmed','no-rebased-day-specific-triads']};
}
