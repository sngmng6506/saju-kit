import {analyzeUsefulElementObjectives} from './useful-element-objectives-v1.mjs';

const id=(...parts)=>JSON.stringify(parts);
const need=(ok,message)=>{if(!ok)throw Error(message);};
const sameWitness=(a,b)=>a.candidateId===b.candidateId&&a.ruleId===b.ruleId&&a.witnessId===b.witnessId;
const scopeOf=x=>x.scope==='mandatory'||x.scope==='anchor-alternative';
// A priority contact lacks the full bindingKey (target and basis).
// Even equal anchor and edge are only a partial identity match.
export function compareContactContext(contact,link){
 need(scopeOf(contact)&&scopeOf(link),'invalid witness scope');
 if(!sameWitness(contact,link))return 'separate-witness-context';
 if(contact.scope==='mandatory'&&link.scope==='mandatory')return 'same-mandatory-witness';
 if(contact.scope!==link.scope)return 'mandatory-and-alternative-context';
 const [anchor,, ,from,to,kind]=JSON.parse(link.bindingKey);
 return anchor===contact.anchorId&&from===contact.from&&to===contact.to&&kind===contact.edgeKind?
  'same-anchor-edge-context':'different-alternative-context';
}
const bindingsEqual=(a,b,node)=>a.literalBindings[node]===b.literalBindings[node];
const compatibleBinding=(a,b)=>!a.bindingKey||!b.bindingKey||a.bindingKey===b.bindingKey;
const linkRef=l=>({candidateId:l.candidateId,ruleId:l.ruleId,witnessId:l.witnessId,kind:l.kind,scope:l.scope,anchorId:l.anchorId,bindingKey:l.bindingKey,literalBindings:{...l.literalBindings}});
const base=()=>({version:'useful-element-compatibility-research-v1',decisionAuthority:false,compatibilityConfirmed:null,antagonismConfirmed:null,usefulElement:null,favorableElements:null,unfavorableElements:null,methodOrder:null});
export function analyzeUsefulElementCompatibility(input){
 const bundle=analyzeUsefulElementObjectives(input);
 return {...bundle,compatibilityReview:project(bundle)};
}
function project({synthesis:s,objectiveReview:o}){
 const result={...base(),status:o.status,links:[],supplyReviews:[],contactJoins:[],limitations:[
  'same-actor-not-shared-effective-capacity','different-actor-not-substitution','alternative-context-not-joint-plan',
  'same-threat-not-effective-rescue','no-contact-not-noninterference','no-confirmed-compatibility-or-precedence']};
 if(!['diagnostic','partial'].includes(o.status))return result;
 need(o.decisionAuthority===false&&s.selectionAuthority===false,'authority boundary');
 const patternIds=new Map(o.objectives.filter(x=>x.method==='pattern').map(x=>[x.sourceRef.candidateId,x.id]));
 const climate=o.objectives.filter(x=>x.method==='climate');
 const byActor=new Map();
 for(const g of climate)for(const stem of g.observations.requiredStems)for(const actor of stem.exactVisibleIds){
  if(!byActor.has(actor))byActor.set(actor,[]);
  byActor.get(actor).push({climateObjectiveId:g.id,stem:stem.stem,alternative:g.sourceRef.alternative});
 }
 const objectives=new Map(o.objectives.map(x=>[x.id,x])),links=new Map();
 function add(method,objectiveId,pathId,link,nodes,damage=null){
  need(objectives.get(objectiveId)?.method===method&&patternIds.has(link.candidateId)&&link.effective===null&&scopeOf(link),'invalid link');
  const refs=linkRef(link);
  const nodeMap=new Map(nodes.map(n=>[n.nodeId,n]));
  const actorIds=[...new Set(Object.values(refs.literalBindings))].sort();
  // A linked graph path may use branch aggregates; require the owner's
  // literal binding, never select a hidden stem from an aggregate.
  for(const [node,actor] of Object.entries(refs.literalBindings))need(nodeMap.get(node)?.occurrenceIds.includes(actor),'literal actor mismatch');
  const damageRef=damage?linkRef(damage):null;
  const key=id(method,objectiveId,pathId,refs,damageRef);
  const row={id:key,method,objectiveId,pathId,patternObjectiveId:patternIds.get(link.candidateId),witness:refs,damageWitness:damageRef,
   actorIds,exactClimateActorRefs:actorIds.flatMap(actor=>(byActor.get(actor)??[]).map(x=>({actorId:actor,...x}))),
   relation:method==='mediation'?'same-literal-generation-path':'bound-threat-remedy-context',effective:null,compatibilityConfirmed:null};
  if(links.has(key))need(JSON.stringify(links.get(key))===JSON.stringify(row),'link identity collision');else links.set(key,row);
 }
 for(const [i,p] of s.supplementaryMethods.mediation.pairs.entries())for(const route of p.routes)for(const link of route.patternLinks)
  add('mediation',id('mediation',i),route.id,link,route.nodes);
 for(const m of s.supplementaryMethods.remedy.motifs)for(const [i,r] of m.remedies.entries())for(const rescue of r.rescueLinks){
  const damages=m.damageLinks.filter(d=>d.candidateId===rescue.candidateId&&d.ruleId===rescue.threatRuleId&&d.witnessId===rescue.threatWitnessId&&bindingsEqual(d,rescue,m.threat.nodeId)&&compatibleBinding(d,rescue));
  need(damages.length>0,'missing bound threat');
  for(const d of damages)add('remedy',id('remedy',m.id),i,rescue,[r.node,m.threat],d);
 }
 result.links=[...links.values()];
 const byCandidateActor=new Map();
 for(const l of result.links)for(const actor of l.actorIds){
  const key=id(l.witness.candidateId,actor);if(!byCandidateActor.has(key))byCandidateActor.set(key,[]);byCandidateActor.get(key).push(l);
 }
 for(const c of o.contacts){
  const ref=c.sourceRef,actor=ref.occurrenceId;
  const p=s.priorityReview.candidates.find(x=>x.candidateId===ref.candidateId);
  const raw=p?.contacts.find(x=>x.ruleId===ref.ruleId&&x.witnessId===ref.witnessId&&x.scope===ref.scope&&x.anchorId===ref.anchorId&&x.from===ref.from&&x.to===ref.to&&x.edgeKind===ref.edgeKind&&x.climateOccurrenceId===actor);
  need(raw,'missing source contact');
  for(const objectiveId of c.climateObjectiveIds){
   const g=objectives.get(objectiveId),stem=g.observations.requiredStems.find(x=>x.stem===raw.climateStem);
   need(g.method==='climate'&&stem?.exactVisibleIds.includes(actor),'contact stem mismatch');
   const alternatives=stem.exactVisibleIds.filter(x=>x!==actor);
   need(alternatives.every(x=>raw.otherExactIds.includes(x))&&alternatives.length===raw.otherExactIds.length,'alternative identity mismatch');
   result.supplyReviews.push({id:id(c.id,objectiveId),contactId:c.id,climateObjectiveId:objectiveId,requiredStem:stem.stem,
    contactedActorId:actor,otherExactActorIds:alternatives,scope:g.sourceRef.alternative?'conditional-alternative':'baseline',
    observation:alternatives.length?'other-exact-occurrence-observed':s.completeHour?'no-other-exact-visible-occurrence-observed':'other-exact-occurrence-unknown',
    replacementConfirmed:null,interferenceConfirmed:null,adequacyConfirmed:null});
  }
  for(const l of byCandidateActor.get(id(ref.candidateId,actor))??[]){
   result.contactJoins.push({contactId:c.id,linkId:l.id,actorId:actor,context:compareContactContext(ref,l.witness),compatibilityConfirmed:null,interferenceConfirmed:null});
  }
 }
 return result;
}
