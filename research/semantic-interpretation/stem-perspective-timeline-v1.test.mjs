import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeStemPerspectiveTimeline,STEM_PERSPECTIVE_TIMELINE_VERSION,analyzeStemPerspectives,STEM_PERSPECTIVES_VERSION,analyzeReferenceTransitService,REFERENCE_TRANSIT_SERVICE_VERSION,listFunctionalPatterns} from 'saju-kit/service';
import {tenGodForStem} from '../../src/core/natal.js';
const policy=STEM_PERSPECTIVE_TIMELINE_VERSION;
const birthFor=i=>({y:1989+i,m:1+i%12,d:10+i%15,hh:(i*5+3)%23,mm:0});
const target={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const targets=[target,{...target,d:16},{...target,m:7}];
const key=JSON.stringify,sort=xs=>[...new Set(xs)].sort();
test('native graph parity, natal invariance, exact tuple/layer oracle and path closure',()=>{
 const counts={charts:0,frames:0,views:0,motifs:0,tuples:0,transitTuples:0,arrivalOnly:0,multiLayer:0,changes:0,paths:0,partial:0};
 const catalog=listFunctionalPatterns();
 for(let i=0;i<18;i++){
  const birth=birthFor(i);if(i%6===0){birth.hh=null;birth.mm=null;}
  const input={birth,birthBasis:'verified-chart',policy,targets,...(i%2?{gender:'남'}:{})};
  const r=analyzeStemPerspectiveTimeline(input);
  const orig=analyzeStemPerspectives({birth,birthBasis:input.birthBasis,policy:STEM_PERSPECTIVES_VERSION,includeNonMatches:true});
  for(const v of r.natal.views)if(v.available){
   const o=orig.views.find(x=>x.position===v.position);
   assert.deepEqual(v.motifs.map(m=>m.natalWitnessCount),o.motifs.map(m=>m.witnesses.length));
  }
  for(const f of r.frames){
   const old=analyzeReferenceTransitService({...input,policy:REFERENCE_TRANSIT_SERVICE_VERSION,target:f.target,referenceDetail:'full'});
   assert.deepEqual(f.arrivals,old.arrivals);assert.deepEqual(f.pairs,old.pairs);assert.deepEqual(f.branchGroups,old.full.groups);assert.ok(f.views.every(v=>v.pairIds.every(id=>f.pairs.some(p=>p.id===id))));assert.deepEqual(f.newEdges,old.full.network.newEdges);assert.deepEqual(r.natal.graph,old.full.network.natal);
   const actors=[...r.natal.actors,...f.arrivals],nodes=[...r.natal.graph.nodes,...f.transitNodes],edges=[...r.natal.graph.edges,...f.newEdges];
   const nodeBy=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n]))),byEdge=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e])),edgeIds=new Set(edges.map(e=>e.id));
   for(const v of f.views){
    if(!v.available){assert.equal(v.change,null);assert.deepEqual(v.motifs,[]);continue;}
    const a=actors.find(x=>x.id===v.anchorId);counts.views++;
    for(const m of v.motifs){
     const def=catalog.find(x=>x.id===m.id);
     const roles=def.roles.map(g=>actors.filter(x=>x.id!==a.id&&g.includes(tenGodForStem(a.stem,x.stem))).map(x=>x.id));
     assert.deepEqual(m.roles.map(r=>r.actorIds),roles);
     let tuples=[[]];for(const ids of roles)tuples=tuples.flatMap(t=>ids.filter(id=>!t.includes(id)).map(id=>[...t,id]));
     const groups=new Map();
     for(const t of tuples){
      const ns=t.map(id=>nodeBy.get(id)),es=def.edges.map(([j,k,type])=>byEdge.get(key([ns[j].id,ns[k].id,type])));
      if(es.some(e=>!e))continue;
      const layers=sort(ns.map(n=>n.transitLayer).filter(Boolean)),shared=new Set(ns.map(n=>n.physicalSlot)).size<t.length,k=key([layers,shared]);
      if(!groups.has(k))groups.set(k,[]);groups.get(k).push({t,es:es.map(e=>e.id)});
     }
     assert.equal(m.evidenceGroups.length,groups.size);
     for(const g of m.evidenceGroups){
      const members=groups.get(key([g.requiredTransitLayers,g.sharedPhysicalSlot]));assert.equal(g.witnessCount,members.length);
      assert.deepEqual(g.actorIds,sort(members.flatMap(x=>x.t)));assert.deepEqual(g.edgeIds,sort(members.flatMap(x=>x.es)));assert.deepEqual(g.example,{participantIds:members[0].t,edgeIds:members[0].es});assert.equal(g.effective,null);
      counts.tuples+=g.witnessCount;
     }
     const transit=m.evidenceGroups.filter(g=>g.requiredTransitLayers.length);
     assert.equal(m.transitWitnessCount,transit.reduce((n,g)=>n+g.witnessCount,0));
     const sets=[...new Map(transit.map(g=>[key(g.requiredTransitLayers),g.requiredTransitLayers])).values()];
     const min=sets.filter(x=>!sets.some(y=>y.length<x.length&&y.every(l=>x.includes(l))));
     assert.deepEqual(m.minimalTransitLayerSets.map(key).sort(),min.map(key).sort());
     assert.equal(m.observedOnlyWithArrivals,m.natalWitnessCount===0&&m.transitWitnessCount>0);
     assert.equal(m.actualFormation,null);counts.motifs++;counts.transitTuples+=m.transitWitnessCount;counts.arrivalOnly+=Number(m.observedOnlyWithArrivals);counts.multiLayer+=Number(m.multiLayerOnly);
    }
    const native=old.full.pathChanges.anchorChanges.find(x=>x.anchorId===v.anchorId);
    assert.deepEqual(v.change.newPathsForExistingThreatIds,native.newPathsForExistingThreatIds);
    assert.deepEqual(v.change.newPathsForNewThreatIds,native.newPathsForNewThreatIds);
   }
   for(const p of f.newPaths){assert.ok(p.edgeIds.every(id=>edgeIds.has(id)));assert.equal(p.effective,null);counts.paths++;}
   assert.equal(f.actualImpact,null);counts.frames++;
  }
  for(const t of r.transitions){assert.ok(t.layerChanges.length);for(const m of t.motifChanges){assert.notDeepEqual(m.before,m.after);assert.equal(m.before.natalWitnessCount,m.after.natalWitnessCount);assert.equal(m.effectiveChange,null);}counts.changes+=t.motifChanges.length;}
  counts.charts++;counts.partial+=Number(!r.completeHour);
 }
 assert.ok(counts.transitTuples>0&&counts.arrivalOnly>0&&counts.changes>0&&counts.multiLayer>0);
 console.log('V41_STEM_TIMELINE '+JSON.stringify(counts));
});
test('restricted and missing hour; explicit scope and chronological targets',()=>{
 const input={birth:birthFor(1),birthBasis:'verified-chart',policy,targets,referencePositions:['month']};
 const r=analyzeStemPerspectiveTimeline(input);
 assert.deepEqual(r.frames[0].views.map(v=>v.position),['month']);assert.equal(r.frames[0].daeun.status,'not-requested');
 const partial=analyzeStemPerspectiveTimeline({...input,birth:{...input.birth,hh:null,mm:null},referencePositions:['hour'],gender:'남'});
 assert.equal(partial.status,'partial');assert.equal(partial.frames[0].views[0].available,false);assert.equal(partial.frames[0].daeun.status,'unavailable');
 const restricted=analyzeStemPerspectiveTimeline({...input,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');assert.equal(restricted.natal,null);
 for(const f of restricted.frames){assert.deepEqual(f.arrivals,[]);assert.deepEqual(f.views,[]);assert.deepEqual(f.newEdges,[]);assert.deepEqual(f.pairs,[]);assert.equal(f.branchGroups,null);}
 for(const t of restricted.transitions)assert.equal(t.status,'unavailable');
 for(const x of [{targets:[]},{targets:[target,target]},{targets:[targets[2],target]},{referencePositions:['month','month']},{target},{gender:'bad'}])assert.throws(()=>analyzeStemPerspectiveTimeline({...input,...x}));
 assert.throws(()=>analyzeStemPerspectiveTimeline({...input,targets:[{...target,timeBasis:undefined}]}),e=>e.code==='temporal-time-basis');
});
