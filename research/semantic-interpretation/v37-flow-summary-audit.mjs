import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {observeWholeChartFlowRemedies} from './whole-chart-flow-remedies-v1.mjs';
import {summarizeWholeChartFlow} from './whole-chart-flow-summary-v1.mjs';
const counts={complete:0,partial:0,restricted:0,totalChains:0,focusedChains:0,representatives:0,pressureReviews:0,fullBytes:0,summaryBytes:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 for(const partial of [false,true]){
  const saju=getSaju(birth);if(partial)saju.pillars.hour=null;
  const input={saju,birthBasis:'verified-chart'},full=observeWholeChartFlowRemedies(input),s=summarizeWholeChartFlow(input);
  const f=full.evidence.flow,paths=new Map(f.chains.map(c=>[c.id,c])),native=new Map(full.evidence.edgeEvidence.map(e=>[e.edgeId,e.alternatives])),ids=new Set(s.edges.flatMap(e=>e.alternatives.map(a=>a.id)));
  assert.equal(s.coverage.totalChains,f.chains.length);assert.equal(s.coverage.focusedChains,f.chains.filter(c=>c.includesDay).length);
  const expectedPressure=new Set(f.chains.filter(c=>c.includesDay).flatMap(c=>c.pressureEdgeIds));
  assert.deepEqual(s.pressureReviews,full.pressureReviews.filter(p=>expectedPressure.has(p.pressureEdgeId)));
  for(const p of s.pressureReviews){assert.ok(p.threatAlternatives.every(id=>ids.has(id)));for(const a of p.alternatives)assert.ok(a.edgeIds.every(id=>ids.has(id)));}
  for(const g of s.groups){
   const group=full.endpointGroups.find(q=>q.id===g.endpointId),cs=group.chainIds.map(id=>paths.get(id)).filter(c=>c.includesDay);
   const sets=new Map();
   for(const c of cs){
    let states=[{last:null,blockers:[]}];
    for(const eid of c.edgeIds)states=states.flatMap(q=>native.get(eid).filter(e=>q.last===null||q.last===e.from).map(e=>({last:e.to,blockers:[...new Set([...q.blockers,...e.blockers])].sort()})));
    for(const q of states){const k=JSON.stringify(q.blockers);if(!sets.has(k))sets.set(k,{n:0,chains:new Set()});sets.get(k).n++;sets.get(k).chains.add(c.id);}
   }
   const expected=[...sets.keys()].filter(k=>![...sets.keys()].some(j=>{const a=JSON.parse(k),b=JSON.parse(j);return b.length<a.length&&b.every(x=>a.includes(x));}));
   assert.deepEqual(g.representatives.map(a=>JSON.stringify(a.blockers)).sort(),expected.sort());
   assert.equal(g.blockerSetCount,sets.size);
   for(const a of g.representatives){const c=paths.get(a.chainId);assert.ok(c.includesDay);assert.equal(a.witnessCount,sets.get(JSON.stringify(a.blockers)).n);assert.equal(a.representedChainCount,sets.get(JSON.stringify(a.blockers)).chains.size);let last=null,b=[];for(const [j,id] of a.occurrenceEdgeIds.entries()){const e=native.get(c.edgeIds[j]).find(e=>e.id===id);assert.ok(e&&ids.has(id));assert.ok(last===null||last===e.from);last=e.to;b.push(...e.blockers);}assert.deepEqual([...new Set(b)].sort(),a.blockers);}
  }
  counts[partial?'partial':'complete']++;for(const k of ['totalChains','focusedChains','representatives'])counts[k]+=s.coverage[k];counts.pressureReviews+=s.pressureReviews.length;counts.fullBytes+=Buffer.byteLength(JSON.stringify(full));counts.summaryBytes+=Buffer.byteLength(JSON.stringify(s));
 }
 const s=summarizeWholeChartFlow({saju:getSaju(birth),birthBasis:'provisional-chart'});assert.deepEqual(s.groups,[]);assert.deepEqual(s.edges,[]);counts.restricted++;
}
console.log('V37_FLOW_SUMMARY '+JSON.stringify(counts));
