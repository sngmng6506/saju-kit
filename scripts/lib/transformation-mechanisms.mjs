// H6-F: neutral mechanism witnesses over the original occurrence graph.
// Not a classifier, no net strength, no automatic cancellation.
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {elementRelation} from '../../src/core/elements.js';
import {reviewJointTransformation} from './joint-transformation.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
export const TRANSFORMATION_MECHANISMS_VERSION='transformation-mechanisms-research-v1';
const slot=n=>n.layer+':'+n.position;
const left=(a,b,type)=>{const r=elementRelation(a,b);return r.type===type&&r.direction==='left-to-right';};
const supports=(a,b)=>a===b||left(a,b,'generate');
const key=(...x)=>JSON.stringify(x);
const sourceRegistry={
 REN_TRUE:{section:'化象',url:'https://taoly.app/library/bazi/di-tian-sui-chan-wei/049/'},
 REN_FALSE:{section:'假化',url:'https://taoly.app/library/bazi/di-tian-sui-chan-wei/051/'}
};
const clauses={
 'rooted-projection':{source:'REN_TRUE',basis:'rooted visible target is a supply witness, not actual sufficiency'},
 'anchored-generator':{source:'REN_FALSE',basis:'generator supply must be examined together with pressure on the generator'},
 'competition-control':{source:'REN_TRUE',basis:'control of competing peers may matter; contact does not establish removal'},
 'original-support-control':{source:'REN_TRUE',basis:'control of original-day resource may matter; contact does not establish removal'},
 'target-damage':{source:'REN_TRUE',basis:'target damage and formation are separate review axes'},
 'generator-pressure':{source:'REN_FALSE',basis:'pressure on the generator may weaken the supply; no force inferred'},
 'original-retention':{source:'REN_FALSE',basis:'original roots or external support motivate retention review'},
 'control-contact':{source:null,basis:'directed control witness, not effective control'},
 'mediation-contact':{source:null,basis:'generation route with distinct physical slots, not effective mediation'}
};
function analyze(node,local,d){
 const target=node.target,day=d.dayMaster.element,dayPair=node.layer==='stem'&&node.positions.includes('day');
 const nodes=d.nodes,byId=new Map(nodes.map(n=>[n.id,n]));
 const occupied=new Set(node.slots);
 const isParticipant=n=>occupied.has(slot(n));
 const anchor=n=>n.layer==='stem'?n.rootPositions.some(p=>nodes.some(h=>h.layer==='branch'&&h.position===p&&h.element===n.element&&h.role!=='residual')):n.role!=='residual';
 const annotate=n=>({id:n.id,slot:slot(n),element:n.element,layer:n.layer,position:n.position,participating:isParticipant(n),substantialAnchor:anchor(n),rootPositions:n.rootPositions??[],role:n.role??null});
 const outgoing=(id,type)=>d.edges.filter(e=>e.from===id&&e.type===type);
 const incoming=(id,type)=>d.edges.filter(e=>e.to===id&&e.type===type);
 const targetRoots=target===null?[]:nodes.filter(n=>n.layer==='branch'&&n.element===target).map(annotate);
 const targetProjections=target===null?[]:nodes.filter(n=>n.layer==='stem'&&n.element===target).map(annotate);
 const generators=target===null?[]:nodes.filter(n=>left(n.element,target,'generate')).map(annotate);
 const competitors=node.layer==='stem'?new Set(local.observations.competition.map(c=>c.other)):new Set();
 const pressures=new Map();
 function add(n,kind){
  const p=pressures.get(n.id)??{...annotate(n),kinds:[],controlContacts:[],mediationContacts:[],effective:null};
  if(!p.kinds.includes(kind))p.kinds.push(kind);
  pressures.set(n.id,p);
 }
 if(target!==null){
  for(const n of nodes){
   if(isParticipant(n))continue;
   if(left(n.element,target,'control'))add(n,'target-control');
   if(n.layer==='stem'&&competitors.has(n.position))add(n,'competing-partner');
   if(dayPair&&day!==target&&supports(n.element,day))add(n,n.layer==='branch'&&n.element===day?'original-day-root':'original-day-support');
  }
 }
 for(const p of pressures.values()){
  p.controlContacts=incoming(p.id,'control').map(e=>({edge:{...e},actor:annotate(byId.get(e.from)),confirmed:null}));
  // A mediation route links the pressure source to an actual target-element
  // occurrence through a distinct intermediate physical slot. No virtual root.
  if(p.kinds.includes('target-control')){
   for(const a of outgoing(p.id,'generate'))for(const b of outgoing(a.to,'generate')){
    const route=[p.id,a.to,b.to].map(id=>byId.get(id));
    if(route[2].element!==target||new Set(route.map(slot)).size!==3)continue;
    p.mediationContacts.push({nodes:route.map(annotate),edges:[{...a},{...b}],local:a.local&&b.local,confirmed:null});
   }
  }
 }
 const generatorPressure=generators.map(g=>({generator:g,controllers:incoming(g.id,'control').map(e=>({edge:{...e},actor:annotate(byId.get(e.from)),confirmed:null})),effective:null}));
 const propositions=[],evidence=[],rules=[];
 const prop=(id,level)=>{propositions.push({id,kind:id,subject:node.id,level});return id;};
 const observation=(id,refs)=>{prop(id,'observation');if(refs.length)evidence.push({id:'fact:'+id,propositionId:id,sign:'for',applicability:'observed',refs:refs.map(ref=>({owner:'original-graph',id:ref,field:'occurrence'}))});return id;};
 const emit=(id,clause,refs)=>{
  const p=observation('obs:'+id,refs);prop(id,'structural-hypothesis');
  rules.push({id,policyId:TRANSFORMATION_MECHANISMS_VERSION,premises:[{propositionId:p,sign:'for'}],conclusion:{propositionId:id,sign:'for'},applicability:'observed',refs:[{owner:'mechanism-source-clause',id:clause,field:'basis'}]});
 };
 // Separate hypotheses, no vote or implicit priority. Bound references by
 // the number of literal occurrence nodes in a natal chart.
 emit('rooted-target-projection','rooted-projection',targetProjections.filter(n=>n.substantialAnchor&&!n.participating).map(n=>n.id));
 emit('anchored-target-generator','anchored-generator',generators.filter(n=>n.substantialAnchor&&!n.participating).map(n=>n.id));
 emit('original-retention-review','original-retention',[...pressures.values()].filter(p=>p.kinds.some(k=>k.startsWith('original-day'))).map(p=>p.id));
 for(const p of pressures.values()){
  for(const kind of p.kinds){
   const clause=kind==='target-control'?'target-damage':kind==='competing-partner'?'competition-control':'original-retention';
   emit(key('pressure',kind,p.id),clause,[p.id]);
  }
  for(const c of p.controlContacts){
   // Participant actors remain visible, but the contact cannot establish
   // independent support of their own proposed transformation.
   const clause=p.kinds.includes('competing-partner')?'competition-control':p.kinds.includes('original-day-support')?'original-support-control':'control-contact';
   emit(key('control',p.id,c.actor.id),clause,[p.id,c.actor.id]);
  }
  for(const c of p.mediationContacts)emit(key('mediation',...c.nodes.map(n=>n.id)),'mediation-contact',c.nodes.map(n=>n.id));
 }
 for(const g of generatorPressure)for(const c of g.controllers)emit(key('generator-pressure',g.generator.id,c.actor.id),'generator-pressure',[g.generator.id,c.actor.id]);
 const proof=evaluateArguments({scope:d.completeHour?'complete':'partial',propositions,evidence,rules});
 if(!['diagnostic','partial'].includes(proof.status))throw Error('mechanism proof '+proof.status);
 return {candidateId:node.id,family:node.family,target,dayPair,monthPrincipalElement:d.season.monthPrincipalElement,
  monthRelation:target===null?null:elementRelation(d.season.monthPrincipalElement,target),
  targetRoots,targetProjections,generators,pressures:[...pressures.values()],generatorPressure,proof,
  localContext:node.localContext,necessaryConditionsValidated:false,sufficientConditionsValidated:false,
  transformation:null,selectionAuthority:false};
}
export function reviewTransformationMechanisms(saju,{includeOccurrence=false}={}){
 const joint=reviewJointTransformation(saju),d=analyzeRootDynamics({saju});
 const rows=new Map([...joint.localReviews.stem.candidates,...joint.localReviews.six.candidates,...joint.localReviews.group.candidates].map(r=>[r.id,r]));
 const candidates=joint.nodes.map(n=>({...analyze(n,rows.get(n.id),d),...(includeOccurrence?{occurrence:{positions:n.positions.slice(),slots:n.slots.slice()}}:{})}));
 return {version:TRANSFORMATION_MECHANISMS_VERSION,status:joint.status,completeHour:d.completeHour,candidates,
  sourceRegistry:JSON.parse(JSON.stringify(sourceRegistry)),sourceClauses:JSON.parse(JSON.stringify(clauses)),
  selectedScenario:null,selectionAuthority:false,limitations:['original-graph-only','contacts-not-effects','no-force-order','no-independent-validation','no-final-classification']};
}
