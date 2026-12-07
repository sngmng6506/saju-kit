// Exact native witness -> symbolic domain topic. No new relation inference.
const mapping={
 'food-wealth':['output-generates-wealth',['wealth','career']],
 'wealth-food':['output-generates-wealth',['wealth','career']],
 'hurting-wealth':['output-generates-wealth',['wealth','career']],
 'peer-wealth-output':['output-generates-wealth',['wealth','career']],
 'officer-wealth':['wealth-generates-officer',['wealth','career','social']],
 'wealth-officer':['wealth-generates-officer',['wealth','career','social']],
 'officer-resource':['officer-generates-resource',['career','learning']],
 'resource-officer':['officer-generates-resource',['career','learning']],
 'resource-killing':['killing-generates-resource',['career','learning']],
 'killing-food':['food-controls-killing',['career','social']],
 'hurting-resource':['resource-regulates-output',['career','learning','disposition']],
 'wealth-peer':['peer-controls-wealth',['wealth','relationships']],
 'wealth-food-mediation':['output-mediates-peer-wealth',['wealth','career','relationships']],
 'officer-hurting':['output-controls-officer',['career','social']],
 'hurting-officer-conflict':['output-controls-officer',['career','social']],
 'resource-wealth':['wealth-controls-resource',['wealth','learning']],
 'food-owl':['resource-controls-food',['career','learning']],
 'killing-resource-blocks-food':['resource-blocks-output-control',['career','learning']],
 'killing-wealth-removes-resource':['wealth-restores-output-control',['wealth','career']],
 'wealth-killing':['wealth-generates-killing',['wealth','career']],
 'killing-wealth':['wealth-generates-killing',['wealth','career']],
 'officer-resource-rescue':['resource-protects-officer',['career','learning']],
 'food-wealth-rescue':['wealth-protects-food',['wealth','career']]
};
export function domainMechanismForRule(ruleId){
 if(!Object.hasOwn(mapping,ruleId))return null;
 const [mechanism,domains]=mapping[ruleId];return {mechanism,domains:[...domains]};
}
export function projectDomainMechanisms(packet,routes,roles){
 const ids=new Set(packet.pattern?.candidateIds??[]);
 if(packet.specialInterpretation||!ids.size)return [];
 const actors=new Set(roles.map(a=>a.id));
 const out=[];
 for(const c of routes.filter(c=>ids.has(c.candidateId))){
  const rows=[...c.support.map(r=>[r,'support',null]),...c.damage.map(r=>[r,'damage',null]),...c.rescue.flatMap(t=>t.alternatives.map(r=>[r,'rescue',t.threat]))];
  for(const [r,kind,threat] of rows){
   if(!Object.hasOwn(mapping,r.ruleId))continue;
   const [mechanism,domains]=mapping[r.ruleId];
   const participants=Object.entries(r.roles).map(([role,a])=>({role,actorId:a.id,tenGod:a.tenGod,element:a.element,observedActor:actors.has(a.id)}));
   out.push({candidateId:c.candidateId,mechanism,domains:[...domains],kind,ruleId:r.ruleId,witnessId:r.witnessId,participants,structuralState:r.structuralState,conditions:[...r.conditions],source:r.source,threat:threat?{ruleId:threat.ruleId,witnessId:threat.witnessId}:null,effective:null});
  }
 }
 return out;
}
