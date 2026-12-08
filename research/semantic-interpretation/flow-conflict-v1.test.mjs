import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowConflict,analyzeFlowBottleneck,FLOW_CONFLICT_VERSION,FLOW_BOTTLENECK_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
const opts={policy:FLOW_CONFLICT_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart'};
test('120 charts: exact control occurrence exposure and endpoint oracle',()=>{
 let count=0,internal=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeFlowConflict({...opts,birth});
 const e=r.base.base.base,ws=r.base.paths.flatMap(p=>p.witnesses);
 const control=e.edgeEvidence.filter(a=>e.flow.edges.find(g=>g.id===a.edgeId).type==='control').flatMap(a=>a.alternatives);
 const expected=ws.flatMap(w=>control.filter(c=>w.actorIds.includes(c.to)).map(c=>JSON.stringify([w.id,c.id])));
 assert.deepEqual(r.contacts.map(c=>c.id).sort(),expected.sort());
 assert.equal(new Set(expected).size,expected.length);
 for(const c of r.contacts){const w=ws.find(w=>w.id===c.witnessId);assert.equal(c.targetIndex,w.actorIds.indexOf(c.targetActorId));assert.equal(c.sourceOnPath,w.actorIds.includes(c.sourceActorId));assert.equal(c.actualObstruction,null);if(c.sourceOnPath)internal++;count++;}
 for(const g of r.endpoints){
 const b=r.base.endpoints.find(x=>x.id===g.endpointId);
 const byId=new Map(b.witnessIds.map(id=>[id,r.contacts.filter(c=>c.witnessId===id)]));
 assert.deepEqual(g.unexposedWitnessIds,b.witnessIds.filter(id=>!byId.get(id).length));
 assert.deepEqual(g.commonPressureIds,g.pressureIds.filter(id=>b.witnessIds.every(w=>byId.get(w).some(c=>c.pressureId===id))));
 assert.equal(g.allObservedWitnessesExposed,g.unexposedWitnessIds.length===0);
 }
 }
 assert.ok(count>0&&internal>0);
});
test('base preservation and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 assert.deepEqual(analyzeFlowConflict({...opts,birth}).base,analyzeFlowBottleneck({...opts,birth,policy:FLOW_BOTTLENECK_VERSION}));
 const q=analyzeFlowConflict({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.contacts,[]);assert.deepEqual(q.pressures,[]);assert.deepEqual(q.endpoints,[]);
});
