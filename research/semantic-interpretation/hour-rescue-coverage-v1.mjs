// Research-only coverage of observed alternatives, not rescue efficacy.
import {analyzeHourWitnessResearch} from './hour-witness-v1.mjs';
const key=JSON.stringify;
const fail=()=>{throw new Error('Invalid threat/rescue coverage evidence');};
function branches(row){
 const xs=row.variants.flatMap(v=>v.branchIndices).sort((a,b)=>a-b);
 if(xs.length!==row.observedCount||new Set(xs).size!==xs.length||xs.some(i=>!Number.isInteger(i)||i<0||i>=12))fail();
 return xs;
}
// The denominator is hours in which this exact threat is observed.
export function summarizeRescueCoverage(witnesses){
 const threats=new Map(),seen=new Set();
 for(const row of witnesses.rows){
  const id=key(row.identity);if(seen.has(id)||row.effective!==null||row.selectionAuthority!==false)fail();seen.add(id);
  if(row.identity[2]==='damage')threats.set(id,{row,observed:branches(row),alternatives:[]});
 }
 for(const row of witnesses.rows.filter(r=>r.identity[2]==='rescue')){
  const [candidate,family,,,target]=row.identity;
  const t=threats.get(key([candidate,family,'damage',target,null])),observed=branches(row);
  if(!t||observed.some(i=>!t.observed.includes(i))||(row.partialObserved&&!t.row.partialObserved))fail();
  t.alternatives.push({identity:row.identity,partialObserved:row.partialObserved,observedBranchIndices:observed});
 }
 return [...threats.values()].map(({row,observed,alternatives})=>{
  alternatives.sort((a,b)=>key(a.identity).localeCompare(key(b.identity)));
  const covered=observed.filter(i=>alternatives.some(a=>a.observedBranchIndices.includes(i)));
  const missing=observed.filter(i=>!covered.includes(i));
  const stable=observed.length?alternatives.filter(a=>observed.every(i=>a.observedBranchIndices.includes(i))).map(a=>a.identity):[];
  return {threatIdentity:row.identity,partialThreatObserved:row.partialObserved,
   partialAlternativeObserved:row.partialObserved?alternatives.some(a=>a.partialObserved):null,
   threatBranchIndices:observed,coveredBranchIndices:covered,uncoveredBranchIndices:missing,
   threatAbsentBranchIndices:Array.from({length:12},(_,i)=>i).filter(i=>!observed.includes(i)),alternatives,
   commonAlternativeIdentities:stable,
   coverage:!observed.length?'no-completion-threat':!covered.length?'no-observed-alternative':missing.length?'some-threat-completions':stable.length?'common-alternative':'rotating-alternatives',
   resolutionConfirmed:null,selectionAuthority:false};
 });
}
export function finishHourRescueCoverage(w){
 return {version:'hour-rescue-coverage-research-v1',scope:w.scope,completionBranches:w.completionBranches,
  threats:summarizeRescueCoverage(w),effective:null,selectionAuthority:false};
}

export function analyzeHourRescueCoverageResearch(args){
 return finishHourRescueCoverage(analyzeHourWitnessResearch(args));
}
