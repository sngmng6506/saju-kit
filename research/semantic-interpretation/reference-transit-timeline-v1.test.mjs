import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransitTimeline,REFERENCE_TRANSIT_TIMELINE_VERSION,compareReferenceSnapshots} from '../../src/features/reference/reference-transit-timeline-v1.js';
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',policy:REFERENCE_TRANSIT_TIMELINE_VERSION,targets:[target,{...target,m:7}]};
test('sampled timeline differences reconstruct feature inventories',()=>{
 const a=analyzeReferenceTransitTimeline({...input,referencePositions:['month'],convention:'classical-female-chart'}),[before,after]=a.frames,[d]=a.transitions;
 assert.equal(a.frames.length,2);assert.equal(a.transitions.length,1);
 assert.deepEqual(before.anchors.map(x=>x.position),['month']);
 const ids=new Set(before.features.map(f=>f.id));for(const id of d.disappeared)ids.delete(id);for(const id of d.appeared)ids.add(id);
 assert.deepEqual(ids,new Set(after.features.map(f=>f.id)));assert.equal(d.effectiveChange,null);
 assert.ok(d.appeared.length&&d.disappeared.length);
 assert.ok(before.features.some(f=>f.kind==='kinship-arrival'));
});
test('same feature identity can retain changing witnesses without claiming disappearance',()=>{
 const a={status:'diagnostic',features:[{id:'g',witnesses:['x']}]},b={status:'diagnostic',features:[{id:'g',witnesses:['y']}]};
 const d=compareReferenceSnapshots(a,b);assert.deepEqual(d.retained,['g']);assert.deepEqual(d.modified,['g']);assert.deepEqual(d.appeared,[]);assert.deepEqual(d.disappeared,[]);
});
test('strict time order, bounds and unavailable scope',()=>{
 assert.throws(()=>analyzeReferenceTransitTimeline({...input,targets:[target,target]}));
 assert.throws(()=>analyzeReferenceTransitTimeline({...input,targets:[]}));
 assert.throws(()=>analyzeReferenceTransitTimeline({...input,targets:[{...target,m:7},target]}));
 const r=analyzeReferenceTransitTimeline({...input,birthBasis:'provisional-chart'});assert.ok(r.frames.every(f=>f.features.length===0));assert.equal(r.transitions[0].status,'unavailable');
 const p=analyzeReferenceTransitTimeline({...input,birth:{y:2000,m:2,d:9}});assert.equal(p.transitions[0].status,'partial');assert.ok(p.frames.every(f=>f.daeun.band===null));
});
