import {reviewTransformationResiduals} from './residual-context.mjs';

// Chart-level research review; a stem pair is not a special pattern.
export function composeSpecialPatternReview(residual){
 const {competition,propositions}=residual.graph;
 const candidates=competition.candidates;
 const byId=new Map(propositions.map(p=>[p.id,p]));
 const reviews=candidates.filter(c=>c.includesDay).map(c=>{
  const formation=byId.get(c.id+'/formation'),maintenance=byId.get(c.id+'/maintenance');
  if(formation?.candidateId!==c.id||formation.kind!=='formation'||maintenance?.candidateId!==c.id||maintenance.kind!=='maintenance')throw Error('missing candidate argument');
  const obligations=[
   {kind:'day-transformation',status:formation.status,ref:formation.id},
   {kind:'chart-wide-target-coherence',status:'unresolved'},
   {kind:'source-specific-pattern-sufficiency',status:'unresolved'},
   {kind:'ordinary-pattern-alternative',status:'unresolved'},
   {kind:'pattern-specific-injury-and-rescue',status:'unresolved'}
  ];
  return {candidateId:c.id,target:c.target,formationArgument:formation.id,maintenanceArgument:maintenance.id,
   obligations,patternFormation:'unresolved',patternMaintenance:'unresolved',decisionAuthority:false};
 });
 return {version:'transformation-special-pattern-v1',reviews,
  excludedCandidateIds:candidates.filter(c=>!c.includesDay).map(c=>c.id),
  dayCandidateObservation:reviews.length?'observed':competition.coverage.visibleStemPairsComplete?'not-observed':'unknown',
  selection:null,ordinaryPatternOverride:false,decisionAuthority:false};
}
export function reviewTransformationSpecialPattern({saju}={}){
 const residual=reviewTransformationResiduals({saju});
 return {...composeSpecialPatternReview(residual),residual};
}
