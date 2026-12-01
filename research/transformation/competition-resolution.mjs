import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composePressureReliefComparison} from './pressure-relief-comparison.mjs';
import {reviewPairAllocation,projectExistentialGroup} from './pair-allocation.mjs';
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const tri=x=>[true,false,null].includes(x);

// Conditional structural hypotheses are not independently established facts.
// Positional preference alone cannot promote a formation prediction.
export function resolveCompetitionHypothesis(group,comparisons,{completeHour}={}){
 if(typeof completeHour!=='boolean'||!Array.isArray(group?.candidateIds)||!group.candidateIds.length||new Set(group.candidateIds).size!==group.candidateIds.length||!Array.isArray(group.candidates)||!Array.isArray(group.allocations)||!Array.isArray(group.contests)||!Array.isArray(comparisons))throw TypeError('scope');
 const ids=group.candidateIds,byId=new Map(comparisons.map(c=>[c.candidateId,c]));
 if(!same([...byId.keys()],ids)||comparisons.length!==ids.length||!same(group.candidates.map(c=>c.candidateId),ids)||comparisons.some(c=>!tri(c.support)||!tri(c.opposition)))throw TypeError('candidate evidence');
 const topology=new Map(group.candidates.map(c=>[c.candidateId,c]));
 for(const t of topology.values()){
  if(typeof t.adjacent!=='boolean'||!Array.isArray(t.rivalIds)||!Array.isArray(t.remoteSeparatedRivalIds)||new Set(t.rivalIds).size!==t.rivalIds.length||new Set(t.remoteSeparatedRivalIds).size!==t.remoteSeparatedRivalIds.length||t.rivalIds.some(id=>id===t.candidateId||!topology.has(id)||!topology.get(id).rivalIds.includes(t.candidateId))||t.remoteSeparatedRivalIds.some(id=>!t.rivalIds.includes(id)))throw TypeError('topology');
  const actualRivals=group.contests.filter(e=>e.candidateIds.includes(t.candidateId)).flatMap(e=>e.candidateIds.filter(id=>id!==t.candidateId));
  if(!same(t.rivalIds,actualRivals))throw TypeError('contest coverage');
 }
 const positive=c=>c.support===true&&c.opposition===false;
 const negative=c=>c.opposition===true&&c.support===false;
 const rows=ids.map(candidateId=>{
  const c=byId.get(candidateId),t=topology.get(candidateId);
  const rivals=t.rivalIds.map(id=>{
   const q=byId.get(id),remote=t.adjacent&&!topology.get(id).adjacent&&t.remoteSeparatedRivalIds.includes(id);
   // A separated rival with an open or positive support argument remains
   // live. Only a refuted support motif can be screened positionally.
   const excludedByOpposition=negative(q);
   const screenedByPosition=remote&&q.support===false&&q.opposition!==true;
   return {candidateId:id,remoteSeparated:remote,support:q.support,opposition:q.opposition,excludedByOpposition,screenedByPosition,resolution:excludedByOpposition?'opposed-motif':screenedByPosition?'separated-refuted-support':'unresolved'};
  });
  const positiveConflict=rivals.some(q=>q.support===true);
  const resolved=rivals.every(q=>q.excludedByOpposition||q.screenedByPosition);
  const formation=!completeHour?null:negative(c)?'not-transformed':positive(c)&&resolved&&!positiveConflict?'transformed':null;
  return {candidateId,support:c.support,opposition:c.opposition,rivals,formation,quality:null,scope:'conditional-structural-competition-hypothesis',reason:!completeHour?'partial-hour':formation==='transformed'?'positive-motif-and-all-rivals-screened':formation==='not-transformed'?'independent-negative-motif':positiveConflict?'rival-positive-or-conflicting-support':!resolved?'competition-unresolved':'formation-motif-unresolved',actualAllocation:null,decisionAuthority:false};
 });
 // Keep all structural worlds. Filtering is diagnostic under the
 // exclusive-pairing hypothesis; it does not select an actual pairing.
 const required=rows.filter(x=>x.formation==='transformed').map(x=>x.candidateId);
 const forbidden=rows.filter(x=>x.formation==='not-transformed').map(x=>x.candidateId);
 const feasibleAllocations=completeHour?group.allocations.filter(a=>required.every(id=>a.includes(id))&&forbidden.every(id=>!a.includes(id))):[];
 const inconsistent=completeHour&&!feasibleAllocations.length;
 const finalRows=inconsistent?rows.map(x=>({...x,formation:null,reason:'inconsistent-exclusive-hypothesis'})):rows;
 // This is only a projection of categorical *research hypothesis*
 // outputs; it is not a projection of conditional premises as facts.
 const projection=projectExistentialGroup(group,finalRows.map(x=>({candidateId:x.candidateId,formation:x.formation,scope:'unconditional-candidate-prediction'})),{completeHour});
 return {candidateIds:[...ids],candidates:finalRows,feasibleAllocations,inconsistent,groupPrediction:{scope:'existential-under-structural-hypothesis',formation:projection.formation,quality:null},selectedAllocation:null,actualTransformation:null,decisionAuthority:false};
}

export function reviewCompetitionResolution({saju}={}){
 return composeCompetitionResolution(reviewIntegratedTransformation({saju}),{saju});
}

export function composeCompetitionResolution(r,{saju}={}){
 const base={version:'competition-resolution-hypothesis-v1',status:r.status,completeHour:r.completeHour,decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:r.issues,reviews:[],groups:[]};
 const pressure=composePressureReliefComparison(r);
 const allocation=reviewPairAllocation(['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null));
 if(allocation.completeHour!==r.completeHour||!same(allocation.competition.candidates.map(c=>c.id),r.competition.candidates.map(c=>c.id)))throw Error('allocation parity');
 const groups=allocation.groups.map(g=>resolveCompetitionHypothesis(g,g.candidateIds.map(id=>{
  const p=pressure.reviews.find(x=>x.candidateId===id);
  if(!p||p.target!==g.target)throw Error('comparison binding');
  return {candidateId:id,support:p.comparison.support,opposition:p.comparison.opposition};
 }),{completeHour:r.completeHour}));
 const reviews=groups.flatMap(g=>g.candidates.map(c=>{
  const p=pressure.reviews.find(x=>x.candidateId===c.candidateId);
  return {...c,target:p.target,baseline:p.comparison.prediction,pressureRouteState:p.assessment.routeState,prediction:{formation:c.formation,quality:null},actualTransformation:null};
 }));
 return {...base,issues:[],reviews,groups,limitations:['unvalidated-competition-hypothesis','negative-motif-independent-of-allocation','position-not-formation','separation-does-not-establish-nonformation','exclusive-pairing-assumption','no-actual-selection','no-quality-promotion','not-v3']};
}
