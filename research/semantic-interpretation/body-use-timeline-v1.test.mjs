import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION,BODY_USE_CONVENTION,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION,analyzeReferenceTransitService,REFERENCE_TRANSIT_SERVICE_VERSION} from 'saju-kit/service';
import {elementRelation} from '../../src/core/elements.js';
const policy=BODY_USE_TIMELINE_VERSION,convention=BODY_USE_CONVENTION,birthBasis='verified-chart';
const birthFor=i=>({y:1989+i,m:1+i%12,d:10+i%15,hh:(i*5+3)%23,mm:0});
const t={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const targets=[t,{...t,m:7},{...t,y:2027}];
const key=JSON.stringify,sort=xs=>[...new Set(xs)].sort();
test('native layer parity, exact graph triples including hidden targets, conditional context and sampled differences',()=>{
 const count={charts:0,frames:0,partial:0,actors:0,hiddenNodes:0,scenarios:0,newEdges:0,newPaths:0,protection:0,mediation:0,multiLayer:0,virtualRelations:0,helperArrivals:0,transitCandidates:0,changedEdges:0,changedPaths:0};
 const times=[],sizes=[];
 for(let i=0;i<24;i++){
  const birth=birthFor(i);if(i%8===0){birth.hh=null;birth.mm=null;}
  const input={birth,birthBasis,policy,convention,targets,gender:i%3===0?undefined:'남',transitLayers:i%2?['daeun','seun']:['daeun','seun','wolun','ilun']};
  const start=performance.now(),r=analyzeBodyUseTimeline(input);times.push(performance.now()-start);sizes.push(Buffer.byteLength(JSON.stringify(r)));
  assert.deepEqual(r.natal,analyzeBodyUseReview({birth,birthBasis,policy:BODY_USE_REVIEW_VERSION,convention}));
  assert.equal(r.selectedUse,null);assert.equal(r.actualImpact,null);
  for(const f of r.frames){
   const old=analyzeReferenceTransitService({birth,birthBasis,policy:REFERENCE_TRANSIT_SERVICE_VERSION,target:f.target,gender:input.gender,referenceDetail:'full'});
   const g=old.full.network;
   assert.deepEqual(r.natalGraph,g.natal);
   assert.deepEqual(f.arrivals,old.arrivals.filter(a=>input.transitLayers.includes(a.transitLayer)));
   assert.deepEqual(f.transitNodes,g.transitNodes.filter(n=>input.transitLayers.includes(n.transitLayer)));
   assert.deepEqual(f.newEdges,g.newEdges.filter(e=>e.requiredTransitLayers.every(l=>input.transitLayers.includes(l))));
   assert.deepEqual(f.missingLayers,input.transitLayers.filter(l=>!f.arrivals.some(a=>a.transitLayer===l)));
   const nodes=[...g.natal.nodes,...f.transitNodes],edges=[...g.natal.edges,...f.newEdges],byNode=new Map(nodes.map(n=>[n.id,n])),byActor=new Map(nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
   const idx=new Map(edges.map(e=>[key([e.from,e.to,e.type]),e])),find=(a,b,k)=>idx.get(key([a,b,k]));
   const expected=[];
   for(const target of g.natal.nodes.filter(n=>n.actorIds.length)){
    const change=f.actorChanges.find(c=>c.nodeId===target.id);assert.ok(change);assert.deepEqual(change.actorIds,target.actorIds);
    for(const [field,kind,incoming] of [['supportEdgeIds','generate',true],['pressureEdgeIds','control',true],['outputEdgeIds','generate',false],['controlEdgeIds','control',false]])assert.deepEqual(change[field],f.newEdges.filter(e=>e.type===kind&&(incoming?e.to===target.id:e.from===target.id)).map(e=>e.id));
    for(const threat of nodes)for(const helper of nodes){
     if(new Set([target.physicalSlot,threat.physicalSlot,helper.physicalSlot]).size!==3)continue;
     const requiredTransitLayers=sort([threat.transitLayer,helper.transitLayer].filter(Boolean));if(!requiredTransitLayers.length)continue;
     const pressure=find(threat.id,target.id,'control');if(!pressure)continue;
     const protect=find(helper.id,threat.id,'control'),a=find(threat.id,helper.id,'generate'),b=find(helper.id,target.id,'generate');
     for(const [kind,es] of [['protection',protect?[protect,pressure]:null],['mediation',a&&b?[a,b,pressure]:null]])if(es)expected.push({id:key([kind,helper.id,threat.id,target.id]),kind,helper:helper.id,threat:threat.id,target:target.id,edgeIds:es.map(e=>e.id),requiredTransitLayers,threatOrigin:threat.transitLayer?'transit':'natal',local:null,effective:null});
    }
    const paths=f.newPaths.filter(p=>p.target===target.id),sets=[...new Map(paths.map(p=>[key(p.requiredTransitLayers),p.requiredTransitLayers])).values()];
    const min=sets.filter(x=>!sets.some(y=>y.length<x.length&&y.every(l=>x.includes(l))));
    assert.deepEqual(change.minimalArrivalPathLayerSets.map(key).sort(),min.map(key).sort());
    assert.deepEqual(change.existingThreatPathIds,paths.filter(p=>p.threatOrigin==='natal').map(p=>p.id));
    assert.deepEqual(change.newThreatPathIds,paths.filter(p=>p.threatOrigin==='transit').map(p=>p.id));
    if(target.layer==='branch')count.hiddenNodes++;
    count.actors+=target.actorIds.length;
   }
   const sorted=a=>[...a].sort((x,y)=>x.id.localeCompare(y.id));assert.deepEqual(sorted(f.newPaths),sorted(expected));
   // Existing native visible-anchor path projector is an additional oracle.
   const visible=new Set(g.natal.anchors.map(a=>a.nodeId));
   const oldPaths=old.full.pathChanges.newPaths.filter(p=>p.requiredTransitLayers.every(l=>input.transitLayers.includes(l)));
   assert.deepEqual(sorted(f.newPaths.filter(p=>visible.has(p.target))),sorted(oldPaths));
   for(const c of f.contexts){
    const raw=r.natal.contexts.find(x=>x.id===c.contextId);
    assert.equal(c.actualApplicability,null);
    for(const s of c.scenarios){
     const v=raw.scenarios.find(x=>x.id===s.scenarioId);
     assert.deepEqual(s.bodyNodeIds,[...new Set(v.bodyActorIds.map(id=>byActor.get(id)))]);
     assert.deepEqual(s.useNodeIds,[...new Set(v.useActorIds.map(id=>byActor.get(id)))]);
     assert.deepEqual(s.helperArrivalIds,c.contextId==='favorable-helper'?f.arrivals.filter(a=>s.bodyNodeIds.some(id=>find(byActor.get(a.id),id,'generate'))).map(a=>a.id):[]);
     assert.equal(s.conditionSatisfied,null);count.scenarios++;count.helperArrivals+=s.helperArrivalIds.length;
    }
    for(const v of c.virtualCandidates){
     assert.deepEqual(v.relations,f.arrivals.map(a=>({arrivalId:a.id,bodyToUseRelation:v.virtualRole==='use'?elementRelation(a.element,v.targetElement):elementRelation(v.targetElement,a.element)})));
     assert.equal(v.actualTransformation,null);count.virtualRelations+=v.relations.length;
    }
    if(c.contextId==='chart-transit'){
     assert.deepEqual(c.transitUse.candidates.map(a=>a.arrivalId),f.arrivals.map(a=>a.id));
     for(const a of c.transitUse.candidates){assert.equal(a.actualUse,null);assert.equal(a.matchesNativeFavorableHint,(r.natal.body.native.judgment.favorableElements??[]).includes(f.arrivals.find(x=>x.id===a.arrivalId).element));}
     count.transitCandidates+=c.transitUse.candidates.length;
    }else assert.equal(c.transitUse,null);
   }
   count.newEdges+=f.newEdges.length;count.newPaths+=f.newPaths.length;count.protection+=f.newPaths.filter(p=>p.kind==='protection').length;count.mediation+=f.newPaths.filter(p=>p.kind==='mediation').length;count.multiLayer+=f.newPaths.filter(p=>p.requiredTransitLayers.length>1).length;count.frames++;
  }
  for(const [j,x] of r.transitions.entries()){
   const a=r.frames[j],b=r.frames[j+1];
   for(const [field,rows] of [['removedEdgeIds',a.newEdges],['addedEdgeIds',b.newEdges],['removedPathIds',a.newPaths],['addedPathIds',b.newPaths]])assert.ok(x[field].every(id=>rows.some(p=>p.id===id)));
   if(i%2&&j===0){assert.deepEqual(x.layerChanges,[]);assert.deepEqual(x.removedEdgeIds,[]);assert.deepEqual(x.addedEdgeIds,[]);assert.deepEqual(x.removedPathIds,[]);assert.deepEqual(x.addedPathIds,[]);}
   count.changedEdges+=x.removedEdgeIds.length+x.addedEdgeIds.length;count.changedPaths+=x.removedPathIds.length+x.addedPathIds.length;
  }
  count.charts++;count.partial+=Number(r.status==='partial');
 }
 assert.ok(count.hiddenNodes>0&&count.multiLayer>0&&count.changedEdges>0&&count.changedPaths>0&&count.virtualRelations>0);
 const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
 console.log('V42_BODY_TIMELINE '+JSON.stringify({...count,medianMs:median(times),medianBytes:median(sizes)}));
});
test('restricted, explicit layers, unavailable daeun, filters and invalid targets',()=>{
 const birth=birthFor(1),input={birth,birthBasis,policy,convention,targets};
 const r=analyzeBodyUseTimeline({...input,transitLayers:['seun'],contextIds:['day-month']});
 assert.equal(r.status,'diagnostic');assert.deepEqual(r.frames[0].availableLayers,['seun']);assert.deepEqual(r.frames[0].contexts.map(c=>c.contextId),['day-month']);
 const missing=analyzeBodyUseTimeline({...input,transitLayers:['daeun']});
 assert.equal(missing.status,'partial');assert.deepEqual(missing.frames[0].missingLayers,['daeun']);assert.deepEqual(missing.frames[0].newPaths,[]);
 const q=analyzeBodyUseTimeline({...input,birthBasis:'provisional-chart'});
 assert.equal(q.status,'restricted');assert.equal(q.natalGraph,null);assert.deepEqual(q.natal.contexts,[]);
 for(const f of q.frames){assert.deepEqual(f.arrivals,[]);assert.deepEqual(f.contexts,[]);assert.deepEqual(f.newEdges,[]);assert.deepEqual(f.newPaths,[]);}
 assert.ok(q.transitions.every(x=>x.status==='unavailable'));
 for(const o of [{policy:'bad'},{convention:'bad'},{transitLayers:[]},{transitLayers:['daeun','daeun']},{transitLayers:['bad']},{targets:[]},{targets:[t,t]},{targets:[targets[2],t]},{contextIds:['bad']},{gender:'bad'}])assert.throws(()=>analyzeBodyUseTimeline({...input,...o}));
 assert.throws(()=>analyzeBodyUseTimeline({...input,targets:[{...t,timeBasis:undefined}]}),e=>e.code==='temporal-time-basis');
});

test('body/use timeline starts at the known birth minute or recorded day if time is missing',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const input={birth,birthBasis,policy,convention,transitLayers:['seun']};
 const at={...birth,timeBasis:'UTC+09:00'};
 const earlier={...at,hh:11,mm:59};
 assert.throws(()=>analyzeBodyUseTimeline({...input,targets:[earlier,at]}),{code:'temporal-before-birth'});
 assert.equal(analyzeBodyUseTimeline({...input,targets:[at]}).frames[0].status,'diagnostic');
 const dateOnly={y:birth.y,m:birth.m,d:birth.d};
 assert.equal(analyzeBodyUseTimeline({...input,birth:dateOnly,targets:[earlier]}).frames[0].status,'partial');
});
