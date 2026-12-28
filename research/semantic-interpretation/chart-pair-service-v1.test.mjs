import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairService,CHART_PAIR_SERVICE_VERSION} from 'saju-kit/service';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart',gender:'여'};
const input={left,right,policy:CHART_PAIR_SERVICE_VERSION};
test('public summary has closed graph and exact selected references',()=>{
 const a=analyzeChartPairService(input),b=analyzeChartPairService({...input,detail:'full'});
 assert.deepEqual(a.references,b.references);assert.equal(a.references.length,2);assert.equal(a.full,null);assert.ok(b.full);
 const es=new Set(a.graph.edges.map(e=>e.id)),ps=new Set(a.graph.paths.map(p=>p.id)),qs=new Set(a.pairs.map(p=>p.id)),ns=new Set(a.graph.nodes.map(n=>n.id)),cs=new Set(a.contacts.pairs.map(p=>p.id));
 for(const e of a.graph.edges){assert.ok(ns.has(e.from)&&ns.has(e.to));if(e.contactId)assert.ok(cs.has(e.contactId));assert.ok((e.actorPairIds??[]).every(id=>qs.has(id)));}
 for(const p of a.graph.paths)assert.ok(p.edgeIds.every(id=>es.has(id)));
 for(const t of a.graph.targets){assert.ok([...t.ownThreatPathIds,...t.crossThreatPathIds].every(id=>ps.has(id)));assert.ok([...t.ownThreatEdgeIds,...t.crossThreatEdgeIds].every(id=>es.has(id)));}
 for(const r of a.references){assert.ok(r.pairIds.every(id=>qs.has(id)));assert.ok(r.contactIds.every(id=>cs.has(id)));}
 for(const f of Object.values(a.functional))assert.equal(f.roleCoverage.observed,f.roleInteractions.length);
 assert.ok(JSON.stringify(a).length<JSON.stringify(b).length);
 console.log('V19_SERVICE_BYTES',Buffer.byteLength(JSON.stringify(a)),Buffer.byteLength(JSON.stringify(b)));
});
test('temporal and restricted service gates',()=>{
 const a=analyzeChartPairService({...input,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}});
 assert.ok(a.temporal);assert.ok(a.temporal.views.left.arrivals.every(r=>r.anchorRelations.every(x=>x.actorId==='left:visible:day')));
 const b=analyzeChartPairService({...input,left:{...left,birthBasis:'provisional-chart'}});assert.equal(b.graph,null);assert.equal(b.functional,null);
 assert.throws(()=>analyzeChartPairService({...input,referencePositions:[]}));
});

test('functional targets never reference omitted anchors in projected graph',()=>{
 const functionalLeft={...left,birth:{y:1980,m:1,d:1,hh:12,mm:0}};
 const a=analyzeChartPairService({...input,left:functionalLeft,detail:'full'});
 const anchors=new Set(a.graph.anchors.map(x=>x.anchorId));
 const target=a.graph.targets.find(t=>t.nodeId==='left:year:stem');
 assert.ok(target?.functionalRoles.length,'fixture requires a functional year target');
 assert.deepEqual(target.anchorIds,[]);
 assert.ok(a.graph.targets.every(t=>t.anchorIds.every(id=>anchors.has(id))));
 const native=a.full.pathAnalysis.targets.find(t=>t.nodeId===target.nodeId);
 assert.deepEqual(native.anchorIds,['left:visible:year']);
 assert.deepEqual(native.functionalRoles,target.functionalRoles);
 const b=analyzeChartPairService({...input,left:functionalLeft,referencePositions:['year','day']});
 assert.deepEqual(b.graph.targets.find(t=>t.nodeId===target.nodeId).anchorIds,['left:visible:year']);
});

test('reference positions must contain actual supported values, not holes',()=>{
 assert.throws(()=>analyzeChartPairService({...input,referencePositions:Array(1)}),{name:'SajuError',code:'chart-pair-service-options'});
});
