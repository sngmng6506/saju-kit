// The hidden projection module covers exactly witnesses containing a
// native hidden occurrence. Visible-only witnesses have no projection row.
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]);
function uniqueIndex(rows,id){
 const m=new Map(rows.map(w=>[id(w),w]));
 if(m.size!==rows.length)throw Error('v57 duplicate witness identity');
 return m;
}
export function joinProjectionDomain(original,projected,raw,hidden){
 const nativeIds=new Set(hidden.map(h=>h.nativeActorId).filter(Boolean));
 const rawIndex=uniqueIndex(raw.rules.flatMap(r=>r.witnesses.map(w=>({ruleId:r.ruleId,witnessId:w.id,roles:w.roles}))),wk);
 const originalIndex=uniqueIndex(original.witnesses,wk),projectedIndex=uniqueIndex(projected.witnesses,wk);
 for(const id of projectedIndex.keys())if(!originalIndex.has(id))throw Error('v57 extra projection witness');
 return original.witnesses.map(w=>{
 const id=wk(w),r=rawIndex.get(id),p=projectedIndex.get(id);
 if(!r)throw Error('v57 original source missing');
 const expected=Object.entries(r.roles).filter(([,actorId])=>nativeIds.has(actorId));
 if(Boolean(expected.length)!==Boolean(p))throw Error('v57 projection domain mismatch');
 if(p){
 const actual=p.hiddenRoles.map(x=>[x.role,x.actorId]);
 const signature=xs=>key([...xs].sort(([a],[b])=>a.localeCompare(b)));
 if(signature(expected)!==signature(actual))throw Error('v57 hidden role mismatch');
 }
 return {original:w,raw:r,projected:p??null};
 });
}
