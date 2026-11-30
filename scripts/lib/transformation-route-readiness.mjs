// H6-G: conditional route readiness over original observations, not efficacy.
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {elementRelation} from '../../src/core/elements.js';
import {reviewTransformationMechanisms} from './transformation-mechanisms.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
export const TRANSFORMATION_ROUTE_VERSION='transformation-route-readiness-v1';
const order=['year','month','day','hour'];
const slot=n=>n.layer+':'+n.position;
const key=(...xs)=>JSON.stringify(xs);
const unique=xs=>[...new Set(xs)].sort();
const controls=(a,b)=>{const r=elementRelation(a,b);return r.type==='control'&&r.direction==='left-to-right';};
const clauses={
 'anchored-local-route':'All acting occurrences have an observed substantial root/anchor and every edge is local. Structural support, not sufficient force.',
 'actor-control-contact':'An acting occurrence has a local incoming control contact from an actor with a substantial anchor. Research caveat, not effective suppression.',
 'root-clash-exposure':'All observed substantial anchors of an acting occurrence are exposed to clash. Research caveat, not root loss.',
 'participant-dependency':'An actor participates in its own proposed formation or all its observed substantial anchors participate. Not independent support.',
 'intervening-control':'A visible intervening stem controls the edge source. Contact only, not proven obstruction.',
 'recipient-support':'A controlled recipient has a substantial root or local incoming generation from an anchored actor. Countervailing context, not proof of resistance.'
};
function routeReview(c,d){
 const nodes=new Map(d.nodes.map(n=>[n.id,n])),edges=d.edges;
 const incoming=(id,type)=>edges.filter(e=>e.to===id&&e.type===type);
 const participating=new Set(c.occurrence.slots);
 const routeMap=new Map();
 function add(purpose,es){
  if(!es.length)return;
  const id=key(es.map(e=>[e.from,e.to,e.type]));
  const r=routeMap.get(id)??{id,edges:es.map(e=>({...e})),purposes:[]};
  if(!r.purposes.includes(purpose))r.purposes.push(purpose);
  routeMap.set(id,r);
 }
 for(const p of c.pressures){
  for(const x of p.controlContacts)add('pressure-control',[x.edge]);
  for(const x of p.mediationContacts)add('mediation',x.edges);
  if(p.kinds.includes('target-control'))for(const e of edges.filter(e=>e.from===p.id&&e.type==='control'&&nodes.get(e.to).element===c.target))add('target-damage',[e]);
 }
 for(const g of c.generatorPressure)for(const x of g.controllers)add('generator-pressure',[x.edge]);
 for(const g of c.generators)for(const e of edges.filter(e=>e.from===g.id&&e.type==='generate'&&nodes.get(e.to).element===c.target))add('target-supply',[e]);
 function profile(id){
  const n=nodes.get(id);
  const roots=n.layer==='stem'?d.roots.find(r=>r.position===n.position).positions.filter(p=>p.strongestRole!==null).map(p=>({slot:'branch:'+p.position,role:p.strongestRole,clashExposed:p.exposedToClash,position:p.position,exactStem:p.matches.some(m=>m.stem===n.stem)})):
   [{slot:slot(n),role:n.role,position:n.position,clashExposed:d.roots.some(r=>r.positions.some(p=>p.position===n.position&&p.exposedToClash)),exactStem:null}];
  const anchorSlots=unique(roots.filter(r=>r.role!=='residual').map(r=>r.slot));
  return {id,slot:slot(n),element:n.element,layer:n.layer,position:n.position,roots,anchorSlots,
   monthRelation:elementRelation(d.season.monthPrincipalElement,n.element),
   participating:participating.has(slot(n)),
   incomingControl:incoming(id,'control').map(e=>({...e})),
   incomingGeneration:incoming(id,'generate').map(e=>({...e}))};
 }
 const profiles=new Map(d.nodes.map(n=>[n.id,profile(n.id)]));
 const anchoredLocal=es=>es.filter(e=>e.local&&profiles.get(e.from).anchorSlots.length>0);
 const routes=[...routeMap.values()].map(r=>{
  const nodeIds=[r.edges[0].from,...r.edges.map(e=>e.to)],actors=nodeIds.slice(0,-1).map(profile),recipient=profile(nodeIds.at(-1));
  const intervening=r.edges.flatMap(e=>{
   const a=nodes.get(e.from),b=nodes.get(e.to),lo=Math.min(order.indexOf(a.position),order.indexOf(b.position)),hi=Math.max(order.indexOf(a.position),order.indexOf(b.position));
   return d.nodes.filter(n=>n.layer==='stem'&&order.indexOf(n.position)>lo&&order.indexOf(n.position)<hi&&controls(n.element,a.element)).map(n=>({edge:[e.from,e.to],actorId:n.id,slot:slot(n)}));
  });
  const actorAnchorSlots=unique(actors.flatMap(a=>a.anchorSlots));
  const actorSlots=unique(actors.map(a=>a.slot));
  const resources=unique([...actorSlots,...actorAnchorSlots]);
  const features={allActorsAnchored:actors.every(a=>a.anchorSlots.length>0),allEdgesLocal:r.edges.every(e=>e.local),
   actorControlContact:actors.some(a=>a.incomingControl.length>0),anchoredLocalActorControl:actors.some(a=>anchoredLocal(a.incomingControl).length>0),
   rootClashExposure:actors.some(a=>a.roots.some(h=>h.clashExposed)),allAnchorsClashExposed:actors.some(a=>a.anchorSlots.length>0&&a.roots.filter(h=>h.role!=='residual').every(h=>h.clashExposed)),
   participantContact:resources.some(s=>participating.has(s)),participantDependency:actors.some(a=>a.participating||(a.anchorSlots.length>0&&a.anchorSlots.every(s=>participating.has(s)))),interveningControl:intervening.length>0,
   recipientSupport:r.edges.at(-1).type==='control'&&(recipient.anchorSlots.length>0||recipient.incomingGeneration.length>0),
   substantialRecipientSupport:r.edges.at(-1).type==='control'&&(recipient.anchorSlots.length>0||anchoredLocal(recipient.incomingGeneration).length>0)};
  return {...r,nodeIds,actors,recipient,intervening,resources,features,effective:null};
 });
 // One proof per candidate, one proposition per route. Signed conclusions
 // concern only structural readiness; absence of a fact is never a contrary sign.
 const propositions=[],evidence=[],rules=[];
 for(const r of routes){
  const id=r.id;
  propositions.push({id,kind:'route-readiness',level:'structural-hypothesis',subject:c.candidateId});
  const conditions=[
   ['anchored-local-route',r.features.allActorsAnchored&&r.features.allEdgesLocal,'for'],
   ['actor-control-contact',r.features.anchoredLocalActorControl,'against'],
   ['root-clash-exposure',r.features.allAnchorsClashExposed,'against'],
   ['participant-dependency',r.features.participantDependency,'against'],
   ['intervening-control',r.features.interveningControl,'against'],
   ['recipient-support',r.features.substantialRecipientSupport,'against']];
  for(const [clause,observed,sign] of conditions){
   const p=key(id,clause);
   propositions.push({id:p,kind:clause,level:'observation',subject:c.candidateId});
   if(observed)evidence.push({id:'fact:'+p,propositionId:p,sign:'for',applicability:'observed',refs:[{owner:'route-context',id,field:clause}]});
   rules.push({id:p,policyId:TRANSFORMATION_ROUTE_VERSION,premises:[{propositionId:p,sign:'for'}],conclusion:{propositionId:id,sign},applicability:'observed',refs:[{owner:'route-research-clause',id:clause,field:'basis'}]});
  }
 }
 const proof=evaluateArguments({scope:d.completeHour?'complete':'partial',propositions,evidence,rules});
 if(!['diagnostic','partial'].includes(proof.status))throw Error('route proof '+proof.status);
 const byJudgment=new Map(proof.judgments.map(j=>[j.id,j]));
 const resources=[...new Set(routes.flatMap(r=>r.resources))].sort().map(s=>({slot:s,routeIds:routes.filter(r=>r.resources.includes(s)).map(r=>r.id)})).filter(x=>x.routeIds.length>1);
 const groups=new Map();
 for(const r of routes)for(const p of r.purposes){
  const id=key(p,r.recipient.id);if(!groups.has(id))groups.set(id,{purpose:p,recipientId:r.recipient.id,routeIds:[]});groups.get(id).routeIds.push(r.id);
 }
 // Compare feature sets only for same purpose and literal endpoint.
 // Never infer dominance of actual force; partial inputs withhold comparison.
 const comparisons=[];
 const byRoute=new Map(routes.map(r=>[r.id,r]));
 for(const g of groups.values())for(let i=0;i<g.routeIds.length;i++)for(let j=i+1;j<g.routeIds.length;j++){
  const a=byRoute.get(g.routeIds[i]),b=byRoute.get(g.routeIds[j]);
  const axes=Object.keys(a.features);
  const differences=axes.filter(k=>a.features[k]!==b.features[k]).map(k=>({axis:k,left:a.features[k],right:b.features[k]}));
  const shared=a.resources.filter(s=>b.resources.includes(s));
  comparisons.push({purpose:g.purpose,recipientId:g.recipientId,left:a.id,right:b.id,featureDifferences:d.completeHour?differences:null,sharedResources:shared,
   structuralTradeoff:d.completeHour?(differences.length?'different-observed-features':'same-observed-features'):'partial',priority:null});
 }
 return {candidateId:c.candidateId,target:c.target,routes:routes.map(r=>({...r,readiness:byJudgment.get(r.id).state})),proof,sharedResources:resources,comparisonGroups:[...groups.values()],comparisons,
  effectivePriority:null,transformation:null,selectionAuthority:false};
}
export function reviewTransformationRouteReadiness(saju){
 const d=analyzeRootDynamics({saju}),m=reviewTransformationMechanisms(saju,{includeOccurrence:true});
 return {version:TRANSFORMATION_ROUTE_VERSION,status:m.status,completeHour:d.completeHour,candidates:m.candidates.map(c=>routeReview(c,d)),
  researchClauses:{...clauses},selectedScenario:null,selectionAuthority:false,limitations:['structural-readiness-not-force','no-cancellation','no-relative-force-priority','original-graph-only','no-independent-validation']};
}
