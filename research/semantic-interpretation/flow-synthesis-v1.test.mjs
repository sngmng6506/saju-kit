import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowSynthesis,selectFlowEvidence,analyzeFlowRecovery,FLOW_SYNTHESIS_VERSION,FLOW_RECOVERY_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
const opts={policy:FLOW_SYNTHESIS_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart'};
test('60 charts: natal witnesses and selected edge closure',()=>{
 let count=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeFlowSynthesis({...opts,birth}),q=selectFlowEvidence(r,{dayRole:'sink'});
 assert.deepEqual(r.natalRows.map(x=>x.id),r.natal.base.base.paths.flatMap(p=>p.witnesses.map(w=>w.id)));
 assert.deepEqual(q.rows,r.natalRows.filter(x=>x.dayRole==='sink'));
 const ids=new Set(q.evidence.occurrenceEdges.map(e=>e.id)),nodes=new Set(q.evidence.nodes.map(n=>n.id));
 for(const w of q.witnesses)assert.ok(w.edgeIds.every(id=>ids.has(id)));
 for(const a of q.remedies)assert.ok(a.edgeIds.every(id=>ids.has(id)));
 for(const e of q.evidence.graphEdges)assert.ok(nodes.has(e.from)&&nodes.has(e.to));
 assert.equal(ids.size,q.evidence.occurrenceEdges.length);count+=q.rows.length;
 }
 assert.ok(count>0);
});
test('24 charts: transit evidence, base preservation, query scope',()=>{
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:12,mm:0};
 const r=analyzeFlowSynthesis({...opts,birth,transitLayers:['seun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 assert.deepEqual(r.natal,analyzeFlowRecovery({...opts,birth,policy:FLOW_RECOVERY_VERSION}));
 const q=selectFlowEvidence(r,{frameIndex:0,transitLayer:'seun',position:'day'});
 const f=r.transit.frames[0],natalNodes=r.natal.base.base.base.base.flow.nodes;
 assert.deepEqual(q.paths,f.newPaths.filter(p=>p.requiredTransitLayers.includes('seun')&&p.nodeIds.some(id=>natalNodes.some(n=>n.id===id&&n.position==='day'))));
 const es=new Set(q.evidence.graphEdges.map(e=>e.id)),ns=new Set(q.evidence.nodes.map(n=>n.id));
 for(const p of q.paths)assert.ok(p.edgeIds.every(id=>es.has(id)));
 for(const a of q.remedies)assert.ok(a.edgeIds.every(id=>es.has(id)));
 for(const e of q.evidence.graphEdges)assert.ok(ns.has(e.from)&&ns.has(e.to));
 assert.throws(()=>selectFlowEvidence(r,{frameIndex:0,actorId:'visible:day'}));
 }
});
test('restricted and invalid query',()=>{
 const r=analyzeFlowSynthesis({...opts,birth:{y:1990,m:3,d:10,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.deepEqual(selectFlowEvidence(r).rows,[]);
 assert.throws(()=>selectFlowEvidence(r,{frameIndex:0}));
 assert.throws(()=>selectFlowEvidence(r,{unknown:true}));
});

test('selected endpoint dependencies and references remain closed',()=>{
 const r=analyzeFlowSynthesis({...opts,birth:{y:1990,m:3,d:10,hh:12,mm:0},transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 const n=selectFlowEvidence(r,{dayRole:'sink'});
 const selected=new Set(n.witnesses.map(w=>w.id));
 for(const e of n.endpoints){assert.ok(e.selectedWitnessIds.every(id=>selected.has(id)));assert.ok(e.totalObservedWitnessCount>=e.selectedWitnessIds.length);}
 const q=selectFlowEvidence(r,{frameIndex:0,transitLayer:'seun'});
 const paths=new Map(q.paths.map(p=>[p.id,p]));
 for(const e of q.endpoints){
 assert.ok(e.selectedPathIds.every(id=>paths.has(id)));
 assert.ok(e.necessaryLayers.includes('seun'));
 for(const b of e.bypasses)assert.ok(b.pathIds.every(id=>paths.has(id)&&!paths.get(id).nodeIds.includes(b.nodeId)));
 }
});
