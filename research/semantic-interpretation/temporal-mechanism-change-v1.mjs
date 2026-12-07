import {elementRelation} from '../../src/core/elements.js';

// Only roles with an explicit mechanism-local interpretation are classified.
// Other participants remain contextual. No inferred cancellation or force.
const profiles={
 'killing-food':{helper:'required',target:'burden',day:'capacity'},
 'food-wealth':{target:'required',helper:'required'},
 'wealth-food':{helper:'required',target:'required'},
 'hurting-wealth':{target:'required',helper:'required'},
 'officer-resource':{target:'required',helper:'required'},
 'resource-officer':{helper:'required',target:'required'},
 'resource-killing':{helper:'required',target:'required'},
 'officer-wealth':{helper:'required',target:'required'},
 'wealth-officer':{target:'required',helper:'required'},
 'food-owl':{obstacle:'obstacle',target:'protected'},
 'wealth-peer':{obstacle:'obstacle',target:'protected'},
 'resource-wealth':{obstacle:'obstacle',target:'protected'},
 'officer-hurting':{obstacle:'obstacle',target:'protected'},
 'killing-resource-blocks-food':{obstacle:'obstacle',food:'protected',target:'burden'},
 'food-wealth-rescue':{helper:'required',obstacle:'obstacle',target:'protected'},
 'officer-resource-rescue':{helper:'required',obstacle:'obstacle',target:'protected'},
 'killing-wealth-removes-resource':{helper:'required',obstacle:'obstacle',food:'protected',target:'burden'}
};
const ref=m=>JSON.stringify([m.candidateId,m.ruleId,m.witnessId,m.threat??null]);
function direction(rel,purpose){
 const incoming=rel.direction==='left-to-right';
 const support=rel.type==='same'||rel.type==='generate'&&incoming;
 const control=rel.type==='control'&&incoming;
 if(purpose==='required'||purpose==='protected'){
  if(support)return 'maintenance-candidate';
  if(control)return 'injury-candidate';
 }
 if(purpose==='obstacle'||purpose==='burden'){
  if(support)return 'pressure-increase-candidate';
  if(control)return purpose==='obstacle'?'recovery-candidate':'pressure-relief-candidate';
 }
 return 'context-review';
}
export function projectTemporalMechanismChanges(natal,arrivals,interactions){
 if(!arrivals.length||natal.packet.specialInterpretation||!natal.packet.pattern)return [];
 const mechanisms=[...new Map(Object.values(natal.domains).flatMap(d=>d.mechanisms??[]).map(m=>[ref(m),m])).values()];
 return arrivals.map(l=>{
  const anchors=interactions.find(x=>x.layer===l.layer)?.anchors??[];
  const changes=[];
  for(const m of mechanisms){
   if(!Object.hasOwn(profiles,m.ruleId)||!['supported','unresolved'].includes(m.structuralState))continue;
   const signals=[];
   for(const a of m.participants){
    const purpose=profiles[m.ruleId][a.role];
    if(!purpose||!a.element||!a.actorId)continue;
    for(const t of l.arrivals){
     const rel=elementRelation(t.element,a.element);
     signals.push({actorId:a.actorId,participantRole:a.role,purpose,arrival:{location:t.location,stem:t.stem,element:t.element,role:t.role??null},relation:rel,direction:direction(rel,purpose),effective:null});
    }
   }
   const contacts=m.participants.flatMap(a=>(anchors.find(x=>x.actorId===a.actorId)?.contacts??[]).map(c=>({actorId:a.actorId,...structuredClone(c)})));
   const directions=[...new Set(signals.map(s=>s.direction).filter(d=>d!=='context-review'))];
   const positive=directions.some(d=>['maintenance-candidate','recovery-candidate','pressure-relief-candidate'].includes(d));
   const negative=directions.some(d=>['injury-candidate','pressure-increase-candidate'].includes(d));
   changes.push({candidateId:m.candidateId,ruleId:m.ruleId,witnessId:m.witnessId,threat:structuredClone(m.threat),mechanism:m.mechanism,domains:[...m.domains],nativeState:m.structuralState,conditions:[...m.conditions],status:positive&&negative?'mixed-review':positive?'support-review':negative?'pressure-review':'context-review',signals,contacts,effectiveChange:null});
  }
  return {layer:l.layer,changes,actualFormationChange:null};
 });
}
