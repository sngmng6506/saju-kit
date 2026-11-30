import {observeCompetition} from './competition.mjs';
import {evaluateTransformationGraph} from './argument-graph.mjs';

// Research-only conservative composition. No winner selection or classical authority.
export function evaluateObservedTransformation({stems, policy, propositions, evidence, coverage=[]}={}){
 const competition=observeCompetition(stems);
 const observed=new Set(competition.candidates.map(c=>c.id));
 if(!Array.isArray(propositions))throw new TypeError('invalid propositions');
 const declared=new Set(propositions.filter(p=>p?.kind==='candidate').map(p=>p.candidateId));
 if(declared.size!==observed.size||[...observed].some(id=>!declared.has(id)))throw new TypeError('candidate coverage mismatch');
 const gates=new Map();
 for(const id of observed){
  const edges=competition.conflicts.filter(e=>e.candidateIds.includes(id));
  const blocked=[];
  if(edges.length)blocked.push('shared-stem-competition-unresolved');
  if(!competition.coverage.visibleStemPairsComplete)blocked.push('visible-stem-coverage-incomplete');
  gates.set(id,blocked);
 }
 // Preserve the original argument and its evidence. A separate evaluation removes
 // positive formation support only for downstream propagation of unresolved gates.
 const raw=evaluateTransformationGraph({policy,propositions,evidence,coverage});
 const gated=propositions.map(p=>p.kind==='formation'&&gates.get(p.candidateId)?.length?
  {...p,support:[]}:p);
 const effective=evaluateTransformationGraph({policy,propositions:gated,evidence,coverage});
 const byId=new Map(raw.propositions.map(p=>[p.id,p]));
 const results=effective.propositions.map(p=>{
  const prior=byId.get(p.id);
  const blocked=p.kind==='formation'?gates.get(p.candidateId):[];
  // Preserve contested/opposed states; never convert a conflict into a rejection.
  const status=prior.status==='contested'?'contested':p.status;
  return {...p,status, support:prior.support, opposition:prior.opposition,
   blocked:[...new Set([...p.blocked,...blocked])], ungatedStatus:prior.status};
 });
 return {policy,competition,decisionAuthority:false,propositions:results};
}
