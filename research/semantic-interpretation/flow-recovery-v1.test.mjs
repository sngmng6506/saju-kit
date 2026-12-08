import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFlowRecovery,analyzeFlowConflict,FLOW_RECOVERY_VERSION,FLOW_CONFLICT_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {observeWholeChartFlowRemedies,projectWholeChartFlowRemedies} from '../../src/features/service/whole-chart-flow-remedies-v1.js';
const opts={policy:FLOW_RECOVERY_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart'};
test('120 charts: exact native remedy closure and candidate coverage',()=>{
 let count=0,mediation=0,protection=0;
 for(let i=0;i<120;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeFlowRecovery({...opts,birth});
 const native=observeWholeChartFlowRemedies({saju:getSaju(birth),birthBasis:opts.birthBasis});
 assert.deepEqual(native,projectWholeChartFlowRemedies(r.base.base.base.base));
 const relevant=new Set(r.base.pressures.filter(p=>p.affectedWitnessIds.length).map(p=>p.id));
 const expected=native.pressureReviews.flatMap(p=>p.alternatives).filter(a=>relevant.has(a.threatId));
 assert.deepEqual(r.alternatives.map(({id,actualRecovery,...a})=>a).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),expected.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
 for(const a of r.alternatives){assert.equal(a.actualRecovery,null);if(a.kind==='mediation')mediation++;else protection++;count++;}
 for(const e of r.endpoints){
 const g=r.base.endpoints.find(x=>x.endpointId===e.endpointId);
 assert.deepEqual(e.commonHelperIds,r.helpers.filter(h=>g.pressureIds.length&&g.pressureIds.every(id=>h.pressureIds.includes(id))).map(h=>h.helperId));
 assert.deepEqual(e.withCandidateIds,g.pressureIds.filter(id=>r.alternatives.some(a=>a.threatId===id)));
 assert.equal(e.actualRecovery,null);
 for(const w of e.perWitness)assert.deepEqual(w.pressureIds,[...new Set(r.base.contacts.filter(c=>c.witnessId===w.witnessId).map(c=>c.pressureId))]);
 }
 }
 assert.ok(count>0&&mediation>0&&protection>0);
});
test('existing conflict output preserved and restricted empty',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 assert.deepEqual(analyzeFlowRecovery({...opts,birth}).base,analyzeFlowConflict({...opts,birth,policy:FLOW_CONFLICT_VERSION}));
 const q=analyzeFlowRecovery({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.alternatives,[]);assert.deepEqual(q.helpers,[]);assert.deepEqual(q.endpoints,[]);
});
