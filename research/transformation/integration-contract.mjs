// Validate stage envelopes independently from domain computation.
export function collectResearchStages({expected,candidateIds,input,owners}){
 const ids=new Set(candidateIds),stages={},issues=[];
 if(!['diagnostic','partial'].includes(expected)||ids.size!==candidateIds.length)throw TypeError('invalid integration scope');
 for(const [owner,fn] of Object.entries(owners)){
  let r;
  try{r=fn(input);}
  catch(e){issues.push({owner,status:'execution-error',reason:e instanceof Error?e.message:String(e)});continue;}
  if(r?.status!==expected||r.decisionAuthority!==false||!Array.isArray(r.reviews)||typeof r.version!=='string'||!r.version){
   issues.push({owner,status:r?.status===expected?'invalid-evidence':r?.status??'invalid-evidence',reason:r?.reason??'stage-envelope'});continue;
  }
  if(r.reviews.some(x=>!x||typeof x.candidateId!=='string'||x.decisionAuthority!==false)){
   issues.push({owner,status:'invalid-evidence',reason:'candidate-coverage-or-authority'});continue;
  }
  const rows=new Map(r.reviews.map(x=>[x.candidateId,x]));
  if(rows.size!==r.reviews.length||rows.size!==ids.size||[...ids].some(id=>!rows.has(id))){
   issues.push({owner,status:'invalid-evidence',reason:'candidate-coverage-or-authority'});continue;
  }
  stages[owner]=r;
 }
 return {stages,issues,status:issues.length?'blocked':expected};
}
