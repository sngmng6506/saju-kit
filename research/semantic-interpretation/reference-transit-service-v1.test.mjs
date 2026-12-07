import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeReferenceTransitService,REFERENCE_TRANSIT_SERVICE_VERSION,analyzeReferenceTransitTimeline,REFERENCE_TRANSIT_TIMELINE_VERSION} from 'saju-kit/service';
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',target,policy:REFERENCE_TRANSIT_SERVICE_VERSION,referencePositions:['month']};
test('summary retains exact path and edge references including optional kinship',()=>{
 const a=analyzeReferenceTransitService({...input,convention:'classical-male-chart'}),b=analyzeReferenceTransitService({...input,convention:'classical-male-chart',referenceDetail:'full'});
 assert.deepEqual(a.references,b.references);assert.equal(a.full,null);assert.ok(b.full);
 const edges=new Set(a.graph.edges.map(e=>e.id)),paths=new Set(a.graph.paths.map(p=>p.id)),pairs=new Set(a.pairs.map(p=>p.id));
 for(const p of a.graph.paths)assert.ok(p.edgeIds.every(id=>edges.has(id)));
 for(const f of a.families)assert.ok(f.pathIds.every(id=>paths.has(id)));
 for(const c of a.graph.anchorChanges){assert.ok([...c.existingPathIds,...c.newPathsForExistingThreatIds,...c.newPathsForNewThreatIds].every(id=>paths.has(id)));assert.ok([...c.existingThreatEdgeIds,...c.newThreatEdgeIds].every(id=>edges.has(id)));}
 for(const v of a.kinship.views)for(const r of [...v.primary,...v.alternatives]){assert.ok(r.palaceContactIds.every(id=>pairs.has(id)));assert.ok([...r.rolePathIds,...r.palacePathIds].every(id=>paths.has(id)));assert.ok(r.arrivalRelations.every(x=>x.graphEdgeIds.every(id=>edges.has(id))));}
 assert.ok(JSON.stringify(a).length<JSON.stringify(b).length);
 console.log('V18_SERVICE_BYTES',Buffer.byteLength(JSON.stringify(a)),Buffer.byteLength(JSON.stringify(b)));
});
test('public timeline and restricted gates',()=>{
 const a=analyzeReferenceTransitTimeline({...input,policy:REFERENCE_TRANSIT_TIMELINE_VERSION,targets:[target,{...target,m:7}]});assert.equal(a.frames.length,2);
 const b=analyzeReferenceTransitService({...input,birthBasis:'provisional-chart'});assert.equal(b.graph,null);assert.deepEqual(b.arrivals,[]);
 assert.throws(()=>analyzeReferenceTransitService({...input,referenceDetail:'bad'}));
});
