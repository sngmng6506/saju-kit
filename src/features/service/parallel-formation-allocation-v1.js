// Joint search over native observed allocation samples. A positive witness
// proves consistency only under the single-partner allocation hypothesis.
const LIMIT=50000, MAX_CANDIDATES=10;
const subset=(a,b)=>(a&b)===a;
const count=m=>m.toString(2).replace(/0/g,'').length;

function extend(partners,pairs){
 const next=new Map(partners);
 for(const [a,b] of pairs){
  if(a===b||next.has(a)&&next.get(a)!==b||next.has(b)&&next.get(b)!==a)return null;
  next.set(a,b);next.set(b,a);
 }
 return next;
}
export function solveAllocationCoexistence(rows,{visitLimit=LIMIT}={}){
 if(!Number.isSafeInteger(visitLimit)||visitLimit<0)throw Error('invalid allocation budget');
 const ids=new Set(),covered=[],unmodeled=[];
 for(const row of rows){
  if(ids.has(row.id))throw Error('duplicate allocation candidate');
  ids.add(row.id);
  if(!row.modeled){unmodeled.push({candidateId:row.id,reason:row.reason});continue;}
  if(typeof row.exhaustive!=='boolean'||!Array.isArray(row.plans)||new Set(row.plans.map(p=>p.id)).size!==row.plans.length||
   row.plans.some(p=>!Array.isArray(p.partnerPairs)||p.partnerPairs.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||!x))||!extend(new Map(),p.partnerPairs)))throw Error('invalid native allocation plan');
  covered.push(row);
 }
 const base={model:'native-observed-route-allocation-single-combination-partner',coveredCandidateIds:covered.map(r=>r.id),unmodeled,
  visitLimit,actualCompatibility:null,selectionAuthority:false,
  limitations:['one-support-and-one-rescue-per-observed-threat-for-ordinary-candidates','one-anchor-option-per-bound-route','single-combination-partner-is-hypothetical','huaqi-pair-allocation-not-effective-transformation','no-following-family-allocation-model','native-sample-cap-can-hide-alternatives','no-shared-supply-or-force-sufficiency']};
 const empty=(status)=>({...base,status,visits:0,subsets:[],minimalConflictSets:[],maximalCompatibleSubsets:null,maximumCompatibleSize:null,largestObservedCompatibleSize:0,conflictSearchComplete:false});
 if(!covered.length)return empty('no-modeled-candidates');
 if(covered.length>MAX_CANDIDATES)return empty('candidate-budget-exceeded');
 let visits=0;
 const subsets=[];
 const byMask=new Map();
 const maskRows=m=>covered.filter((_,i)=>m&(1<<i));
 const masks=Array.from({length:(1<<covered.length)-1},(_,i)=>i+1).sort((a,b)=>count(a)-count(b)||a-b);
 for(const mask of masks){
  const selected=maskRows(mask);
  const candidateIds=selected.map(r=>r.id);
  // Blocked subsets remain blocked for all supersets under this model.
  const blocked=subsets.find(s=>s.state==='incompatible-in-model'&&subset(s.mask,mask));
  let state='unresolved',witness=null,reason=null;
  if(blocked){state='incompatible-in-model';reason='known-blocked-subset';}
  else{
   const order=[...selected].sort((a,b)=>a.plans.length-b.plans.length);
   let exhausted=false;
   const dfs=(i,partners,plans)=>{
    if(i===order.length)return plans;
    for(const p of order[i].plans){
     if(visits>=visitLimit){exhausted=true;return null;}
     visits++;
     const next=extend(partners,p.partnerPairs);
     if(!next)continue;
     const found=dfs(i+1,next,[...plans,{candidateId:order[i].id,planId:p.id}]);
     if(found)return found;
     if(exhausted)return null;
    }
    return null;
   };
   witness=dfs(0,new Map(),[]);
   if(witness)state='compatible-in-model';
   else if(exhausted)reason='visit-budget';
   else if(selected.every(r=>r.exhaustive)){state='incompatible-in-model';reason='exhaustive-native-allocations';}
   else reason='incomplete-native-samples';
  }
  const result={mask,candidateIds,state,witness,reason,actualCompatibility:null};
  byMask.set(mask,result);subsets.push(result);
 }
 const minimalConflictSets=subsets.filter(s=>s.state==='incompatible-in-model'&&covered.every((_,i)=>!(s.mask&(1<<i))||(s.mask^(1<<i))===0||byMask.get(s.mask^(1<<i)).state==='compatible-in-model')).map(s=>s.candidateIds);
 const exact=subsets.every(s=>s.state!=='unresolved');
 const feasible=subsets.filter(s=>s.state==='compatible-in-model');
 const largestObservedCompatibleSize=Math.max(0,...feasible.map(s=>s.candidateIds.length));
 const maximal=exact?feasible.filter(s=>!feasible.some(t=>s.mask!==t.mask&&subset(s.mask,t.mask))).map(s=>s.candidateIds):null;
 return {...base,status:exact?'exact-within-allocation-model':'incomplete-model-search',visits,
  subsets:subsets.map(({mask,...s})=>s),minimalConflictSets,maximalCompatibleSubsets:maximal,
  maximumCompatibleSize:exact?largestObservedCompatibleSize:null,largestObservedCompatibleSize,conflictSearchComplete:exact};
}
