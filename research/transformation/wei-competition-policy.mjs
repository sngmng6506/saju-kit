import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeWeiFormation} from './wei-formation-policy.mjs';
import {reviewPairAllocation,projectExistentialGroup} from './pair-allocation.mjs';
import {elementRelation} from '../../src/core/elements.js';
const sourceId='wei-qianli-competition-development-v1';
const sourceUrl='https://www.cnddy.com/1607.html';
const order=['year','month','day','hour'];
const distance=(a,b)=>Math.abs(order.indexOf(a)-order.indexOf(b));
const relation=(a,b,k)=>{const r=elementRelation(a,b);return r.type===k&&r.direction==='left-to-right';};
const sort=xs=>[...new Set(xs)].sort();
const equal=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const fact=(predicate,state,refs=[])=>({predicate,state,refs});
const motif=(ruleId,formation,conditions,enabled)=>({ruleId,formation,conditions,matched:enabled&&conditions.every(x=>x.state===true),kind:'source-scoped-development-proxy',sourceId,sourceUrl});

// Source-scoped competition hypotheses. Each positive candidate or group
// claim has its own sufficient motif. No case identifiers or labels in input.
export function composeWeiCompetition(r,{saju}={}){
 const prior=composeWeiFormation(r);
 const base={version:sourceId,status:prior.status,completeHour:prior.completeHour,sourceId,sourceUrl,actualTransformation:null,decisionAuthority:false};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:prior.issues,reviews:[],groups:[],crossPairRelations:[]};
 const alloc=reviewPairAllocation(order.map(k=>saju.pillars[k]?.stem??null));
 if(alloc.completeHour!==r.completeHour||!equal(alloc.competition.candidates.map(c=>c.id),r.competition.candidates.map(c=>c.id)))throw Error('allocation parity');
 const cs=r.competition.candidates,env=r.stages.branchEnvironment;
 const actors=new Map(r.stages.natalActions.context.shared.occurrences.filter(a=>a.layer==='visible').map(a=>[a.position,a]));
 const slots=env.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position})));
 const byId=new Map(prior.reviews.map(p=>[p.candidateId,p]));
 const condition=(id,name)=>byId.get(id).readings[0].conditions.find(f=>f.predicate===name);
 const monthMatch=id=>condition(id,'wei-month-clause').state;
 const anchor=id=>condition(id,'wei-literal-principal-month-or-complete-unclashed-target-group').state;
 const noRoot=id=>condition(id,'no-clean-own-principal-of-nontarget-original').state;
 const reviews=[],groups=[];
 for(const g of alloc.groups){
  const members=g.candidateIds.map(id=>cs.find(c=>c.id===id));
  const positions=sort(members.flatMap(c=>c.participants));
  const external=[...actors.values()].filter(a=>!positions.includes(a.position));
  const shared=positions.filter(p=>members.every(c=>c.participants.includes(p)));
  const rivalReview=members.map(c=>{
   const others=members.filter(q=>q.id!==c.id&&q.participants.some(p=>c.participants.includes(p)));
   const rivals=others.map(q=>{
    const rival=q.participants.find(p=>!c.participants.includes(p)),selected=c.participants.find(p=>!q.participants.includes(p));
    const a=actors.get(rival);
    const helperRows=external.filter(h=>distance(h.position,rival)===1).flatMap(h=>{
     const result=[];
     if(distance(h.position,selected)>1&&relation(h.element,a.element,'control'))result.push({kind:'control-rival',helperId:h.occurrenceId,rivalId:a.occurrenceId,actualEffect:null});
     if(relation(a.element,h.element,'generate')&&relation(h.element,c.target,'generate')&&distance(h.position,selected)<distance(rival,selected))result.push({kind:'drain-rival-and-supply-target',helperId:h.occurrenceId,rivalId:a.occurrenceId,actualEffect:null});
     return result;
    });
    const ownRoot=slots.filter(s=>s.position===rival&&s.element===a.element&&s.role==='principal'&&s.state!=='clash-exposed');
    const separated=g.candidates.find(x=>x.candidateId===c.id).remoteSeparatedRivalIds.includes(q.id);
    return {candidateId:q.id,rivalPosition:rival,selectedPosition:selected,separated,rivalAdjacent:q.adjacent,ownPrincipalRefs:ownRoot.map(s=>s.id),helpers:helperRows,actualSuppression:null};
   });
   return {candidateId:c.id,rivals};
  });
  const singletonRival=members.length===2&&shared.length===1&&positions.length===3;
  const dayShared=singletonRival&&shared[0]==='day';
  const bothAdjacent=singletonRival&&members.every(c=>c.adjacent);
  const allHelperRoutes=rivalReview.flatMap(x=>x.rivals.flatMap(y=>y.helpers));
  const readings=[];
  for(const c of members){
   const priorRow=byId.get(c.id),rv=rivalReview.find(x=>x.candidateId===c.id).rivals;
   const rival=rv.length===1?rv[0]:null;
   const controlled=rival?.helpers.filter(h=>h.kind==='control-rival')??[];
   const drained=rival?.helpers.filter(h=>h.kind==='drain-rival-and-supply-target')??[];
   const positive=[
    motif('adjacent-pair-with-separated-draining-rival','transformed',[
     fact('adjacent-day-pair',c.adjacent&&c.includesDay,c.participants),
     fact('month-and-target-anchor',monthMatch(c.id)&&anchor(c.id)),
     fact('no-clean-own-principal-of-nontarget-original',noRoot(c.id)),
     fact('single-separated-nonadjacent-rival',!!rival&&rival.separated&&!rival.rivalAdjacent,rival?[rival.candidateId]:[]),
     fact('local-drain-and-supply-route',drained.length>0,drained.map(h=>h.helperId))
    ],r.completeHour&&singletonRival),
    motif('bilateral-day-rival-controlled','transformed',[
     fact('adjacent-day-pair',c.adjacent&&c.includesDay,c.participants),
     fact('month-and-target-anchor',monthMatch(c.id)&&anchor(c.id)),
     fact('rival-without-own-principal',!!rival&&!rival.ownPrincipalRefs.length,rival?.ownPrincipalRefs??[]),
     fact('local-external-control-of-rival-not-selected-partner',controlled.length>0,controlled.map(h=>h.helperId))
    ],r.completeHour&&dayShared&&bothAdjacent)
   ];
   const active=positive.filter(x=>x.matched);
   const states=sort([...(priorRow.prediction.formation?[priorRow.prediction.formation]:[]),...active.map(x=>x.formation)]);
   readings.push({candidateId:c.id,target:c.target,previousPrediction:priorRow.prediction,readings:positive,rivals:rv,
    prediction:{formation:states.length===1?states[0]:null,quality:null},actualTransformation:null,decisionAuthority:false});
  }
  // Equal multiplicity: a complete adjacent perfect matching exists.
  // The source's group claim is existential, not proof of either edge.
  const fullAdjacentAllocations=g.allocations.filter(a=>a.length===2&&a.every(id=>cs.find(c=>c.id===id).adjacent));
  const balanced=members.length===4&&positions.length===4&&g.maxPairs===2;
  const targetPrincipal=slots.filter(s=>s.element===g.target&&s.role==='principal'&&s.state!=='clash-exposed');
  const groupReadings=[
   motif('balanced-two-by-two-adjacent-allocation','transformed',[
    fact('balanced-four-position-complete-bipartite-group',balanced,g.candidateIds),
    fact('full-adjacent-disjoint-allocation',fullAdjacentAllocations.length>0,fullAdjacentAllocations),
    fact('wei-target-month-clause',members.some(c=>c.includesDay&&monthMatch(c.id)),[env.monthBranch]),
    fact('unclashed-target-principal-observed',targetPrincipal.length>0,targetPrincipal.map(s=>s.id))
   ],r.completeHour&&balanced),
   motif('unrelieved-bilateral-day-rivalry','not-transformed',[
    fact('single-day-stem-two-adjacent-rivals',dayShared&&bothAdjacent,g.candidateIds),
    fact('target-season-anchor',members.every(c=>monthMatch(c.id)&&anchor(c.id))),
    fact('no-modeled-external-rival-control-or-drain',allHelperRoutes.length===0),
    fact('no-positive-candidate-claim',readings.every(x=>x.prediction.formation!=='transformed'))
   ],r.completeHour&&dayShared&&bothAdjacent)
  ];
  const positives=readings.filter(x=>x.prediction.formation==='transformed').map(x=>x.candidateId);
  const sharedConflict=g.contests.some(e=>e.candidateIds.every(id=>positives.includes(id)));
  const final=sharedConflict?readings.map(x=>positives.includes(x.candidateId)?{...x,prediction:{formation:null,quality:null},allocationConflict:true}:x):readings;
  const projected=projectExistentialGroup(g,final.map(x=>({candidateId:x.candidateId,formation:x.prediction.formation,scope:'unconditional-candidate-prediction'})),{completeHour:r.completeHour});
  const groupStates=sort([...(projected.formation?[projected.formation]:[]),...groupReadings.filter(x=>x.matched).map(x=>x.formation)]);
  groups.push({candidateIds:[...g.candidateIds],target:g.target,readings:groupReadings,formation:r.completeHour&&!sharedConflict&&groupStates.length===1?groupStates[0]:null,quality:null,formationConflict:sharedConflict||groupStates.length>1,
   possibleFullAdjacentAllocations:fullAdjacentAllocations,selectedAllocation:null,actualTransformation:null,decisionAuthority:false});
  reviews.push(...final);
 }
 // Distinct disjoint targets may interfere, but a hypothetical transformed
 // pair is not an actual controller. Do not transfer either formation label.
 const crossPairRelations=[];
 for(const a of cs)for(const b of cs){
  if(a.id===b.id||a.participants.some(p=>b.participants.includes(p))||!relation(a.target,b.target,'control'))continue;
  crossPairRelations.push({controllerCandidateId:a.id,targetCandidateId:b.id,controllerElement:a.target,targetElement:b.target,scope:'conditional-on-both-transformations',actualInjury:null,formationVeto:false});
 }
 return {...base,issues:[],reviews,groups:groups.filter(g=>g.candidateIds.length>1),crossPairRelations,
  limitations:['wei-source-development-not-universal','control-and-drain-proxies-not-effective-suppression','balanced-group-positive-not-edge-selection','bilateral-negative-group-only','no-quality-or-pattern-classification','not-v4']};
}
export function reviewWeiCompetition({saju}={}){
 return composeWeiCompetition(reviewIntegratedTransformation({saju}),{saju});
}
