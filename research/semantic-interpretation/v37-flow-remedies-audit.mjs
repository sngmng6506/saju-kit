import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {observeWholeChartFlowRemedies} from './whole-chart-flow-remedies-v1.mjs';
const counts={complete:0,partial:0,restricted:0,pressures:0,protection:0,mediation:0,screenMet:0,pressuresWithRemedy:0,endpointGroups:0,alternativeGroups:0,masks:0,allLost:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 for(const partial of [false,true]){
  const saju=getSaju(birth);if(partial)saju.pillars.hour=null;
  const r=observeWholeChartFlowRemedies({saju,birthBasis:'verified-chart'}),f=r.evidence.flow;
  const nodes=new Map(f.nodes.map(n=>[n.id,n])),actors=new Map(r.evidence.occurrences.map(a=>[a.id,a]));
  const edges=new Map(f.edges.map(e=>[e.id,e]));
  const native=new Map(r.evidence.edgeEvidence.flatMap(e=>e.alternatives.map(a=>[a.id,{...a,kind:edges.get(e.edgeId).type}])));
  const chains=new Map(f.chains.map(c=>[c.id,c]));
  assert.equal(r.pressureReviews.length,f.edges.filter(e=>e.type==='control').length);
  for(const p of r.pressureReviews){
   counts.pressures++;counts.pressuresWithRemedy+=Number(p.alternatives.length>0);
   assert.equal(p.pressureResolved,null);assert.equal(p.remedyObserved,p.alternatives.length?true:partial?null:false);
   assert.equal(new Set(p.alternatives.map(a=>JSON.stringify([a.kind,a.threatId,a.helperId,...a.edgeIds]))).size,p.alternatives.length);
   const expected=[];
   for(const tid of p.threatAlternatives){
    const t=native.get(tid);
    for(const h of actors.values()){
     if(new Set([h.nodeId,actors.get(t.from).nodeId,actors.get(t.to).nodeId].map(id=>nodes.get(id).slot)).size!==3)continue;
     const a=native.get(h.id+'>'+t.from),b=native.get(t.from+'>'+h.id),c=native.get(h.id+'>'+t.to);
     if(a?.kind==='control')expected.push(JSON.stringify(['protection',tid,h.id,a.id]));
     if(b?.kind==='generate'&&c?.kind==='generate')expected.push(JSON.stringify(['mediation',tid,h.id,b.id,c.id]));
    }
   }
   assert.deepEqual(p.alternatives.map(a=>JSON.stringify([a.kind,a.threatId,a.helperId,...a.edgeIds])).sort(),expected.sort());
   for(const a of p.alternatives){assert.equal(a.effective,null);assert.equal(a.screenMet,partial?null:a.edgeIds.every(id=>native.get(id).screen==='root-and-locality-screen-met'));counts[a.kind]++;counts.screenMet+=Number(a.screenMet===true);}
  }
  assert.equal(r.endpointGroups.flatMap(g=>g.chainIds).length,chains.size);
  for(const g of r.endpointGroups){
   const [from,to]=JSON.parse(g.id);
   for(const id of g.chainIds){const c=chains.get(id);assert.equal(c.nodeIds[0],from);assert.equal(c.nodeIds.at(-1),to);}
   counts.endpointGroups++;counts.alternativeGroups+=Number(g.alternativeObserved);
   for(const m of g.masks){
    const expected=g.chainIds.filter(id=>chains.get(id).nodeIds.slice(1,-1).some(n=>nodes.get(n).slot===m.slot));
    assert.deepEqual(m.lostChainIds,expected);assert.deepEqual(m.remainingChainIds,g.chainIds.filter(id=>!expected.includes(id)));assert.equal(m.allObservedPathsLost,expected.length===g.chainIds.length);assert.equal(m.necessityConfirmed,null);
    counts.masks++;counts.allLost+=Number(m.allObservedPathsLost);
   }
  }
  counts[partial?'partial':'complete']++;
 }
 const x=observeWholeChartFlowRemedies({saju:getSaju(birth),birthBasis:'provisional-chart'});assert.deepEqual(x.pressureReviews,[]);assert.deepEqual(x.endpointGroups,[]);counts.restricted++;
}
assert.ok(counts.protection>0&&counts.mediation>0&&counts.alternativeGroups>0);
console.log('V37_REMEDIES '+JSON.stringify(counts));
