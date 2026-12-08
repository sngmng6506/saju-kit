import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,projectIntegratedPerspectives,analyzeIntegratedPerspectives,expandIntegratedPerspectives,selectIntegratedActorEvidence,INTEGRATED_PERSPECTIVES_VERSION,projectPalaceStarKnowledge,PALACE_STAR_KNOWLEDGE_VERSION,PALACE_STARS_CONVENTION,projectBodyUseReview,BODY_USE_REVIEW_VERSION,BODY_USE_CONVENTION,projectStemPerspectives,STEM_PERSPECTIVES_VERSION,summarizeStemPerspectives,STEM_PERSPECTIVE_EVIDENCE_VERSION} from 'saju-kit/service';
const policy=INTEGRATED_PERSPECTIVES_VERSION,opts={policy,palaceConvention:PALACE_STARS_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const comp=(birth,birthBasis='verified-chart')=>analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
test('48 charts: lossless selected module restoration, exact actor membership and closed actor packet',()=>{
 const count={charts:0,partial:0,actors:0,relations:0,motifs:0,witnessMemberships:0,bodyScenarios:0,virtual:0,routes:0,edgeReferences:0,uniqueEdges:0,routeReferences:0,uniqueRoutes:0,actorPackets:0};
 const ratios=[],times=[],actorSizes=[];
 for(let i=0;i<48;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const c=comp(birth),t=performance.now(),r=projectIntegratedPerspectives(c,opts);times.push(performance.now()-t);
  const raw=projectStemPerspectives(c,{policy:STEM_PERSPECTIVES_VERSION,includeNonMatches:true});
  const expected={palace:projectPalaceStarKnowledge(c,{policy:PALACE_STAR_KNOWLEDGE_VERSION,convention:PALACE_STARS_CONVENTION}),stem:summarizeStemPerspectives(raw,{policy:STEM_PERSPECTIVE_EVIDENCE_VERSION}),bodyUse:projectBodyUseReview(c,{policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION})};
  assert.deepEqual(expandIntegratedPerspectives(JSON.parse(JSON.stringify(r))),JSON.parse(JSON.stringify(expected)));
  assert.deepEqual(expandIntegratedPerspectives(r),expected);
  assert.equal(r.selectionAuthority,false);assert.equal(r.actualOutcome,null);
  assert.equal(new Set(r.evidence.edges.map(JSON.stringify)).size,r.evidence.edges.length);
  assert.equal(new Set(r.evidence.routes.map(JSON.stringify)).size,r.evidence.routes.length);
  const {palace,stem,bodyUse}=expected;
  for(const a of bodyUse.body.actors){
   const x=r.actorIndex.find(x=>x.actorId===a.id);assert.equal(x.canonicalTenGod,a.tenGod);assert.equal(x.independentEvidence,false);
   const slot=palace.palaces.find(p=>p.occupants.some(o=>o.id===a.id)),o=slot.occupants.find(o=>o.id===a.id);
   assert.deepEqual(x.palace,{palaceId:slot.id,knowledgeId:o.knowledgeId,schoolTenGod:o.schoolTenGod,schoolReference:o.schoolReference});
   assert.equal(x.perspectives.length,raw.views.filter(v=>v.available).length);
   for(const p of x.perspectives){
    const v=raw.views.find(v=>v.position===p.position);
    if(p.role==='anchor'){assert.equal(v.anchorId,a.id);assert.equal(p.relativeTenGod,null);continue;}
    assert.equal(p.relativeTenGod,v.relations.find(q=>q.targetId===a.id).tenGod);
    const m=v.motifs.flatMap(m=>{const roles=m.roleInventory.filter(r=>r.actorIds.includes(a.id)).map(r=>r.role);return roles.length?[{motifId:m.id,roleIndices:roles,witnessCount:m.witnesses.filter(w=>w.participantIds.includes(a.id)).length}]:[];});
    assert.deepEqual(p.motifs,m);count.motifs+=m.length;count.witnessMemberships+=m.reduce((n,x)=>n+x.witnessCount,0);count.relations++;
   }
   for(const context of bodyUse.contexts){
    const expectedScenarios=context.scenarios.filter(s=>s.bodyActorIds.includes(a.id)||s.useActorIds.includes(a.id));
    const expectedVirtual=context.virtualCandidates.filter(v=>v.participantIds.includes(a.id)||v.relations.some(q=>q.actorId===a.id));
    const got=x.bodyContexts.find(q=>q.contextId===context.id);
    if(!expectedScenarios.length&&!expectedVirtual.length){assert.equal(got,undefined);continue;}
    assert.deepEqual(got.scenarios,expectedScenarios.map(s=>({scenarioId:s.id,roles:[...(s.bodyActorIds.includes(a.id)?['body']:[]),...(s.useActorIds.includes(a.id)?['use']:[])]})));
    assert.deepEqual(got.virtualCandidates,expectedVirtual.map(v=>({formationId:v.formationId,role:v.participantIds.includes(a.id)?'combination-participant':'virtual-element-context'})));
    count.bodyScenarios+=expectedScenarios.length;count.virtual+=expectedVirtual.length;
   }
   assert.deepEqual(x.directRouteIds,(bodyUse.body.native.routes??[]).filter(q=>Object.values(q.participants??{}).some(v=>v?.id===a.id)).map(q=>q.id));count.routes+=x.directRouteIds.length;count.actors++;
  }
  const actorId=i%2?'visible:month':'hidden:month:'+bodyUse.body.actors.find(a=>a.layer==='hidden'&&a.position==='month').stem;
  const q=selectIntegratedActorEvidence(r,{policy,actorId});
  assert.equal(q.actor.id,actorId);assert.deepEqual(q.canonical,bodyUse.body.native);assert.deepEqual(q.edges,bodyUse.body.edges);
  assert.equal(q.palace.occupant.id,actorId);
  assert.deepEqual(q.bodyUse.contexts,bodyUse.contexts.filter(c=>q.link.bodyContexts.some(x=>x.contextId===c.id)));
  const ps=new Set(q.bodyUse.pairs.map(p=>p.id));assert.ok(q.bodyUse.contexts.every(c=>c.scenarios.every(s=>s.pairIds.every(id=>ps.has(id)))));
  const edges=new Set(q.edges.map(e=>e.id));assert.ok(q.bodyUse.pressureReviews.every(p=>edges.has(p.pressureEdgeId)&&p.paths.every(x=>x.edgeIds.every(id=>edges.has(id)))));
  for(const p of q.perspectives)for(const m of p.motifReviews){assert.ok(m.motif.evidenceGroups.every(g=>[...g.requiredEdgeIds,...g.anchorEdgeIds].every(id=>edges.has(id))));}
  actorSizes.push(bytes(q));count.actorPackets++;
  count.edgeReferences+=palace.edges.length+stem.edges.length+bodyUse.body.edges.length;count.uniqueEdges+=r.evidence.edges.length;
  count.routeReferences+=palace.nativeRoutes.length+bodyUse.body.native.routes.length;count.uniqueRoutes+=r.evidence.routes.length;
  ratios.push(1-bytes(r)/bytes({...expected,actorIndex:r.actorIndex}));count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.routes>0&&count.witnessMemberships>0&&count.bodyScenarios>0&&count.edgeReferences>count.uniqueEdges);
 console.log('V42_INTEGRATED '+JSON.stringify({...count,medianSaving:median(ratios),medianProjectionMs:median(times),medianActorBytes:median(actorSizes)}));
});
test('selection scopes, restricted, missing hour and detached restoration',()=>{
 const birth=birthFor(3),c=comp(birth),o={...opts,palaceIds:['month-stem'],referencePositions:['month'],contextIds:['month-favorable']};
 const p=projectIntegratedPerspectives(c,o);assert.deepEqual(p,analyzeIntegratedPerspectives({...o,birth,birthBasis:'verified-chart'}));
 const q=selectIntegratedActorEvidence(p,{policy,actorId:'visible:month'});
 assert.deepEqual(q.perspectives.map(x=>x.position),['month']);assert.ok(q.bodyUse.contexts.every(c=>c.id==='month-favorable'));
 assert.equal(selectIntegratedActorEvidence(p,{policy,actorId:'visible:day'}).palace,null);
 assert.equal(selectIntegratedActorEvidence(p,{policy,actorId:'missing'}),null);
 const partial=projectIntegratedPerspectives(comp({...birth,hh:null,mm:null}),opts);assert.equal(selectIntegratedActorEvidence(partial,{policy,actorId:'visible:hour'}),null);
 const restricted=projectIntegratedPerspectives(comp(birth,'provisional-chart'),opts);assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.actorIndex,[]);assert.deepEqual(restricted.evidence,{edges:[],routes:[]});assert.equal(selectIntegratedActorEvidence(restricted,{policy,actorId:'visible:month'}),null);
 assert.equal(expandIntegratedPerspectives(restricted).bodyUse.body.native,null);
 const a=expandIntegratedPerspectives(p);a.bodyUse.body.edges[0].blockers.push('mutation');assert.ok(!p.evidence.edges.some(e=>e.blockers.includes('mutation')));
 const bad=structuredClone(p);bad.modules.stem.edgeIndices=[-1];assert.throws(()=>expandIntegratedPerspectives(bad));
 for(const x of [{policy:'bad'},{palaceConvention:'bad'},{bodyUseConvention:'bad'},{referencePositions:['bad']},{palaceIds:['bad']},{contextIds:['bad']},{target:{}}])assert.throws(()=>projectIntegratedPerspectives(c,{...opts,...x}));
});
