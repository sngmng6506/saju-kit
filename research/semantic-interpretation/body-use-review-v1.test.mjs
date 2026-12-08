import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,projectBodyUse,BODY_USE_VERSION,BODY_USE_CONVENTION,projectBodyUseReview,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION} from 'saju-kit/service';
import {reviewDarkSpiritExample} from '../../src/features/service/body-use-review-v1.js';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce,compareForceProfiles} from '../../src/core/relative-force.js';
import {elementRelation} from '../../src/core/elements.js';
const opts={policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const comp=(birth,birthBasis='verified-chart')=>analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
const slot=a=>a.position+':'+a.layer;
test('conditional candidates, exact occurrence triples, native parity and source predicate inventories',()=>{
 const count={charts:0,partial:0,contexts:0,scenarios:0,pairs:0,pressure:0,paths:0,protection:0,mediation:0,virtual:0,weakProtection:0,darkClues:0,patternScenarios:0,sourceCases:0};
 for(let i=0;i<96;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const c=comp(birth),raw=projectBodyUse(c,{policy:BODY_USE_VERSION,convention:BODY_USE_CONVENTION}),s=projectBodyUseReview(c,opts);
  assert.deepEqual(s.body,raw);assert.equal(s.selectedUse,null);assert.equal(s.actualOutcome,null);
  const f=analyzeStemForceEvidence({saju:{pillars:c.modules.unified.chart.pillars}}),r=observeRelativeForce(f);
  assert.deepEqual(s.profiles,r.profiles);
  const actors=raw.actors,edges=raw.edges,byId=new Map(actors.map(a=>[a.id,a])),byEdge=new Map(edges.map(e=>[e.id,e]));
  assert.deepEqual(s.pressureReviews.map(q=>q.pressureEdgeId),edges.filter(e=>e.kind==='control').map(e=>e.id));
  for(const q of s.pressureReviews){
   const e=byEdge.get(q.pressureEdgeId),expected=[];
   for(const h of actors){
    if(new Set([slot(h),slot(byId.get(e.from)),slot(byId.get(e.to))]).size!==3)continue;
    const p=edges.find(x=>x.from===h.id&&x.to===e.from&&x.kind==='control');
    if(p)expected.push({kind:'protection',helperActorId:h.id,edgeIds:[p.id,e.id],effective:null});
    const a=edges.find(x=>x.from===e.from&&x.to===h.id&&x.kind==='generate'),b=edges.find(x=>x.from===h.id&&x.to===e.to&&x.kind==='generate');
    if(a&&b)expected.push({kind:'mediation',helperActorId:h.id,edgeIds:[a.id,b.id,e.id],effective:null});
   }
   assert.deepEqual(q.paths,expected);assert.equal(q.effectiveRecovery,null);assert.equal(q.pathState,expected.length?'observed':s.completeHour?'not-observed':'undetermined');
   count.pressure++;count.paths+=expected.length;count.protection+=expected.filter(x=>x.kind==='protection').length;count.mediation+=expected.filter(x=>x.kind==='mediation').length;
  }
  for(const q of s.contexts){
   assert.equal(q.actualApplicability,null);assert.deepEqual(q.obligations,raw.contexts.find(x=>x.id===q.id).obligations);
   for(const x of q.scenarios){
    assert.deepEqual(x.pairIds,x.bodyActorIds.flatMap(b=>x.useActorIds.filter(u=>u!==b).map(u=>JSON.stringify([b,u]))));
    assert.ok(x.pairIds.every(id=>s.pairs.some(p=>p.id===id)));assert.equal(x.conditionSatisfied,null);count.scenarios++;
    if(q.id==='pattern-day')count.patternScenarios++;
    if(x.id==='day-needs-protection'){
     const expected=[...new Set(s.pressureReviews.filter(q=>byEdge.get(q.pressureEdgeId).to==='visible:day').flatMap(q=>q.paths.filter(p=>p.kind==='protection'&&raw.contexts.find(x=>x.id==='day-month').useActorIds.includes(p.helperActorId)).map(p=>p.helperActorId)))];
     assert.deepEqual(x.useActorIds,expected);count.weakProtection+=expected.length;
    }
   }
   for(const x of q.virtualCandidates){assert.equal(x.actualTransformation,null);assert.equal(x.virtualRole,q.id==='chart-transformation'?'use':'body');for(const a of x.relations)assert.deepEqual(a.bodyToUseRelation,elementRelation(...(x.virtualRole==='use'?[byId.get(a.actorId).element,x.targetElement]:[x.targetElement,byId.get(a.actorId).element])));count.virtual++;}
   count.contexts++;
  }
  assert.equal(new Set(s.pairs.map(q=>q.id)).size,s.pairs.length);
  for(const q of s.pairs){
   const b=byId.get(q.bodyActorId),u=byId.get(q.useActorId);
   assert.deepEqual(q.relation,elementRelation(b.element,u.element));assert.equal(q.sharedPhysicalSlot,slot(b)===slot(u));
   assert.deepEqual(q.comparison,compareForceProfiles(r.profiles[b.id],r.profiles[u.id],{completeHour:s.completeHour,comparable:b.layer==='visible'&&u.layer==='visible'&&slot(b)!==slot(u)}));
   assert.deepEqual(q.pressureEdgeIds,edges.filter(e=>e.kind==='control'&&[b.id,u.id].includes(e.to)).map(e=>e.id));
   assert.ok(q.sourceCases.every(x=>x.actualState===null));assert.equal(q.sourceCases.length,3);
   const food=q.sourceCases[0].predicates,me=q.sourceCases[2].predicates;
   assert.deepEqual(food.visibleWealthOfficerIds,actors.filter(a=>a.layer==='visible'&&['편재','정재','편관','정관'].includes(a.tenGod)).map(a=>a.id));
   assert.deepEqual(me.hiddenMetalEarthIds,actors.filter(a=>a.layer==='hidden'&&['metal','earth'].includes(a.element)).map(a=>a.id));
   assert.equal(q.actualEffect,null);count.pairs++;count.sourceCases+=q.sourceCases.length;
  }
  assert.deepEqual(s.darkSpirit,reviewDarkSpiritExample(c.modules.unified.chart.pillars));
  count.darkClues+=Number(s.darkSpirit.clashClue==='example-clue-observed')+Number(s.darkSpirit.assemblyClue==='example-clue-observed');
  count.charts++;count.partial+=Number(!s.completeHour);
 }
 assert.ok(count.paths>0&&count.weakProtection>0&&count.virtual>0&&count.patternScenarios>0&&count.darkClues>0);
 console.log('V42_BODY_USE_REVIEW '+JSON.stringify(count));
});
test('source example absence, presence and partial counterexample',()=>{
 const p=(xs)=>Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,xs[i]===null?null:{branch:xs[i]}]));
 const a=reviewDarkSpiritExample(p(['자','인','술','자']));assert.equal(a.clashClue,'example-clue-observed');assert.equal(a.assemblyClue,'example-clue-observed');assert.equal(a.multiplicity,2);assert.equal(a.actualUse,null);
 const b=reviewDarkSpiritExample(p(['자','인','술','오']));assert.equal(b.clashClue,'blocked-by-observed-target');assert.equal(b.assemblyClue,'blocked-by-observed-target');
 const c=reviewDarkSpiritExample(p(['자','인','술',null]));assert.equal(c.targetPresence,'undetermined');assert.equal(c.clashClue,'undetermined');assert.equal(c.assemblyClue,'undetermined');
});
test('projection parity, selected context and restricted basis',()=>{
 const birth=birthFor(3),c=comp(birth),o={...opts,contextIds:['month-favorable']};
 const p=projectBodyUseReview(c,o);assert.deepEqual(p,analyzeBodyUseReview({...o,birth,birthBasis:'verified-chart'}));assert.deepEqual(p.contexts.map(x=>x.id),['month-favorable']);assert.equal(p.darkSpirit,null);
 const q=projectBodyUseReview(comp(birth,'provisional-chart'),opts);assert.equal(q.status,'restricted');assert.deepEqual(q.pairs,[]);assert.deepEqual(q.contexts,[]);assert.deepEqual(q.pressureReviews,[]);assert.equal(q.darkSpirit,null);
 for(const x of [{policy:'bad'},{convention:'bad'},{contextIds:['bad']},{target:{}}])assert.throws(()=>projectBodyUseReview(c,{...opts,...x}));
});
