import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransit,REFERENCE_TRANSIT_VERSION} from '../../src/features/reference/reference-transit-v1.js';
import {analyzeTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../../src/features/transit/temporal-context.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'};
const run=(extra={})=>analyzeReferenceTransit({...input,...extra,policy:REFERENCE_TRANSIT_VERSION});
test('all anchors preserve native temporal observations and day ten-god parity',()=>{
 const a=run(),b=analyzeTemporalContext({...input,policy:TEMPORAL_CONTEXT_VERSION});
 assert.deepEqual(a.calendar,b.calendar);
 assert.deepEqual(a.pairs.map(({id,...p})=>p),b.observations.pairs);
 assert.deepEqual(a.groups,b.observations.groups);
 assert.equal(new Set(a.arrivals.map(x=>x.id)).size,a.arrivals.length);
 assert.deepEqual(new Set(a.arrivals.map(x=>x.transitLayer)),new Set(['daeun','seun','wolun','ilun']));
 const day=a.references.find(r=>r.position==='day');
 assert.ok(day.relations.every(r=>r.relativeTenGod===r.canonicalTenGod));
 for(const r of a.references){assert.equal(r.relations.length,a.arrivals.length);assert.ok(r.relations.every(x=>x.effective===null));assert.ok(r.pairIds.every(id=>a.pairs.some(p=>p.id===id)));}
});
test('partial, provisional and omitted decade preserve native gates',()=>{
 const a=run({birth:{y:2000,m:2,d:9}});
 assert.equal(a.status,'partial');assert.equal(a.references[3].available,false);
 assert.ok(a.arrivals.every(x=>x.transitLayer!=='daeun'));
 const b=run({birthBasis:'provisional-chart'});assert.equal(b.status,'unavailable');assert.deepEqual(b.arrivals,[]);assert.deepEqual(b.references,[]);
 assert.equal(run({gender:undefined}).daeun.status,'not-requested');
});
test('target boundary and input validation stay canonical',()=>{
 const a=run(),at={...a.calendar.wolun.endsBefore,timeBasis:'UTC+09:00'},b=run({target:at});
 assert.notEqual(a.calendar.wolun.pillar.text,b.calendar.wolun.pillar.text);
 assert.deepEqual(a.actors,b.actors);
 assert.throws(()=>run({target:{...input.target,y:1999}}));
 assert.throws(()=>analyzeReferenceTransit(input));
});
