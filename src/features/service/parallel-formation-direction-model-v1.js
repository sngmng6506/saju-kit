// Exact enumeration under a single shared binary direction assumption for five elements.
// This is not a native formation constraint or an efficacy judgment.
export function solveDirectionalCoexistence(candidates) {
 const elements=['wood','fire','earth','metal','water'];
 const ids=new Set();
 const covered=[],unconstrainedCandidateIds=[];
 for(const c of candidates){
  if(ids.has(c.id))throw Error('duplicate candidate id');
  ids.add(c.id);
  const {support,opposition,mixed}=c.directions;
  if([...support,...opposition,...mixed].some(e=>!elements.includes(e))||support.some(e=>opposition.includes(e)||mixed.includes(e))||opposition.some(e=>mixed.includes(e)))throw Error('invalid directional evidence');
  if(!support.length&&!opposition.length){unconstrainedCandidateIds.push(c.id);continue;}
  covered.push(c);
 }
 const sets=new Map();
 for(let mask=0;mask<32;mask++){
  const matches=covered.filter(c=>c.directions.support.every(e=>(mask&(1<<elements.indexOf(e)))!==0)&&c.directions.opposition.every(e=>(mask&(1<<elements.indexOf(e)))===0)).map(c=>c.id).sort();
  if(!matches.length)continue;
  const key=JSON.stringify(matches);
  if(!sets.has(key))sets.set(key,{candidateIds:matches,assignmentCount:0});
  sets.get(key).assignmentCount++;
 }
 const rows=[...sets.values()];
 const maximalCompatibleSubsets=rows.filter(a=>!rows.some(b=>b.candidateIds.length>a.candidateIds.length&&a.candidateIds.every(id=>b.candidateIds.includes(id))));
 const minimalConflictSets=covered.flatMap((a,i)=>covered.slice(i+1).flatMap(b=>{
  const conflictingElements=elements.filter(e=>(a.directions.support.includes(e)&&b.directions.opposition.includes(e))||(b.directions.support.includes(e)&&a.directions.opposition.includes(e)));
  return conflictingElements.length?[{candidateIds:[a.id,b.id],conflictingElements}]:[];
 }));
 const maxSize=Math.max(0,...maximalCompatibleSubsets.map(s=>s.candidateIds.length));
 return {status:covered.length?'exact-within-direction-model':'no-directional-evidence',model:'single-global-element-direction-hypothesis',enumeratedAssignments:32,coveredCandidateIds:covered.map(c=>c.id),unconstrainedCandidateIds,minimalConflictSets,maximalCompatibleSubsets,maximumCompatibleSize:maxSize,maximumCompatibleSubsets:maximalCompatibleSubsets.filter(s=>s.candidateIds.length===maxSize),actualCompatibility:null,selectionAuthority:false,limitations:['mixed-and-unassigned-not-constrained','candidate-support-and-opposition-treated-as-assumptions','no-route-efficacy-or-formation-constraint','no-hard-doctrinal-incompatibility']};
}
