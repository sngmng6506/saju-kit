import {observeCompetition} from './competition.mjs';
const order=['year','month','day','hour'];
const overlap=(a,b)=>a.participants.some(x=>b.participants.includes(x));
const compare=(a,b)=>a.localeCompare(b);
const sorted=xs=>[...xs].sort(compare);

// Enumerate allocations under an explicit one-stem/one-pair hypothesis.
// This is a structural alternative space, not a classical pairing verdict.
export function reviewPairAllocation(stems){
 const competition=observeCompetition(stems),complete=competition.coverage.visibleStemPairsComplete;
 const groups=competition.components.map(component=>{
  const cs=component.candidateIds.map(id=>competition.candidates.find(c=>c.id===id));
  const allocations=[];
  function visit(i,chosen){
   if(i===cs.length){allocations.push(sorted(chosen.map(c=>c.id)));return;}
   visit(i+1,chosen);
   if(chosen.every(c=>!overlap(c,cs[i])))visit(i+1,[...chosen,cs[i]]);
  }
  visit(0,[]);
  const maximal=allocations.filter(a=>!allocations.some(b=>b.length>a.length&&a.every(id=>b.includes(id))));
  const maxPairs=Math.max(...allocations.map(a=>a.length));
  const contests=competition.conflicts.filter(e=>e.candidateIds.every(id=>component.candidateIds.includes(id))).map(e=>{
   const [a,b]=e.candidateIds.map(id=>cs.find(c=>c.id===id)),shared=e.sharedSlots[0];
   const rivals=[a,b].map(c=>c.participants.find(s=>s!==shared));
   const x=order.indexOf(shared),[y,z]=rivals.map(s=>order.indexOf(s));
   const between=(p,q)=>order.slice(Math.min(order.indexOf(p),order.indexOf(q))+1,Math.max(order.indexOf(p),order.indexOf(q)));
   return {candidateIds:e.candidateIds,sharedSlot:shared,rivals,topology:y<x&&z>x||z<x&&y>x?'bilateral':'same-side',interveningSlots:[between(shared,rivals[0]),between(shared,rivals[1])],bothAdjacent:a.adjacent&&b.adjacent,resolution:null};
  });
  const candidates=cs.map(c=>{
   const rivals=cs.filter(r=>r.id!==c.id&&overlap(c,r));
   // A remote rival may be screened by a nonparticipant, but never
   // silently removed. A unique adjacent edge is not proof of formation.
   const remoteSeparated=rivals.filter(r=>r.participants.some(p=>!c.participants.includes(p)&&order.slice(Math.min(...r.participants.map(s=>order.indexOf(s)))+1,Math.max(...r.participants.map(s=>order.indexOf(s)))).some(s=>!r.participants.includes(s)&&!c.participants.includes(s))));
   return {candidateId:c.id,adjacent:c.adjacent,rivalIds:sorted(rivals.map(r=>r.id)),remoteSeparatedRivalIds:sorted(remoteSeparated.map(r=>r.id)),allRivalsRemoteSeparated:rivals.length>0&&rivals.every(r=>!r.adjacent&&remoteSeparated.includes(r)),actualAllocation:null};
  });
  return {candidateIds:sorted(component.candidateIds),target:cs[0].target,contested:component.contested,allocations,maximalAllocations:maximal,maxPairs,candidates,contests,selectedAllocation:null,formation:null,decisionAuthority:false};
 });
 return {version:'pair-allocation-research-v1',status:complete?'diagnostic':'partial',completeHour:complete,competition,groups,assumption:'exclusive-pairing-hypothesis-not-established-classical-law',actualAllocation:null,decisionAuthority:false};
}

// Only unconditional candidate predictions can be projected to the group.
// Group formation denotes EXISTS a transformed pair, not every member.
// A negative requires explicit rejection of every candidate, not absence
// of a positive. Contradictory shared positives under exclusivity abstain.
export function projectExistentialGroup(group,predictions,{completeHour}={}){
 if(typeof completeHour!=='boolean'||!Array.isArray(group?.candidateIds)||!group.candidateIds.length||new Set(group.candidateIds).size!==group.candidateIds.length||!Array.isArray(group.contests)||!Array.isArray(predictions))throw TypeError('scope');
 const ids=group.candidateIds,byId=new Map();
 for(const p of predictions){
  if(!ids.includes(p?.candidateId)||byId.has(p.candidateId)||![null,'transformed','not-transformed'].includes(p.formation)||p.scope!=='unconditional-candidate-prediction')throw TypeError('candidate prediction scope');
  byId.set(p.candidateId,p.formation);
 }
 const positives=ids.filter(id=>byId.get(id)==='transformed'),negatives=ids.filter(id=>byId.get(id)==='not-transformed');
 const unresolved=ids.filter(id=>!positives.includes(id)&&!negatives.includes(id));
 const conflict=group.contests.some(c=>c.candidateIds.every(id=>positives.includes(id)));
 const formation=completeHour&&!conflict?(positives.length?'transformed':negatives.length===ids.length?'not-transformed':null):null;
 return {scope:'exists-transformed-pair',formation,quality:null,positiveCandidateIds:positives,negativeCandidateIds:negatives,unresolvedCandidateIds:unresolved,exclusiveHypothesisConflict:conflict,selectedAllocation:null,actualTransformation:null,decisionAuthority:false};
}
