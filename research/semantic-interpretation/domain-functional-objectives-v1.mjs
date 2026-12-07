// A functional reading changes interpretation priority, not native efficacy.
export function projectFunctionalObjectives(packet,readings,roles){
 const ids=new Set(packet.pattern?.candidateIds??[]);
 if(packet.specialInterpretation||!ids.size)return [];
 const actors=new Set(roles.map(a=>a.id)),out=[];
 for(const c of readings.filter(c=>ids.has(c.candidateId))){
  const push=(row,mechanism,domains,actorIds,preferred,extra={})=>{
   const known=[...new Set(actorIds.filter(id=>actors.has(id)))];
   out.push({candidateId:c.candidateId,mechanism,domains,actorIds:known,reference:row.id??null,source:row.source,requirements:structuredClone(row.requirements),priority:preferred?(packet.pattern.reading===c.reading?'preferred-interpretation':'candidate-local-preference'):'conditional-alternative',reading:c.reading,effective:null,...extra});
  };
  for(const t of c.alternatives.transitions){
   const preferred=c.reading==='transition-favored'&&c.preferredRoles.some(a=>a.purpose==='killing-resource-mediation'&&a.reference===t.id&&a.actorId===t.resourceId);
   push(t,'killing-resource-functional-transition',['career','learning','disposition'],[t.foodId,t.resourceId,t.killingId],preferred,{wealthScope:structuredClone(t.wealthScope),competingObjectives:structuredClone(t.competingObjectives)});
  }
  for(const p of c.alternatives.placements){
   const preferred=c.reading==='positioned-formation-favored'&&p.applicability==='matched';
   push(p,'positioned-food-wealth-killing',['wealth','career','social'],[p.foodId,p.wealthId,p.killingId],preferred,{applicability:p.applicability});
  }
  for(const r of c.alternatives.regulation){
   const ref=JSON.stringify([r.route.ruleId,r.route.witnessId]);
   const preferred=c.reading==='regulation-favored'&&c.preferredRoles.some(a=>a.purpose==='moderate-excess-resource'&&a.reference===ref&&a.actorId===r.route.roles.helper?.id);
   push({...r,id:ref},'excess-resource-moderation',['wealth','career','learning'],Object.values(r.route.roles).map(a=>a.id),preferred,{route:{ruleId:r.route.ruleId,witnessId:r.route.witnessId,structuralState:r.route.structuralState}});
  }
 }
 return out;
}
