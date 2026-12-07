import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransitKinship,REFERENCE_TRANSIT_KINSHIP_VERSION} from '../../src/features/reference/reference-transit-kinship-v1.js';
import {analyzeKinshipSourceContrasts} from '../../src/features/kinship/kinship-source-contrasts-v1.js';
import {getSaju} from '../../src/core/calendar.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',policy:REFERENCE_TRANSIT_KINSHIP_VERSION,convention:'classical-male-chart'};
test('arrival matching preserves source targets, natal identity and all referenced edges',()=>{
 const a=analyzeReferenceTransitKinship(input),k=a.kinship;
 assert.equal(k.views.length,2);
 const native=analyzeKinshipSourceContrasts({saju:getSaju(input.birth),birthBasis:input.birthBasis,convention:input.convention});
 assert.deepEqual(k.views[1].primary.map(r=>r.targetStems),native.primary.map(r=>r.targetStems));
 const edges=new Set(a.network.newEdges.map(e=>e.id)),paths=new Set(a.pathChanges.newPaths.map(p=>p.id)),pairs=new Set(a.pairs.map(p=>p.id));
 for(const v of k.views)for(const r of [...v.primary,...v.alternatives]){
  assert.equal(r.selected,null);assert.equal(r.effective,null);
  if(r.targetStems!==null)assert.deepEqual(r.arrivalIds,a.arrivals.filter(x=>r.targetStems.includes(x.stem)).map(x=>x.id));
  assert.ok(r.palaceContactIds.every(id=>pairs.has(id)));
  assert.ok([...r.rolePathIds,...r.palacePathIds].every(id=>paths.has(id)));
  assert.ok(r.arrivalRelations.every(x=>x.graphEdgeIds.every(id=>edges.has(id))));
  if(r.scope==='alternative')assert.deepEqual(r.arrivalRelations,[]);
 }
});
test('female convention retains alternatives without activation',()=>{
 const a=analyzeReferenceTransitKinship({...input,convention:'classical-female-chart'}),v=a.kinship.views[0];
 assert.equal(a.kinship.views.length,1);assert.ok(v.alternatives.length);
 assert.ok(v.alternatives.every(r=>r.selected===null&&r.effective===null));
});
test('no implicit convention and no provisional personal observations',()=>{
 assert.equal(analyzeReferenceTransitKinship({...input,convention:undefined}).kinship.status,'convention-required');
 assert.equal(analyzeReferenceTransitKinship({...input,birthBasis:'provisional-chart'}).kinship.status,'restricted');
 const a=analyzeReferenceTransitKinship({...input,birth:{y:2000,m:2,d:9}});
 assert.equal(a.kinship.status,'partial');
 assert.ok(a.kinship.views.every(v=>v.palaces.find(p=>p.position==='hour').available===false));
});
