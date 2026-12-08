import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {observeWholeChartFlowEvidence} from './whole-chart-flow-evidence-v1.mjs';
const counts={charts:0,partial:0,restricted:0,edges:0,alternatives:0,chains:0,statuses:{},sharedRoots:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 for(const partial of [false,true]){
  const saju=getSaju(birth);if(partial)saju.pillars.hour=null;
  const before=JSON.stringify(saju),r=observeWholeChartFlowEvidence({saju,birthBasis:'verified-chart'});
  assert.equal(JSON.stringify(saju),before);
  const actors=new Map(r.occurrences.map(o=>[o.id,o])),edges=new Map(r.flow.edges.map(e=>[e.id,e])),evidence=new Map(r.edgeEvidence.map(e=>[e.edgeId,e.alternatives]));
  for(const [id,rows] of evidence){const e=edges.get(id);assert.ok(rows.length);for(const a of rows){assert.equal(actors.get(a.from).nodeId,e.from);assert.equal(actors.get(a.to).nodeId,e.to);assert.equal(a.effective,null);counts.alternatives++;}counts.edges++;}
  for(const [j,c] of r.flow.chains.entries()){
   const q=r.chainEvidence[j];assert.equal(q.chainId,c.id);
   // Independent recursive literal path enumeration.
   function walk(i,last,clean){
    if(i===c.edgeIds.length)return {exists:true,clean};
    const paths=evidence.get(c.edgeIds[i]).filter(e=>last===null||e.from===last).map(e=>walk(i+1,e.to,clean&&e.screen==='root-and-locality-screen-met'));
    return {exists:paths.some(p=>p.exists),clean:paths.some(p=>p.clean)};
   }
   const expected=walk(0,null,true);
   assert.equal(q.literalPathObserved,expected.exists);assert.equal(q.screenMet,partial?null:expected.clean);assert.equal(q.effective,null);
   counts.statuses[q.status]=(counts.statuses[q.status]??0)+1;counts.chains++;counts.sharedRoots+=Number(q.sharedRoots.length>0);
  }
  counts[partial?'partial':'charts']++;
 }
 const x=observeWholeChartFlowEvidence({saju:getSaju(birth),birthBasis:'provisional-chart'});assert.deepEqual(x.occurrences,[]);assert.deepEqual(x.chainEvidence,[]);counts.restricted++;
}
console.log('V37_FLOW_EVIDENCE '+JSON.stringify(counts));
