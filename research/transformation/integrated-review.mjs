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
 const ids=new Set(competition.candidates.map(c=>c.id));
 const stages={},issues=[];
 const run=(owner,fn)=>{
  const r=fn({saju,request});
  if(r?.status!==expected||r.decisionAuthority!==false||!Array.isArray(r.reviews)){
   issues.push({owner,status:r?.status??'invalid-evidence',reason:r?.reason??'stage-envelope'});
   return;
  }
  const rows=new Map(r.reviews.map(x=>[x.candidateId,x]));
  if(rows.size!==r.reviews.length||rows.size!==ids.size||[...ids].some(id=>!rows.has(id))||r.reviews.some(x=>x.decisionAuthority!==false)){
   issues.push({owner,status:'invalid-evidence',reason:'candidate-coverage-or-authority'});
   return;
  }
  stages[owner]=r;
 };
 run('sources',reviewSourceConflicts);
 run('rootAccess',reviewRootAccessContext);
 run('natalActions',reviewNatalActionProofs);
 run('hypotheticalRelations',reviewHypotheticalRelationDelta);
 run('hypotheticalResiduals',args=>reviewHypotheticalResiduals({...args,sourceId:'unasserted-research-baseline',premises:[]}));
 const reviews=competition.candidates.map(c=>({candidateId:c.id,target:c.target,
  stageRefs:Object.fromEntries(Object.entries(stages).map(([owner,r])=>[owner,{version:r.version,candidateId:c.id}])),
  formationStatus:'unresolved',maintenanceStatus:'unresolved',
  quality:{genuine:'unresolved',partial:'unresolved',nonTransformation:'unresolved',classification:null},
  actualTransformation:null,decisionAuthority:false}));
 return {version:'integrated-transformation-research-v1',status:issues.length?'blocked':expected,completeHour:expected==='diagnostic',competition,stages,issues,reviews,
  coverageComplete:false,decisionAuthority:false,limitations:['research-only','no-assumed-formation-as-evidence','no-automatic-source-priority','no-actual-efficacy','no-classification']};
}
