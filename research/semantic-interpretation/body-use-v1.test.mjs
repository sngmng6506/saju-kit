import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,analyzeBodyUse,projectBodyUse,listBodyUseContexts,getBodyUseContext,BODY_USE_VERSION,BODY_USE_CONVENTION} from 'saju-kit/service';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeInteractionContext} from '../../src/core/interaction-context.js';
import {elementRelation} from '../../src/core/elements.js';
const opts={policy:BODY_USE_VERSION,convention:BODY_USE_CONVENTION},basis='verified-chart';
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const comp=(birth,birthBasis=basis)=>analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
test('eight source contexts, conditional-only obligations and exact native evidence',()=>{
 const defs=listBodyUseContexts();assert.equal(defs.length,8);assert.equal(new Set(defs.map(d=>d.id)).size,8);
 for(const d of defs)assert.deepEqual(getBodyUseContext(d.id),d);
 defs[0].summary='changed';assert.notEqual(listBodyUseContexts()[0].summary,'changed');
 let charts=0,partial=0,contexts=0,obligations=0,combos=0,helpers=0,edges=0,pattern=0,favorable=0;
 const candidateBases=new Set();
 for(let i=0;i<72;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const c=comp(birth),u=c.modules.unified,p=u.natal.packet,j=p.judgment,saju={pillars:u.chart.pillars};
  const a=projectBodyUse(c,opts),f=analyzeStemForceEvidence({saju}),r=observeRelativeForce(f),inter=analyzeInteractionContext({saju});
  assert.deepEqual(a.native.judgment,j);assert.deepEqual(a.native.routes,p.routes);assert.deepEqual(a.native.conditions,p.conditions);assert.deepEqual(a.native.alternatives,p.alternatives);assert.deepEqual(a.native.methodReview,p.methodReview);
  assert.deepEqual(a.edges,r.edges);assert.deepEqual(a.formationContacts,inter.formations);
  const map=new Map(a.actors.map(x=>[x.id,x])),get=id=>a.contexts.find(x=>x.id===id);
  assert.equal(a.selectedContextId,null);assert.equal(a.selectedUse,null);assert.equal(a.actualOutcome,null);
  for(const q of a.contexts){
   assert.ok([...q.bodyActorIds,...q.useActorIds].every(id=>map.has(id)));
   assert.equal(q.actualApplicability,null);assert.equal(q.actualUse,null);
   assert.ok(q.obligations.every(o=>o.state==='unresolved'&&o.satisfied===null));obligations+=q.obligations.length;contexts++;
  }
  const m=a.actors.filter(x=>x.position==='month'&&x.layer==='hidden');
  assert.deepEqual(get('day-month').useActorIds,m.map(x=>x.id));assert.equal(get('day-month').details.principalActorId,m.find(x=>x.hiddenRole==='principal').id);
  assert.deepEqual(get('day-month').details.dayForce,r.profiles['visible:day']);
  const support=['비견','겁재','편인','정인'],burden=['식신','상관','편재','정재','편관','정관'];
  assert.deepEqual(get('day-month').details.branches.map(b=>b.actorIds),[burden,support].map(g=>m.filter(x=>g.includes(x.tenGod)).map(x=>x.id)));
  const candidateSources=get('day-month').details.monthUseSources;
  assert.deepEqual(candidateSources.map(x=>x.actorId),get('day-month').details.branches[0].actorIds);
  for(const row of candidateSources){
   assert.equal(row.tenGod,map.get(row.actorId).tenGod);
   const {source,commentary}=a.sourcePolicy;
   const expected=row.tenGod==='상관'?['commentary-expansion','食傷',commentary]:
    row.tenGod==='편관'?['editorial-officer-group','官',source]:
     ['original-category',row.tenGod==='식신'?'食神':row.tenGod==='정관'?'官':'財',source];
   assert.deepEqual([row.basis,row.term,row.source],expected);
   candidateBases.add(row.basis);
  }
  const other=a.actors.filter(x=>x.layer==='visible'&&x.id!=='visible:day');
  assert.equal(get('month-favorable').details.correctionScope,'year-month-hour-visible-stems');
  assert.deepEqual(get('month-favorable').details.corrections.map(b=>b.actorIds),[support,burden].map(g=>other.filter(x=>g.includes(x.tenGod)).map(x=>x.id)));
  assert.equal(get('chart-hidden').status,'not-assessed');assert.equal(get('chart-transit').status,'target-required');
  const t=get('chart-transformation').details.transformationCandidates;
  assert.deepEqual(t,get('transformation-chart').details.transformationCandidates);
  assert.deepEqual(t.map(q=>q.formationId),inter.formations.filter(x=>x.type==='stem.combine').map(x=>x.id));
  for(const q of t){assert.equal(q.actualTransformation,null);assert.deepEqual(q.relations,a.actors.filter(x=>!q.participantIds.includes(x.id)).map(x=>({actorId:x.id,relation:elementRelation(q.targetElement,x.element)})));combos++;}
  const h=get('favorable-helper'),fav=a.actors.filter(x=>x.id!=='visible:day'&&(j.favorableElements??[]).includes(x.element));
  assert.deepEqual(h.bodyActorIds,fav.map(x=>x.id));favorable+=fav.length;
  for(const q of h.details.helpers){assert.deepEqual(q.helperEdgeIds,r.edges.filter(e=>e.to===q.bodyActorId&&e.kind==='generate').map(e=>e.id));assert.deepEqual(q.pressureEdgeIds,r.edges.filter(e=>e.to===q.bodyActorId&&e.kind==='control').map(e=>e.id));assert.equal(q.effective,null);helpers++;}
  assert.deepEqual(get('pattern-day').details.nativePattern,j.pattern);assert.deepEqual(get('pattern-day').details.nativeFormation,j.formation);
  pattern+=Number(get('pattern-day').status==='conditional-candidate');edges+=a.edges.length;charts++;partial+=Number(!a.completeHour);
 }
 assert.ok(combos>0&&pattern>0);
 assert.equal(candidateBases.size,3);
 console.log('V42_BODY_USE '+JSON.stringify({charts,partial,contexts,obligations,combos,helpers,favorable,edges,pattern}));
});
test('explicit policy, filtered projection and missing/provisional safeguards',()=>{
 const birth=birthFor(3),c=comp(birth),o={...opts,contextIds:['month-favorable','transformation-chart']};
 const p=projectBodyUse(c,o);assert.deepEqual(p,analyzeBodyUse({...o,birth,birthBasis:basis}));assert.deepEqual(p.contexts.map(x=>x.id),o.contextIds);
 const restricted=projectBodyUse(comp(birth,'provisional-chart'),opts);
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.contexts,[]);assert.deepEqual(restricted.actors,[]);assert.equal(restricted.native,null);
 const partial=projectBodyUse(comp({...birth,hh:null,mm:null}),opts);assert.equal(partial.status,'partial');assert.ok(partial.contexts.every(x=>x.actualApplicability===null));
 for(const x of [{policy:'wrong'},{convention:'wrong'},{contextIds:[]},{contextIds:['bad']},{contextIds:['day-month','day-month']},{target:{}}])assert.throws(()=>projectBodyUse(c,{...opts,...x}));
});
