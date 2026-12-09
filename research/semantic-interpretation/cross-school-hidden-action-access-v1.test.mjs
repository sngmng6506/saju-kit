import test from 'node:test';
import assert from 'node:assert/strict';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {analyzeHiddenActionAccess,HIDDEN_ACTION_ACCESS_VERSION} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:HIDDEN_ACTION_ACCESS_VERSION};
test('36 charts: physical hidden occurrences, exact projection, active root and witness closure',()=>{
 let hidden=0,bridges=0,exact=0,transit=0,roles=0,collisions=0;
 for(let i=0;i<36;i++){
 const r=analyzeHiddenActionAccess({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const frame=r.capacity.v2.review.action.frames[0];
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const active=frame.scenarios[j],profiles=new Map(r.capacity.frames[0].scenarios[j].profiles.map(p=>[p.actorId,p])),rows=new Map(active.rows.map(x=>[x.actorId,x])),byId=new Map(s.hidden.map(h=>[h.id,h]));
 assert.equal(byId.size,s.hidden.length);
 for(const h of s.hidden){
 const native=getHiddenStems(h.branch).find(x=>x.stem===h.stem);assert.equal(native.role,h.role);assert.equal(native.element,h.element);
 assert.ok(h.requiredTransitLayers.every(l=>s.activeLayers.includes(l)));
 assert.deepEqual(h.exactProjectionActorIds,h.bridges.filter(b=>!b.dayReference&&b.stem===h.stem).map(b=>b.actorId));
 assert.deepEqual(h.unclashedExactProjectionActorIds,h.bridges.filter(b=>!b.dayReference&&b.stem===h.stem&&b.unclashedSubstantial&&!b.combinationContactIds.length).map(b=>b.actorId));
 for(const b of h.bridges){const p=profiles.get(b.actorId),row=rows.get(b.actorId);assert.equal(p.element,h.element);assert.ok(row.rootIds.includes(b.rootId));assert.equal(b.unclashedSubstantial,row.unclashedSubstantialRootIds.includes(b.rootId));assert.equal(b.match,p.stem===h.stem?'exact-stem':'same-element');if(h.role==='residual')assert.equal(b.unclashedSubstantial,false);bridges++;}
 if(h.exactProjectionActorIds.length)exact++;if(h.scope==='transit')transit++;assert.equal(h.actualAccess,null);hidden++;
 }
 for(const c of s.candidates)for(const w of c.witnesses)for(const role of w.roles){
 const h=byId.get(role.hiddenId);assert.equal(h.nativeActorId,role.actorId);assert.ok(role.projected.every(p=>h.exactProjectionActorIds.includes(p.actorId)));assert.equal(role.actualAccess,null);roles++;collisions+=role.projected.filter(p=>p.occupiedActor||p.occupiedVisibleSlot).length;
 }
 }
 }
 assert.ok(hidden>0&&bridges>0&&exact>0&&transit>0&&roles>0);
 console.log('V53_HIDDEN_ACCESS '+JSON.stringify({hidden,bridges,exact,transit,roles,collisions}));
});
test('provisional chart has no access analysis',()=>{
 const r=analyzeHiddenActionAccess({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
