import {buildTemporalObjectivesBundle,buildTemporalObjectivesPair} from './temporal-objectives-v1.mjs';
import {observePatternTransit} from '../../src/features/transit/pattern-arrivals.js';
import {stemInfo} from '../../src/core/elements.js';

const id=(...x)=>JSON.stringify(x);
const unique=xs=>[...new Set(xs)];
const need=(ok,message)=>{if(!ok)throw Error(message);};
const index=(xs,key)=>{const m=new Map(xs.map(x=>[key(x),x]));need(m.size===xs.length,'duplicate source identity');return m;};
const base=()=>({version:'temporal-witnesses-research-v1',patternPolicy:'pattern-outcome-decision-v10',decisionAuthority:false,formed:null,broken:null,rescued:null,actualForce:null,actualOutcome:null,score:null});
export function analyzeTemporalWitnesses(input){
 return projectEndpoint(buildTemporalObjectivesBundle(input));
}
function projectEndpoint({saju,pattern,result}){
 return {...result,witnessReview:project(saju,pattern,result)};
}
export function buildTemporalWitnessPair(input){
 return buildTemporalObjectivesPair(input,projectEndpoint);
}
function project(saju,p,{natal,temporal:t,review:r}){
 const out={...base(),status:r.status,completeHour:r.completeHour,decadeStatus:r.decadeStatus,
  candidates:[],witnesses:[],actors:[],limitations:['natal-witness-not-new-transit-route','group-slot-contact-not-transformation','alternative-binding-not-joint-plan','no-force-or-outcome-confirmation','assistant-extension-not-included']};
 need(natal.objectiveReview.decisionAuthority===false&&r.decisionAuthority===false&&p.selectionAuthority===false,'authority boundary');
 if(!t.observations||!['diagnostic','partial'].includes(natal.objectiveReview.status))return out;
 need(p.version===out.patternPolicy&&p.completeHour===r.completeHour&&p.integrity.status==='consistent','pattern owner mismatch');
 const obs=t.observations,byLayer=index(r.layers,x=>x.layer),arrivals=index(r.arrivals,x=>x.id);
 const physical=index(natal.formation.actors,x=>x.id),groups=index(p.access.groups,x=>x.id);
 const roots=index(p.efficacyReview.mechanismReview.rootContext.occurrences,x=>x.id);
 const compound=index(p.compoundReview,x=>x.candidateId),actors=new Map();
 const edgeRefs=es=>es.flatMap(e=>[e.from,e.to]);
 const bind=(ids)=>unique(ids.filter(Boolean)).map(actorId=>{
  if(!actors.has(actorId)){
   const n=physical.get(actorId),g=groups.get(actorId);
   need(Boolean(n)!==Boolean(g),'unknown or ambiguous witness actor');
   if(g){
    need(g.slots.length===g.positions.length&&g.positions.every(pos=>saju.pillars[pos]&&g.slots.includes('branch:'+pos)),'group slot mismatch');
    actors.set(actorId,{id:actorId,layer:'group',element:g.element,formationId:g.formationId,members:g.members,
     slots:g.positions.map(position=>({id:'branch:'+position,position,branch:saju.pillars[position].branch})),transformationConfirmed:null,effective:null});
   }else{
    const stem=n.layer==='visible'?saju.pillars[n.position].stem:p.access.hidden.find(h=>h.id===actorId)?.stem;
    need(stem&&roots.has(actorId),'missing literal root context');
    const rootIds=unique([...roots.get(actorId).uncontestedRootIds,...roots.get(actorId).contestedRootIds]);
    need(rootIds.every(k=>physical.get(k)?.layer==='hidden'),'unbound root slot');
    actors.set(actorId,{id:actorId,layer:n.layer,position:n.position,stem,element:stemInfo(stem).element,rootIds,
     rootPositions:unique([...rootIds.map(k=>physical.get(k).position),...(n.layer==='hidden'?[n.position]:[])]),effective:null});
   }
  }
  return actorId;
 });
 for(const q of p.reviews){
  const c={candidateId:q.candidateId,family:q.family,status:q.status,anchorActorIds:[],witnessIds:[],actualOutcome:null};
  out.candidates.push(c);
  if(q.status==='out-of-scope')continue;
  const topology=compound.get(q.candidateId);need(topology&&topology.violations.length===0,'invalid compound witness scope');
  c.anchorActorIds=bind(q.anchorIds);
  const ws=index(q.rules.flatMap(rule=>rule.witnesses.map(w=>({rule,w}))),x=>id(x.rule.id,x.w.id));
  for(const {rule,w} of ws.values()){
   const witnessId=id(q.candidateId,rule.id,w.id);
   const mandatoryActorIds=bind([...Object.values(w.roles),...edgeRefs(w.edges)]);
   const alternatives=(w.anchorBindings??[]).map((b,i)=>({id:id(witnessId,'alternative',i),binding:b,
    actorIds:bind([b.anchorId,b.targetId,...(b.edge?edgeRefs([b.edge]):[])]),effective:null}));
   let threatId=null;
   if(rule.kind==='rescue'){
    const threat=topology.threatCoverage.find(x=>x.threat.ruleId===rule.threatRuleId&&x.threat.witnessId===w.threatWitnessId&&x.alternatives.some(a=>a.ruleId===rule.id&&a.witnessId===w.id));
    need(threat&&ws.has(id(rule.threatRuleId,w.threatWitnessId)),'unbound rescue');
    threatId=id(q.candidateId,rule.threatRuleId,w.threatWitnessId);
   }
   // Source exception auxiliary observations are not mandatory actors or
   // a confirmed exception. Preserve the natal predicate, not a transit rewrite.
   const exceptionContext=rule.kind==='exception'?{source:w.source??null,contextScreen:w.contextScreen??null,conditions:w.conditions??null,
    visibleHurtingActorIds:bind(w.visibleHurtingIds??[]),wealthActorIds:bind(w.wealthIds??[]),resourceActorIds:bind(w.resourceIds??[]),
    climatePolicy:w.climatePolicy??null,exceptionApplied:null}:null;
   out.witnesses.push({id:witnessId,candidateId:q.candidateId,ruleId:rule.id,witnessId:w.id,kind:rule.kind,impact:rule.impact??null,exceptionContext,
    roles:w.roles,edges:w.edges,mandatoryActorIds,alternatives,threatId,unresolvedConditions:rule.unresolvedConditions??[],effective:null});
   c.witnessIds.push(witnessId);
  }
 }
 const literals=[...actors.values()].filter(x=>x.layer!=='group');
 const observations=observePatternTransit(literals.map(a=>({...a,occurrenceId:a.id})),obs);
 for(const [i,a] of literals.entries()){
  const row=observations[i];need(row.occurrenceId===a.id,'literal projection identity');
  a.layers=row.layers.map(l=>{
   const layerId=byLayer.get(l.id).id;
   return {layerId,arrivals:l.arrivals.map(x=>{
    const arrivalId=id(layerId,x.location,x.stem,x.role??null);need(arrivals.has(arrivalId),'arrival identity');
    return {arrivalId,exact:x.exact,sameElementOtherStem:x.sameElementOtherStem,relation:x.relation};
   }),rootContacts:l.rootContacts.map(x=>({...x,rootIds:a.rootIds.filter(k=>physical.get(k).position===x.position),effective:null})),
    stemCombinationContacts:l.stemCombinationContacts,effective:null};
  });
 }
 for(const g of actors.values())if(g.layer==='group')g.layers=obs.layers.map(l=>({layerId:byLayer.get(l.id).id,
  constituentContacts:obs.pairs.filter(p=>p.left===l.id&&g.slots.some(s=>s.position===p.right)&&p.branchSignals.length).map(p=>({slotId:'branch:'+p.right,position:p.right,signals:p.branchSignals,effective:null})),
  sameMemberBranch:g.members.includes(l.pillar.branch),transformationConfirmed:null,effective:null}));
 out.actors=[...actors.values()];
 return out;
}
