import {reviewRetentionEvidence} from './retention-evidence.mjs';
import {reviewEnvironmentalRootAccess} from './environmental-root-access.mjs';
import {reviewBranchEnvironment} from './branch-environment.mjs';
import {reviewQualityScenarios} from './quality-scenarios.mjs';
import {reviewMaintenanceScenarios} from './maintenance-scenarios.mjs';
import {reviewFormationScenarios} from './formation-scenarios.mjs';
import {reviewCandidateCompoundObligations} from './candidate-compound-obligations.mjs';
import {reviewSourceObservationBindings} from './source-observation-binding.mjs';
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
 const {stages,issues}=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{saju,request},owners:{
  sources:reviewSourceConflicts,
  rootAccess:reviewRootAccessContext,
  natalActions:reviewNatalActionProofs,
  natalEvidence:produceNatalEvidence,
  hypotheticalRelations:reviewHypotheticalRelationDelta,
  hypotheticalResiduals:args=>reviewHypotheticalResiduals({...args,sourceId:'unasserted-research-baseline',premises:[]})
 }});
 if(stages.sources&&stages.natalEvidence){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{contract:stages.sources.base.base.base,natalEvidence:stages.natalEvidence},owners:{sourceBindings:reviewSourceObservationBindings}});
  Object.assign(stages,checked.stages);
  issues.push(...checked.issues);
 }else issues.push({owner:'sourceBindings',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{competition,stages},owners:{compoundObligations:reviewCandidateCompoundObligations}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'compoundObligations',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{competition,stages,sourceId:'unasserted-research-baseline',premises:[]},owners:{formationScenarios:reviewFormationScenarios}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'formationScenarios',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{competition,stages,sourceId:'unasserted-research-baseline',premises:[]},owners:{maintenanceScenarios:reviewMaintenanceScenarios}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'maintenanceScenarios',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{competition,stages,sourceId:'unasserted-research-baseline',premises:[]},owners:{qualityScenarios:reviewQualityScenarios}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'qualityScenarios',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{saju,competition,shared:stages.natalActions.context.shared},owners:{branchEnvironment:reviewBranchEnvironment}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'branchEnvironment',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{context:stages.rootAccess,environment:stages.branchEnvironment,sourceId:'unasserted-research-baseline',premises:[]},owners:{environmentalRootAccess:reviewEnvironmentalRootAccess}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'environmentalRootAccess',status:'blocked',reason:'missing-prerequisite'});
 if(!issues.length){
  const checked=collectResearchStages({expected,candidateIds:competition.candidates.map(c=>c.id),input:{competition,stages},owners:{retentionEvidence:reviewRetentionEvidence}});
  Object.assign(stages,checked.stages);issues.push(...checked.issues);
 }else issues.push({owner:'retentionEvidence',status:'blocked',reason:'missing-prerequisite'});
 const status=issues.length?'blocked':expected;
 const reviews=competition.candidates.map(c=>({candidateId:c.id,target:c.target,
  stageRefs:Object.fromEntries(Object.entries(stages).map(([owner,r])=>[owner,{version:r.version,candidateId:c.id}])),
  formationStatus:'unresolved',maintenanceStatus:'unresolved',
  quality:{genuine:'unresolved',partial:'unresolved',nonTransformation:'unresolved',classification:null},
  actualTransformation:null,decisionAuthority:false}));
 return {version:'integrated-transformation-research-v1',status,completeHour:expected==='diagnostic',competition,stages,issues,reviews,
  coverageComplete:false,decisionAuthority:false,limitations:['research-only','no-assumed-formation-as-evidence','no-automatic-source-priority','no-actual-efficacy','no-classification']};
}
