// Reuse the selected natal special-role policy; do not reclassify the chart.
export function projectTemporalSpecialFormation(packet,arrivals,interactions){
 const special=packet.specialInterpretation,family=packet.formation.family;
 if(!special||!family||!arrivals.length)return [];
 const byElement=new Map(special.roles.map(r=>[r.element,r]));
 const quality=packet.followingQuality?.find(q=>q.family===family)?.qualityHypothesis??null;
 return arrivals.map(l=>{
  const signals=l.arrivals.flatMap(a=>{
   const r=byElement.get(a.element);if(!r)return [];
   const direction=['useful','favorable'].includes(r.stance)?'maintenance-candidate':r.stance==='adverse'?'opposition-candidate':'conditional-review';
   return [{location:a.location,stem:a.stem,element:a.element,hiddenRole:a.role??null,role:r.role,direction,effective:null}];
  });
  const contacts=(interactions.find(x=>x.layer===l.layer)?.anchors??[]).filter(a=>a.actorId&&special.roles.some(r=>['useful','favorable'].includes(r.stance)&&r.actorIds.includes(a.actorId))).flatMap(a=>a.contacts.map(c=>({actorId:a.actorId,...structuredClone(c)})));
  const support=signals.some(s=>s.direction==='maintenance-candidate'),opposition=signals.some(s=>s.direction==='opposition-candidate');
  return {family,layer:l.layer,natalQualityHypothesis:quality,status:support&&opposition?'mixed-review':opposition?'opposition-review':support?'maintenance-review':'conditional-review',signals,contacts,actualFormationChange:null,actualQualityChange:null,selectionAuthority:false};
 });
}
