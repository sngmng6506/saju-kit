import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairTemporal,CHART_PAIR_TEMPORAL_VERSION} from '../../src/features/compatibility/chart-pair-temporal-v1.js';
import {tenGodForStem} from '../../src/core/natal.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart',gender:'여'};
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const run=(l=left,r=right)=>analyzeChartPairTemporal({left:l,right:r,target,policy:CHART_PAIR_TEMPORAL_VERSION});
test('common calendar arrivals deduplicated and independent day references retained',()=>{
 const a=run(),t=a.temporal;
 assert.equal(new Set(t.arrivals.map(x=>x.id)).size,t.arrivals.length);
 assert.deepEqual(t.own.left.calendar,t.own.right.calendar);
 for(const x of t.arrivals.filter(x=>x.scope==='common-calendar'))assert.deepEqual(Object.keys(x.ownArrivalIds),['left','right']);
 for(const side of ['left','right']){
  const day=a.actors.find(x=>x.id===side+':visible:day');
  for(const x of t.views[side].arrivals){const arrival=t.arrivals.find(y=>y.id===x.arrivalId);assert.equal(x.relativeTenGod,tenGodForStem(day.stem,arrival.stem));assert.equal(x.effective,null);assert.deepEqual(x.elementDirections,a.functional[side].elementMatches.find(e=>e.element===arrival.element)?.directions??[]);}
 }
});
test('individual decade identity and missing-hour scope',()=>{
 const a=run(),t=a.temporal;
 for(const x of t.arrivals.filter(x=>x.transitLayer==='daeun')){assert.ok(['left','right'].includes(x.sourceSide));assert.deepEqual(Object.keys(x.ownArrivalIds),[x.sourceSide]);}
 const p=run({...left,birth:{y:2000,m:2,d:9}});assert.ok(p.temporal.arrivals.every(x=>x.sourceSide!=='left'));assert.ok(p.temporal.views.left.arrivals.every(x=>x.elementDirections.length===0));
 assert.equal(run({...left,birthBasis:'provisional-chart'}).temporal,null);
});
test('swap preserves common identity and recipient day relation',()=>{
 const a=run().temporal,b=run(right,left).temporal;
 const common=t=>t.arrivals.filter(x=>x.scope==='common-calendar').map(x=>x.id);
 assert.deepEqual(common(a),common(b));
 assert.deepEqual(a.views.left.arrivals.filter(x=>x.direction==='common-calendar').map(x=>x.relativeTenGod),b.views.right.arrivals.filter(x=>x.direction==='common-calendar').map(x=>x.relativeTenGod));
});
