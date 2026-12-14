import {SajuError} from '../../core/error.js';
import {FORMATION_EXPLANATION_BRIEF_VERSION,FORMATION_STATEMENT_CONTRACT_VERSION,createFormationStatementContract} from './formation-decision-evidence-v1.js';

export const FORMATION_READING_EVIDENCE_VERSION='formation-reading-evidence-v1-preview';
const bad=()=>new SajuError('formation-reading-evidence-input','격국 해설 근거와 공개 범위를 확인해 주세요.');
const resolve=(root,path)=>path.reduce((v,k)=>v!=null&&Object.hasOwn(v,k)?v[k]:undefined,root);
const notes=['reading-projection-not-new-judgment','logical-necessity-not-actual-efficacy','grounding-not-effective-action','hidden-anchor-and-required-role-retained','unused-hidden-inventory-optional','observation-polarity-not-actual-condition','all-native-route-variables-and-rescues-retained','typed-statements-not-free-text-semantic-validation'];
// Keep the model clauses intact. Separate observed actor identity from the
// conditional routes in which that actor participates. No new effect ranking.
export function projectFormationReadingEvidence(brief,options){
 if(brief?.version!==FORMATION_EXPLANATION_BRIEF_VERSION||!brief.summary||!Array.isArray(brief.references)||
 !options||options.policy!==FORMATION_READING_EVIDENCE_VERSION||Object.keys(options).some(k=>!['policy','includeLatent'].includes(k))||
 options.includeLatent!==undefined&&typeof options.includeLatent!=='boolean')throw bad();
 const a=brief.analysis,refs=[],paths=new Map();
 const bind=(oldPath,newPath)=>paths.set(JSON.stringify(oldPath),newPath);
 const primaryEvidence={summary:brief.summary,limitations:[...brief.limitations,...notes],coverage:brief.coverage,candidate:a?.candidate??null,nativeModel:a?.native??null};
 bind(['summary'],['primaryEvidence','summary']);bind(['limitations'],['primaryEvidence','limitations']);bind(['coverage'],['primaryEvidence','coverage']);
 let structuralEvidence=null,conditionalEvidence=null,latentEvidence=null;
 if(a){
  const actors=new Map(a.actors.map(x=>[x.id,x]));
  if(actors.size!==a.actors.length)throw bad();
  const needed=new Set([...a.natalContext.anchorIds,...a.routes.flatMap(r=>Object.values(r.roles))]);
  // Unknown/non-visible identities are never assumed to be exposed.
  const directActors=a.actors.filter(x=>x.layer==='visible');
  const contextualActors=a.actors.filter(x=>x.layer!=='visible'&&needed.has(x.id));
  const unusedActors=a.actors.filter(x=>x.layer!=='visible'&&!needed.has(x.id));
  const structuralActorIds=new Set([...directActors,...contextualActors].map(x=>x.id));
  const natalContext={...a.natalContext,
   natalActorIds:a.natalContext.natalActorIds.filter(id=>structuralActorIds.has(id)),
   monthActorIds:a.natalContext.monthActorIds.filter(id=>structuralActorIds.has(id)),
   omittedInventoryActorCount:unusedActors.filter(x=>a.natalContext.natalActorIds.includes(x.id)).length};
  structuralEvidence={actors:{visible:directActors,requiredContext:contextualActors,actualEffect:null},natalContext,structuralLimits:a.structuralLimits,
   observations:a.routes.map(r=>({routeRef:r.ref,positive:r.positiveObservations??[],opposing:r.opposedObservations??[],actualEffect:null}))};
  conditionalEvidence={routes:a.routes.map(r=>{
   const roles=Object.entries(r.roles).map(([role,id])=>({role,actorId:id,basis:!actors.has(id)?'unresolved':actors.get(id).layer==='visible'?'visible':'non-visible-context'}));
   const actorBasis=roles.some(x=>x.basis==='unresolved')?'unresolved':roles.some(x=>x.basis==='non-visible-context')?'hidden-or-nonvisible-dependent':'visible-only';
   return {...r,roleBasis:roles,actorBasis,evidenceClass:r.grounded===true&&actorBasis==='visible-only'?'visible-grounded-structure':'conditional-review',actualEffect:null};
  }),selectedObjectives:a.selected,supplyHypotheses:a.supply,invariantComplete:a.invariantComplete,actualFormation:null,actualUsefulElement:null};
  latentEvidence=options.includeLatent?{unusedActors,actualEffect:null}:null;
  bind(['analysis','native'],['primaryEvidence','nativeModel']);
  bind(['analysis','actors'],['structuralEvidence','actors']);
  bind(['analysis','natalContext'],['structuralEvidence','natalContext']);
  bind(['analysis','structuralLimits'],['structuralEvidence','structuralLimits']);
  bind(['analysis','selected'],['conditionalEvidence','selectedObjectives']);
  bind(['analysis','supply'],['conditionalEvidence','supplyHypotheses']);
  for(const [i,r] of a.routes.entries()){
   bind(['analysis','routes',i],['conditionalEvidence','routes',i]);
   bind(['analysis','routes',i,'opposedObservations'],['structuralEvidence','observations',i,'opposing']);
   bind(['analysis','routes',i,'positiveObservations'],['structuralEvidence','observations',i,'positive']);
  }
 }
 const result={version:FORMATION_READING_EVIDENCE_VERSION,status:brief.status,language:brief.language,
  primaryEvidence,structuralEvidence,conditionalEvidence,latentEvidence,references:refs,statementContract:null,
  coverage:{latentRequested:options.includeLatent===true,unusedNonVisibleActorCount:a?a.actors.filter(x=>x.layer!=='visible'&&!x.candidateAnchor&&!x.routeParticipant&&!a.natalContext.anchorIds.includes(x.id)&&!a.routes.some(r=>Object.values(r.roles).includes(x.id))).length:0,
   retainedRoutes:a?.routes.length??0,sourceRouteCount:brief.coverage.totalRoutes,withheldScopeRoutes:brief.coverage.withheldScopeRoutes},
  instructions:['Present the native model and explicit assumptions first. No actual formation, efficacy or useful element is confirmed.',
   'Use visible actors as direct identity evidence only. Required hidden actors and month/root context are structural or conditional, not independent exposed actors.',
   'Keep every support, damage, exact rescue, unresolved role and opposing observation. Do not count routes as strength or probability.',
   'Selected balance, climate, body-use or other objectives are separate from the native model. Supply hypotheses are not effect assignments.',
   'Unused non-visible inventory is optional and has no claim reference. Select exact typed statements from statementContract; do not generate free-text claims.'],
  selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUsefulElement:null};
 const ids=new Set();
 for(const r of brief.references){
  const path=paths.get(JSON.stringify(r.path));
  if(!path||ids.has(r.id)||resolve(result,path)==null)throw bad();
  ids.add(r.id);refs.push({...r,path});
 }
 const contract=createFormationStatementContract(brief,{policy:FORMATION_STATEMENT_CONTRACT_VERSION});
 if(contract.facts.some(f=>!ids.has(f.evidenceId)))throw bad();
 result.statementContract=contract;
 return structuredClone(result);
}
