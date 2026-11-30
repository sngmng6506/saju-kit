import {produceNatalEvidence} from './natal-evidence-producer.mjs';
import {collectResearchStages} from './integration-contract.mjs';
import {transformationObservation} from './request-observation.mjs';
import {observeCompetition} from './competition.mjs';
import {reviewSourceConflicts} from './source-conflict-review.mjs';
import {reviewRootAccessContext} from './root-access-context.mjs';
import {reviewNatalActionProofs} from './natal-action-proofs.mjs';
import {reviewHypotheticalRelationDelta} from './hypothetical-relation-delta.mjs';
import {reviewHypotheticalResiduals} from './hypothetical-residual.mjs';

export function reviewIntegratedTransformation({saju}={}){
 const request=transformationObservation(saju);
 const competition=observeCompetition(['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null));
 const expected=request.stemForce().completeHour?'diagnostic':'partial';
 const {stages,issues,status}=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{saju,request},owners:{
  sources:reviewSourceConflicts,
  rootAccess:reviewRootAccessContext,
  natalActions:reviewNatalActionProofs,
  natalEvidence:produceNatalEvidence,
  hypotheticalRelations:reviewHypotheticalRelationDelta,
  hypotheticalResiduals:args=>reviewHypotheticalResiduals({...args,sourceId:'unasserted-research-baseline',premises:[]})
 }});
 const reviews=competition.candidates.map(c=>({candidateId:c.id,target:c.target,
  stageRefs:Object.fromEntries(Object.entries(stages).map(([owner,r])=>[owner,{version:r.version,candidateId:c.id}])),
  formationStatus:'unresolved',maintenanceStatus:'unresolved',
  quality:{genuine:'unresolved',partial:'unresolved',nonTransformation:'unresolved',classification:null},
  actualTransformation:null,decisionAuthority:false}));
 return {version:'integrated-transformation-research-v1',status,completeHour:expected==='diagnostic',competition,stages,issues,reviews,
  coverageComplete:false,decisionAuthority:false,limitations:['research-only','no-assumed-formation-as-evidence','no-automatic-source-priority','no-actual-efficacy','no-classification']};
}
