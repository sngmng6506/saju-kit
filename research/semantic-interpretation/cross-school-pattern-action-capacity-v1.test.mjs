import test from 'node:test';
import assert from 'node:assert/strict';
import {elementRelation} from '../../src/core/elements.js';
import {analyzePatternActionCapacity,PATTERN_ACTION_CAPACITY_VERSION} from 'saju-kit/service';
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:PATTERN_ACTION_CAPACITY_VERSION};
test('36 charts: scenario-local source evidence, no recursive supply, exact protection paths',()=>{
 let profiles=0,witnesses=0,indirect=0,paths=0,relative=0;
 for(let i=0;i<36;i++){
 const r=analyzePatternActionCapacity({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const before=r.v2.frames[0].scenarios[j],p=new Map(s.profiles.map(x=>[x.actorId,x])),roots=new Map(r.v2.review.action.frames[0].scenarios[j].rows.map(x=>[x.actorId,x]));
 for(const a of s.profiles){
 assert.deepEqual(a.rootIds,roots.get(a.actorId).unclashedSubstantialRootIds);
 for(const id of a.rootedGenerationIds){const d=p.get(id);assert.ok(d.rootIds.length&&!d.combinationContactIds.length);assert.deepEqual(elementRelation(d.element,a.element),{type:'generate',direction:'left-to-right'});}
 if(a.basis==='rooted-generation-observed'){assert.equal(a.rootIds.length,0);assert.ok(a.rootedGenerationIds.length);indirect++;}
 assert.equal(a.actualForce,null);profiles++;
 }
 for(const [k,c] of s.candidates.entries())for(const [n,w] of c.witnesses.entries()){
 const b=before.candidates[k].witnesses[n];assert.equal(w.witnessId,b.witnessId);assert.equal(w.previousState,b.state);assert.equal(w.actualEffect,null);
 assert.deepEqual(w.edges.map(e=>e.original),b.edges);
 for(const e of w.edges){
 if(e.relative){assert.equal(e.relative.forceComparison,null);relative++;}
 if(e.state==='indirect-supply-direction'){assert.ok(s.completeScope&&p.get(e.fromActorId).rootedGenerationIds.length);assert.equal(p.get(e.fromActorId).rootIds.length,0);}
 for(const t of e.protections)for(const h of t.helpers){
 const helper=p.get(h.actorId),threat=p.get(t.threatActorId),source=p.get(e.fromActorId);
 if(h.kind==='protection')assert.deepEqual(elementRelation(helper.element,threat.element),{type:'control',direction:'left-to-right'});
 else {assert.deepEqual(elementRelation(threat.element,helper.element),{type:'generate',direction:'left-to-right'});assert.deepEqual(elementRelation(helper.element,source.element),{type:'generate',direction:'left-to-right'});}
 assert.deepEqual(h.rootIds,helper.rootIds);assert.equal(t.actualResolution,null);paths++;
 }
 }
 if(!s.completeScope)assert.equal(w.state,'scope-incomplete');
 witnesses++;
 }
 }
 }
 assert.ok(profiles>0&&witnesses>0&&indirect>0&&paths>0&&relative>0);
 console.log('V52_CAPACITY '+JSON.stringify({profiles,witnesses,indirect,paths,relative}));
});
test('provisional scope is restricted',()=>{
 const r=analyzePatternActionCapacity({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.equal(r.month,null);assert.deepEqual(r.frames[0].scenarios,[]);
});
