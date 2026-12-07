// Exact overlap of native natal dependency roles and temporal signals.
// This is not a transit mask, necessity proof, or revised allocation.
export function linkTemporalDependencies(compound,view){
 if(view.status!=='diagnostic')return [];
 const out=[];
 for(const c of compound.candidates){
  const rows=view.rows.map((r,i)=>({r,i})).filter(({r})=>r.kind==='existing'&&r.evidence.candidateId===c.candidateId);
  const links=(actors,refs)=>{const ids=new Set(refs.map(r=>r.routeId));return rows.flatMap(({r,i})=>{
   if(!ids.has(r.natalRouteId))return [];
   const signalIndices=r.evidence.signals.flatMap((s,j)=>actors.includes(s.actorId)?[j]:[]);
   return signalIndices.length?[{rowIndex:i,signalIndices}]:[];
  });};
  c.dependencies.forEach((d,i)=>{const refs=[...d.supportLosses.flatMap(g=>g.lost),...d.recoveryLosses.flatMap(g=>g.lost)];const contacts=links([d.actorId],refs);if(contacts.length)out.push({candidateId:c.candidateId,kind:'single',dependencyIndex:i,contacts,necessityConfirmed:null,actualImpact:null});});
  c.pairDependencies.forEach((d,i)=>{const contacts=links(d.actorIds,d.groups.flatMap(g=>g.routes));if(contacts.length)out.push({candidateId:c.candidateId,kind:'pair',dependencyIndex:i,contacts,necessityConfirmed:null,actualImpact:null});});
 }
 return out;
}
