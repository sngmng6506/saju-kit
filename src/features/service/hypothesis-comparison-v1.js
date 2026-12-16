// All comparisons below apply only to retained native hypotheses and the two
// explicit diagnostic models. They are not estimates of classical truth.
export const HYPOTHESIS_ELEMENTS=['wood','fire','earth','metal','water'];
const uniq=xs=>[...new Set(xs)];
const key=ids=>JSON.stringify([...ids].sort());
const count=m=>m.toString(2).replace(/0/g,'').length;
const subset=(a,b)=>(a&b)===a;
const direction=(c,e)=>c.directions.support.includes(e)?'support':c.directions.opposition.includes(e)?'opposition':c.directions.mixed.includes(e)?'mixed':'unassigned';

export function groupFormationHypotheses(candidates){
 const groups=new Map(),ids=new Set();
 for(const c of candidates){
  if(ids.has(c.id))throw Error('duplicate native candidate');
  ids.add(c.id);
  // Family identity groups evidence references, not efficacy or subtype.
  // Distinct huaqi pairs remain distinct special hypotheses.
  const id=c.kind==='ordinary'?'ordinary-family:'+c.family:c.id;
  if(!groups.has(id))groups.set(id,{id,kind:c.kind,family:c.family,candidates:[]});
  groups.get(id).candidates.push(c);
 }
 return [...groups.values()].map(g=>({...g,priority:g.kind==='special'?'special-review':g.candidates.some(c=>c.ordinaryPriority==='preferred')?'preferred-ordinary-family':g.candidates.some(c=>c.ordinaryPriority==='alternative')?'alternative-ordinary-family':'ordinary-family-unresolved'}));
}

// An unassigned direction is unknown, never an opposing observation.
export function compareHypothesisDirections(groups,read){
 const byHypothesis=groups.map(g=>{
  const byDirection={support:[],opposition:[],mixed:[],unassigned:[]};
  for(const c of g.candidates){
   const state=read(c);
   if(!Object.hasOwn(byDirection,state))throw Error('invalid hypothesis direction');
   byDirection[state].push(c.id);
  }
  const observed=Object.keys(byDirection).filter(k=>byDirection[k].length);
  return {hypothesisId:g.id,consensus:observed.length===1?observed[0]:'variant-dependent',byDirection};
 });
 const supportHypothesisIds=byHypothesis.filter(g=>g.byDirection.support.length).map(g=>g.hypothesisId);
 const oppositionHypothesisIds=byHypothesis.filter(g=>g.byDirection.opposition.length).map(g=>g.hypothesisId);
 const mixedHypothesisIds=byHypothesis.filter(g=>g.byDirection.mixed.length).map(g=>g.hypothesisId);
 const crossTensions=supportHypothesisIds.flatMap(a=>oppositionHypothesisIds.filter(b=>a!==b).map(b=>({supportHypothesisId:a,oppositionHypothesisId:b,
  consensusConflict:byHypothesis.find(g=>g.hypothesisId===a).consensus==='support'&&byHypothesis.find(g=>g.hypothesisId===b).consensus==='opposition'})));
 const withinHypothesisTensions=byHypothesis.filter(g=>g.byDirection.support.length&&g.byDirection.opposition.length).map(g=>g.hypothesisId);
 const consensus=byHypothesis[0]?.consensus;
 const commonDirection=byHypothesis.length>=2&&['support','opposition'].includes(consensus)&&byHypothesis.every(g=>g.consensus===consensus)?consensus:null;
 const evidence=byHypothesis.some(g=>g.consensus!=='unassigned');
 const state=commonDirection?'common-direction':crossTensions.length?'cross-hypothesis-tension':withinHypothesisTensions.length||byHypothesis.some(g=>g.consensus==='variant-dependent')?'variant-dependent':
  !evidence?'no-direction-evidence':byHypothesis.length===1?'single-hypothesis-direction':'conditional-direction';
 return {state,commonDirection,byHypothesis,supportHypothesisIds,oppositionHypothesisIds,mixedHypothesisIds,crossTensions,withinHypothesisTensions,actualFavorability:null};
}
export const compareNatalDirections=groups=>HYPOTHESIS_ELEMENTS.map(element=>({element,...compareHypothesisDirections(groups,c=>direction(c,element))}));

function directionModel(selected,covered){
 const conflicts=HYPOTHESIS_ELEMENTS.filter(e=>selected.some(c=>direction(c,e)==='support')&&selected.some(c=>direction(c,e)==='opposition'));
 const missing=selected.filter(c=>!covered.has(c.id)).map(c=>c.id);
 return {state:conflicts.length?'incompatible-in-model':missing.length?'unresolved':'compatible-in-model',conflictingElements:conflicts,unmodeledCandidateIds:missing};
}
function allocationModel(selected,covered,subsets){
 const ids=selected.map(c=>c.id),modeled=ids.filter(id=>covered.has(id)),missing=ids.filter(id=>!covered.has(id));
 const row=modeled.length?subsets.get(key(modeled)):null;
 // A known obstruction of the covered projection remains an obstruction
 // under this hypothesis; missing coverage alone cannot prove one.
 const state=row?.state==='incompatible-in-model'?'incompatible-in-model':!missing.length&&row?.state==='compatible-in-model'?'compatible-in-model':'unresolved';
 return {state,coveredCandidateIds:modeled,unmodeledCandidateIds:missing,sourceSubsetCandidateIds:row?.candidateIds??null,witness:state==='compatible-in-model'?row.witness:null,reason:missing.length?'partial-allocation-coverage':row?.reason??null};
}
const MAX_GROUPS=10, MAX_VISITS=4096;
export function compareJointHypotheses(groups,directionReview,allocationReview,{visitLimit=MAX_VISITS}={}){
 if(!Number.isSafeInteger(visitLimit)||visitLimit<0)throw Error('invalid hypothesis budget');
 const variantIds=groups.flatMap(g=>g.candidates.map(c=>c.id));
 if(groups.some(g=>!g.candidates.length)||new Set(groups.map(g=>g.id)).size!==groups.length||new Set(variantIds).size!==variantIds.length)throw Error('invalid hypothesis groups');
 const dCovered=new Set(directionReview?.coveredCandidateIds??[]),aCovered=new Set(allocationReview?.coveredCandidateIds??[]);
 const aRows=new Map((allocationReview?.subsets??[]).map(r=>[key(r.candidateIds),r]));
 const base={model:'same-native-variant-choice-under-direction-and-allocation-models',visitLimit,actualCompatibility:null,selectionAuthority:false,
  limitations:['one-native-variant-per-family-for-comparison-not-mutual-exclusion','shared-evidence-not-independent-votes','model-consistency-not-joint-efficacy','unmodeled-or-truncated-evidence-not-disproof','native-variant-counts-not-probability']};
 const empty=status=>({...base,status,examinedVariantCombinations:0,subsets:[],enumerationComplete:false,allSubsetStatesDeterminate:false,minimalModelConflictSets:[],maximalWitnessedSubsets:null,maximumWitnessedSize:null,largestObservedWitnessSize:0});
 if(!groups.length)return empty('no-hypotheses');
 if(groups.length>MAX_GROUPS)return empty('hypothesis-budget-exceeded');
 const rows=[],byMask=new Map();
 const masks=Array.from({length:(1<<groups.length)-1},(_,i)=>i+1).sort((a,b)=>count(a)-count(b)||a-b);
 let visits=0;
 for(const mask of masks){
  const selected=groups.filter((_,i)=>mask&(1<<i));
  const total=selected.reduce((n,g)=>n*g.candidates.length,1);
  const row={mask,hypothesisIds:selected.map(g=>g.id),totalVariantCombinations:Number.isSafeInteger(total)?total:null,examinedVariantCombinations:0,
   bothModelWitnessCount:0,modelConflictCount:0,unresolvedCount:0,witness:null,conflictExample:null,unresolvedExample:null,actualCompatibility:null};
  function dfs(i,variants){
   if(visits>=visitLimit)return;
   if(i<selected.length){for(const c of selected[i].candidates){if(visits>=visitLimit)break;dfs(i+1,[...variants,c]);}return;}
   visits++;row.examinedVariantCombinations++;
   const direction=directionModel(variants,dCovered),allocation=allocationModel(variants,aCovered,aRows);
   const record={candidateIds:variants.map(c=>c.id),direction,allocation,actualCompatibility:null};
   if(direction.state==='incompatible-in-model'||allocation.state==='incompatible-in-model'){row.modelConflictCount++;row.conflictExample??=record;}
   else if(direction.state==='compatible-in-model'&&allocation.state==='compatible-in-model'){row.bothModelWitnessCount++;row.witness??=record;}
   else{row.unresolvedCount++;row.unresolvedExample??=record;}
  }
  dfs(0,[]);
  row.enumerationComplete=row.totalVariantCombinations!==null&&row.examinedVariantCombinations===row.totalVariantCombinations;
  row.state=row.bothModelWitnessCount?'joint-model-witness':row.enumerationComplete&&row.modelConflictCount===row.totalVariantCombinations?'joint-model-conflict':'unresolved';
  rows.push(row);byMask.set(mask,row);
 }
 const complete=rows.every(r=>r.enumerationComplete),determinate=rows.every(r=>r.state!=='unresolved');
 const minimalModelConflictSets=rows.filter(r=>r.state==='joint-model-conflict'&&groups.every((_,i)=>!(r.mask&(1<<i))||(r.mask^(1<<i))===0||byMask.get(r.mask^(1<<i)).state==='joint-model-witness')).map(r=>r.hypothesisIds);
 const feasible=rows.filter(r=>r.state==='joint-model-witness'),largestObservedWitnessSize=Math.max(0,...feasible.map(r=>r.hypothesisIds.length));
 const maximalWitnessedSubsets=determinate?feasible.filter(r=>!feasible.some(t=>r.mask!==t.mask&&subset(r.mask,t.mask))).map(r=>r.hypothesisIds):null;
 return {...base,status:!complete?'incomplete-enumeration':determinate?'determinate-within-models':'complete-enumeration-with-unresolved-evidence',
  examinedVariantCombinations:visits,subsets:rows.map(({mask,...r})=>r),enumerationComplete:complete,allSubsetStatesDeterminate:determinate,minimalModelConflictSets,
  maximalWitnessedSubsets,maximumWitnessedSize:determinate?largestObservedWitnessSize:null,largestObservedWitnessSize};
}
