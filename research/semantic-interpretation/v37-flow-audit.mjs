import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {analyzeRootDynamics} from '../../src/core/root-dynamics.js';
import {observeWholeChartFlow} from './whole-chart-flow-v1.mjs';
const counts={charts:0,partial:0,chains:0,local:0,day:0,withPressure:0,byLength:{},palaceLinks:0,restricted:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 for(const partial of [false,true]){
  const saju=getSaju(birth);if(partial)saju.pillars.hour=null;
  const before=JSON.stringify(saju),g=analyzeRootDynamics({saju}),r=observeWholeChartFlow({saju,birthBasis:'verified-chart'});
  assert.equal(JSON.stringify(saju),before);
  assert.equal(r.status,partial?'partial':'diagnostic');
  assert.equal(r.edges.length,g.edges.length);
  const nodes=new Map(r.nodes.map(n=>[n.id,n])),edges=new Map(r.edges.map(e=>[e.id,e]));
  assert.equal(new Set(r.chains.map(c=>c.id)).size,r.chains.length);
  for(const c of r.chains){
   assert.equal(new Set(c.nodeIds.map(id=>nodes.get(id).slot)).size,c.nodeIds.length);
   assert.equal(c.edgeIds.length,c.nodeIds.length-1);
   for(const [j,id] of c.edgeIds.entries()){const e=edges.get(id);assert.equal(e.type,'generate');assert.equal(e.from,c.nodeIds[j]);assert.equal(e.to,c.nodeIds[j+1]);}
   assert.deepEqual(c.pressureEdgeIds,r.edges.filter(e=>e.type==='control'&&c.nodeIds.includes(e.to)).map(e=>e.id));
   assert.equal(c.effective,null);counts.chains++;counts.local+=Number(c.local);counts.day+=Number(c.includesDay);counts.withPressure+=Number(c.pressureEdgeIds.length>0);counts.byLength[c.edgeIds.length]=(counts.byLength[c.edgeIds.length]??0)+1;
  }
  // Independent brute-force oracle for 2-edge routes.
  const expected=[];for(const a of g.edges.filter(e=>e.type==='generate'))for(const b of g.edges.filter(e=>e.type==='generate'&&e.from===a.to)){const ids=[a.from,a.to,b.to];if(new Set(ids.map(id=>nodes.get(id).slot)).size===3)expected.push(JSON.stringify(ids));}
  assert.deepEqual(r.chains.filter(c=>c.edgeIds.length===2).map(c=>c.id).sort(),expected.sort());
  for(const p of r.palaces){const ids=new Set(p.nodeIds);assert.deepEqual(p.incomingEdgeIds,r.edges.filter(e=>ids.has(e.to)&&!ids.has(e.from)).map(e=>e.id));assert.deepEqual(p.outgoingEdgeIds,r.edges.filter(e=>ids.has(e.from)&&!ids.has(e.to)).map(e=>e.id));counts.palaceLinks+=p.chainIds.length;}
  if(partial){assert.equal(r.palaces[3].available,false);counts.partial++;}else counts.charts++;
 }
 const restricted=observeWholeChartFlow({saju:getSaju(birth),birthBasis:'provisional-chart'});assert.deepEqual(restricted.chains,[]);assert.deepEqual(restricted.nodes,[]);counts.restricted++;
}
console.log('V37_FLOW '+JSON.stringify(counts));
