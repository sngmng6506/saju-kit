import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternRouteInteractions,PATTERN_ROUTE_INTERACTION_VERSION} from 'saju-kit/service';
import {compareRouteFootprints} from '../../src/features/service/pattern-route-interaction-v1.js';
test('physical overlap and directed donor restriction are separate observations',()=>{
 const base={actorIds:[],edges:[],supplies:[],physicalRootIds:[],donorActorIds:[],threatRouteIds:[]};
 const a={...base,routeId:'a',kind:'damage',actorIds:['x','d'],edges:[{id:'e',kind:'control',fromActorId:'x',toActorId:'d'}],physicalRootIds:['root']};
 const b={...base,routeId:'b',kind:'support',actorIds:['y'],supplies:[{actorId:'y',donorActorIds:['d']}],donorActorIds:['d'],physicalRootIds:['root']};
 const r=compareRouteFootprints(a,b);assert.deepEqual(r.sharedPhysicalRootIds,['root']);assert.deepEqual(r.sharedActorIds,[]);assert.equal(r.leftContacts[0].affectsDonor,true);assert.deepEqual(r.leftContacts[0].affectedSourceActorIds,['y']);assert.deepEqual(r.rightContacts,[]);assert.equal(r.actualConflict,null);
});
test('36 charts: grounded route footprints and physical roots resolve in exact scenario',()=>{
 let footprints=0,pairs=0,shared=0,contacts=0,cross=0;
 for(let i=0;i<36;i++){
 const r=analyzePatternRouteInteractions({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:PATTERN_ROUTE_INTERACTION_VERSION});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const a=r.synthesis.base.hidden.transit.access.frames[0].scenarios[j],cap=r.synthesis.base.hidden.transit.access.capacity.frames[0].scenarios[j];
 const physical=new Map(a.hidden.flatMap(h=>h.bridges.map(b=>[b.rootId,h.id]))),profiles=new Map(cap.profiles.map(p=>[p.actorId,p]));
 for(const c of s.candidates){
 const before=r.synthesis.frames[0].scenarios[j].candidates.find(x=>x.candidateId===c.candidateId);
 assert.deepEqual(c.footprints.map(x=>x.routeId),before.routes.filter(x=>x.grounded).map(x=>x.id));
 for(const f of c.footprints){
 for(const u of f.supplies){const p=profiles.get(u.actorId);assert.deepEqual(u.donorActorIds,p.basis==='rooted-generation-observed'?p.rootedGenerationIds:[]);assert.deepEqual(u.physicalRootIds,[...new Set(u.rootIds.map(id=>physical.get(id)))]);assert.ok(u.physicalRootIds.every(Boolean));}
 footprints++;
 }
 const map=new Map(c.footprints.map(f=>[f.routeId,f]));
 const expected=c.footprints.flatMap((a,i)=>c.footprints.slice(i+1).flatMap(b=>{const row=compareRouteFootprints(a,b);return row?[row]:[];}));
 assert.deepEqual(c.interactions,expected);
 for(const q of c.interactions){const a=map.get(q.leftRouteId),b=map.get(q.rightRouteId);assert.deepEqual(q.sharedPhysicalRootIds,a.physicalRootIds.filter(id=>b.physicalRootIds.includes(id)));assert.equal(q.actualConflict,null);if(q.sharedPhysicalRootIds.length)shared++;if(q.leftContacts.length||q.rightContacts.length)contacts++;pairs++;}
 cross+=c.positiveDamageInteractions.length;
 assert.equal(c.actualOutcome,null);
 }
 }
 }
 assert.ok(footprints>0&&pairs>0&&shared>0&&contacts>0&&cross>0);
 console.log('V54_ROUTE_INTERACTION '+JSON.stringify({footprints,pairs,shared,contacts,cross}));
});
