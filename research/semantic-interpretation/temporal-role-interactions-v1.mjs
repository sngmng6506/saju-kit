import {elementRelation} from '../../src/core/elements.js';
const direction=r=>r.type==='same'?'same-element':r.type==='generate'?(r.direction==='left-to-right'?'supply-to-anchor':'drain-from-anchor'):(r.direction==='left-to-right'?'control-of-anchor':'anchor-control-burden');
export function projectTemporalRoleInteractions(natal,temporal,arrivals){
 if(temporal.status!=='diagnostic'||!temporal.observations||!arrivals.length)return [];
 const p=natal.packet;
 const actors=new Map(Object.values(natal.domains).flatMap(d=>d.actors).map(a=>[a.actorId,a]));
 const anchors=new Map();
 const add=(id,element,kind)=>{if(!element)return;const k=JSON.stringify([id,element]);if(!anchors.has(k))anchors.set(k,{actorId:id,element,kinds:[]});const a=anchors.get(k);if(!a.kinds.includes(kind))a.kinds.push(kind);};
 add(null,p.useful?.element,'preferred-useful-element');
 for(const e of p.useful?.candidateElements??[])if(e!==p.useful.element)add(null,e,'useful-candidate');
 for(const [id,a] of actors){
  if(id===p.assistant?.preferredActorId)add(id,a.element,'preferred-assistant');
  if(['preferred','support','adverse','mixed','tradeoff','pattern-anchor'].includes(a.stance))add(id,a.element,a.stance);
 }
 return arrivals.map(l=>{
  const rows=[...anchors.values()].map(a=>{
   const position=a.actorId?.split(':')[1];
   const pair=position?temporal.observations.pairs.find(x=>x.left===l.layer&&x.right===position):null;
   const contacts=[];
   if(pair&&a.actorId.startsWith('visible:')&&pair.stemCombination)contacts.push({kind:'stem-combination-review',signal:structuredClone(pair.stemCombination)});
   if(pair&&a.actorId.startsWith('hidden:'))for(const s of pair.branchSignals)if(['branch.clash','branch.sixHarmony','branch.break','branch.harm'].includes(s.type))contacts.push({kind:'branch-slot-context-review',signal:structuredClone(s)});
   return {...a,kinds:[...a.kinds],relations:l.arrivals.map(t=>({location:t.location,stem:t.stem,element:t.element,role:t.role??null,relation:direction(elementRelation(t.element,a.element)),effective:null})),contacts,effectiveChange:null};
  });
  return {layer:l.layer,anchors:rows,actualImpact:null};
 });
}
