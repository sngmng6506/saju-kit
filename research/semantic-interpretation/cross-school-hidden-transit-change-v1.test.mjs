import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeHiddenTransitChanges,HIDDEN_TRANSIT_CHANGE_VERSION} from 'saju-kit/service';
const key=JSON.stringify,setKey=x=>key([...x].sort()),subset=(a,b)=>a.every(x=>b.includes(x));
const diff=(a,b)=>a.filter(x=>!b.includes(x));
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:HIDDEN_TRANSIT_CHANGE_VERSION};
test('36 charts: exact subset changes, nonmonotone projection conditions and scope',()=>{
 let comparisons=0,changes=0,first=0,loss=0,nonmonotone=0,dependencies=0,monthFirst=0;
 for(let i=0;i<36;i++){
 const r=analyzeHiddenTransitChanges({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],ss=r.access.frames[0].scenarios,bySet=new Map(ss.map(s=>[setKey(s.activeLayers),s]));
 assert.equal(f.layerComparisons.length,12);
 for(const cmp of [f.baselineToCurrent,...f.layerComparisons]){
 const a=bySet.get(setKey(cmp.fromLayers)),b=bySet.get(setKey(cmp.toLayers));
 assert.ok(subset(a.activeLayers,b.activeLayers));
 assert.deepEqual(cmp.newHiddenIds,b.hidden.filter(h=>!a.hidden.some(x=>x.id===h.id)).map(h=>h.id));
 for(const c of cmp.changes){
 const p=a.hidden.find(h=>h.id===c.hiddenId),q=b.hidden.find(h=>h.id===c.hiddenId);
 assert.deepEqual(c.addedProjectionActorIds,diff(q.exactProjectionActorIds,p.exactProjectionActorIds));
 assert.deepEqual(c.gainedClearActorIds,diff(q.unclashedExactProjectionActorIds,p.unclashedExactProjectionActorIds));
 assert.deepEqual(c.lostClearActorIds,diff(p.unclashedExactProjectionActorIds,q.unclashedExactProjectionActorIds));
 assert.deepEqual(c.addedClashRefs,diff(q.clashRefs,p.clashRefs));
 if(c.projectionChange==='first-covered-projection'){assert.equal(p.exactProjectionObserved,false);assert.equal(q.exactProjectionObserved,true);first++;if(c.monthAnchorPosition)monthFirst++;}
 if(c.lostClearActorIds.length)loss++;
 assert.equal(c.actualActivation,null);changes++;
 }
 comparisons++;
 }
 for(const d of f.dependencies){
 const rows=ss.flatMap(s=>{const h=s.hidden.find(h=>h.id===d.hiddenId);return h?[{active:s.activeLayers,h}]:[];});
 const check=(c,pred)=>{
 const yes=rows.filter(r=>pred(r.h)).map(r=>r.active),no=rows.filter(r=>!pred(r.h)).map(r=>r.active);
 assert.deepEqual(c.observedLayerSets,yes);assert.deepEqual(c.notObservedLayerSets,ss[0].completeScope?no:[]);assert.deepEqual(c.unresolvedLayerSets,ss[0].completeScope?[]:no);
 const min=yes.filter(x=>!yes.some(y=>y.length<x.length&&subset(y,x)));
 assert.deepEqual(c.minimalObservedLayerSets.map(setKey).sort(),min.map(setKey).sort());
 assert.equal(c.nonmonotone,yes.some(x=>no.some(y=>subset(x,y))));
 if(c.nonmonotone)nonmonotone++;
 };
 assert.deepEqual(d.presenceLayerSets,rows.map(r=>r.active));
 check(d.exact,h=>h.exactProjectionActorIds.length>0);check(d.substantial,h=>h.unclashedExactProjectionActorIds.length>0);
 for(const a of d.perActor){check(a.exact,h=>h.exactProjectionActorIds.includes(a.actorId));check(a.substantial,h=>h.unclashedExactProjectionActorIds.includes(a.actorId));}
 dependencies++;
 }
 }
 assert.ok(comparisons>0&&changes>0&&first>0&&loss>0&&nonmonotone>0&&dependencies>0);
 console.log('V53_HIDDEN_TRANSIT '+key({comparisons,changes,first,loss,nonmonotone,dependencies,monthFirst}));
});
test('provisional chart does not infer hidden activation',()=>{
 const r=analyzeHiddenTransitChanges({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].dependencies,[]);assert.equal(r.frames[0].baselineToCurrent,null);
});
