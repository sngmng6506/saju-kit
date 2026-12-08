import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION,BODY_USE_CONVENTION,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION,analyzeReferenceTransitService,REFERENCE_TRANSIT_SERVICE_VERSION} from 'saju-kit/service';
const opts={policy:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,birthBasis:'verified-chart'};
const birthFor=i=>({y:1990+i,m:1+i%12,d:10+i%15,hh:(i*5+3)%23,mm:0});
const t={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},targets=[t,{...t,d:16},{...t,m:7}];
const key=JSON.stringify,sorted=xs=>[...new Set(xs)].sort(),ids=xs=>xs.map(x=>x.id);
test('18 charts: natal parity, exact native arrivals and all-node path oracle',()=>{
 const count={charts:0,frames:0,partial:0,actors:0,paths:0,hiddenPaths:0,sourceCandidates:0,shortCandidates:0,scenarios:0,virtual:0,transitions:0};
 const timings=[],sizes=[];
 for(let i=0;i<18;i++){
  const birth=birthFor(i);if(i%6===0){birth.hh=null;birth.mm=null;}
  const input={...opts,birth,targets,...(i%2?{gender:'남'}:{})};
  const start=performance.now(),r=analyzeBodyUseTimeline(input);timings.push(performance.now()-start);sizes.push(Buffer.byteLength(JSON.stringify(r)));
  assert.deepEqual(r.natal,analyzeBodyUseReview({birth,birthBasis:opts.birthBasis,policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION}));
  assert.equal(r.selectedUse,null);assert.equal(r.actualImpact,null);
  for(const f of r.frames){
   const old=analyzeReferenceTransitService({birth,birthBasis:opts.birthBasis,gender:input.gender,target:f.target,policy:REFERENCE_TRANSIT_SERVICE_VERSION,referenceDetail:'full'});
   assert.deepEqual(f.arrivals,old.arrivals);assert.deepEqual(f.newEdges,old.full.network.newEdges);assert.deepEqual(f.pairs,old.pairs);assert.deepEqual(f.branchGroups,old.full.groups);assert.deepEqual(r.natalGraph,old.full.network.natal);
   const nodes=[...r.natalGraph.nodes,...f.transitNodes],edges=[...r.natalGraph.edges,...f.newEdges],byNode=new Map(nodes.map(n=>[n.id,n])),byId=new Map(edges.map(e=>[e.id,e]));
   const expected=[];
   for(const b of r.natalGraph.nodes)for(const threat of nodes)for(const helper of nodes){
    if(new Set([b,threat,helper].map(n=>n.physicalSlot)).size!==3)continue;
    const ls=sorted([threat.transitLayer,helper.transitLayer].filter(Boolean));if(!ls.length)continue;
    const find=(a,b,type)=>edges.find(e=>e.from===a.id&&e.to===b.id&&e.type===type);
    const e=find(threat,b,'control');if(!e)continue;
    const p=find(helper,threat,'control'),m1=find(threat,helper,'generate'),m2=find(helper,b,'generate');
    if(p)expected.push(key(['protection',helper.id,threat.id,b.id]));
    if(m1&&m2)expected.push(key(['mediation',helper.id,threat.id,b.id]));
   }
   assert.deepEqual(sorted(ids(f.paths)),sorted(expected));assert.equal(f.paths.length,new Set(expected).size);
   for(const p of f.paths){assert.ok(p.edgeIds.every(id=>byId.has(id)));assert.deepEqual(p.requiredTransitLayers,sorted([byNode.get(p.helper).transitLayer,byNode.get(p.threat).transitLayer].filter(Boolean)));assert.equal(p.effective,null);count.paths++;count.hiddenPaths+=Number(byNode.get(p.target).layer==='branch');}
   for(const a of f.actorChanges){
    assert.ok(byNode.get(a.nodeId).actorIds.includes(a.actorId));
    for(const [field,type,direction] of [['supportEdgeIds','generate','to'],['pressureEdgeIds','control','to'],['outputEdgeIds','generate','from'],['controlEdgeIds','control','from']])assert.deepEqual(a[field],ids(f.newEdges.filter(e=>e[direction]===a.nodeId&&e.type===type)));
    assert.deepEqual(a.pathsForNatalThreatIds,ids(f.paths.filter(p=>p.target===a.nodeId&&p.threatOrigin==='natal')));
    assert.deepEqual(a.pathsForTransitThreatIds,ids(f.paths.filter(p=>p.target===a.nodeId&&p.threatOrigin==='transit')));count.actors++;
   }
   for(const c of f.contexts){
    const old=r.natal.contexts.find(x=>x.id===c.contextId);assert.deepEqual(c.obligations,old.obligations);assert.equal(c.actualUse,null);
    for(const s of c.scenarios){
     const base=old.scenarios.find(x=>x.id===s.scenarioId);assert.deepEqual(s.bodyActorIds,base.bodyActorIds);assert.deepEqual(s.useActorIds,base.useActorIds);
     const ns=new Set(f.actorChanges.filter(a=>s.affectedActorIds.includes(a.actorId)).map(a=>a.nodeId)),ps=f.paths.filter(p=>ns.has(p.target));
     assert.deepEqual(s.pathIds,ids(ps));const sets=[...new Map(ps.map(p=>[key(p.requiredTransitLayers),p.requiredTransitLayers])).values()],min=sets.filter(x=>!sets.some(y=>y.length<x.length&&y.every(l=>x.includes(l))));
     assert.deepEqual(s.minimalArrivalPathLayerSets.map(key).sort(),min.map(key).sort());count.scenarios++;
    }
    for(const v of c.virtualCandidates){assert.equal(v.actualTransformation,null);assert.deepEqual(v.relations.map(x=>x.arrivalId),ids(f.arrivals));count.virtual++;}
    if(c.contextId==='chart-transit'){assert.deepEqual(c.arrivalCandidates.map(x=>x.actorId),ids(f.arrivals));for(const a of c.arrivalCandidates){const src=['daeun','seun'].includes(a.layer);assert.equal(a.scope,src?'source-context-layer':'short-cycle-extension');assert.equal(a.actualUse,null);count[src?'sourceCandidates':'shortCandidates']++;}}
    else assert.deepEqual(c.arrivalCandidates,[]);
   }
   count.frames++;
  }
  for(const x of r.transitions){assert.ok(x.layerChanges.length);assert.ok(x.actorChanges.length);assert.equal(x.actualImpact,null);count.transitions++;}
  count.charts++;count.partial+=Number(!r.completeHour);
 }
 const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
 assert.ok(count.hiddenPaths>0&&count.sourceCandidates>0&&count.shortCandidates>0);
 console.log('V42_BODY_USE_TIMELINE '+JSON.stringify({...count,medianMs:median(timings),medianBytes:median(sizes)}));
});
test('same pillars at two clock samples, selected scopes, restricted and input guards',()=>{
 const input={...opts,birth:birthFor(2),contextIds:['chart-transit'],targets:[t,{...t,hh:13}]};
 const r=analyzeBodyUseTimeline(input);assert.deepEqual(r.frames[0].contexts.map(c=>c.contextId),['chart-transit']);assert.deepEqual(r.transitions[0].layerChanges,[]);assert.deepEqual(r.transitions[0].actorChanges,[]);
 const q=analyzeBodyUseTimeline({...input,birthBasis:'provisional-chart'});assert.equal(q.status,'restricted');assert.equal(q.natalGraph,null);assert.deepEqual(q.natal.contexts,[]);
 for(const f of q.frames){assert.deepEqual(f.arrivals,[]);assert.deepEqual(f.paths,[]);assert.deepEqual(f.contexts,[]);}
 for(const x of [{policy:'bad'},{convention:'bad'},{targets:[]},{targets:[t,t]},{targets:[targets[2],t]},{contextIds:['bad']},{gender:'bad'},{target:t}])assert.throws(()=>analyzeBodyUseTimeline({...input,...x}));
 assert.throws(()=>analyzeBodyUseTimeline({...input,targets:[{...t,timeBasis:undefined}]}),e=>e.code==='temporal-time-basis');
});
