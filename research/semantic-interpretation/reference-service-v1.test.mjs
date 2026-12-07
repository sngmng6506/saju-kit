import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartService,CHART_SERVICE_VERSION,analyzeHypotheticalChart,HYPOTHETICAL_CHART_VERSION} from 'saju-kit/service';
import {analyzeHourThemeExploration,HOUR_THEME_EXPLORATION_VERSION} from 'saju-kit/hour-exploration';
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const input={birth,birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:['reference']};
test('summary and full share identical selected views and complete graph references',()=>{
 const a=analyzeChartService({...input,referencePositions:['month','hour']}),b=analyzeChartService({...input,referencePositions:['month','hour'],referenceDetail:'full'});
 const x=a.modules.reference,y=b.modules.reference;
 assert.equal(a.judgmentStatus,null);assert.equal(x.full,null);assert.ok(y.full);
 assert.deepEqual(x.views,y.views);assert.deepEqual(x.views.map(v=>v.position),['month','hour']);
 const ids=new Set(x.graph.edges.map(e=>e.id)),paths=new Set(x.graph.paths.map(p=>p.id)),actors=new Set(x.actors.map(a=>a.id));
 for(const v of x.views){const o=v.observations;assert.ok([...o.incomingEdgeIds,...o.outgoingEdgeIds].every(id=>ids.has(id)));assert.ok(o.pathIds.every(id=>paths.has(id)));assert.ok(Object.values(o.groups).flat().every(a=>actors.has(a.actorId)));}
 assert.ok(x.graph.paths.every(p=>p.edgeIds.every(id=>ids.has(id))));
 assert.ok(JSON.stringify(x).length<JSON.stringify(y).length);
 console.log('REFERENCE_SERVICE_BYTES',Buffer.byteLength(JSON.stringify(x)),Buffer.byteLength(JSON.stringify(y)));
});
test('reference module does not alter canonical profile; explicit options and restricted scope',()=>{
 const a=analyzeChartService({...input,include:['profile']}),b=analyzeChartService({...input,include:['profile','reference']});
 assert.deepEqual(a.modules.profile,b.modules.profile);
 assert.equal(analyzeChartService({...input,birthBasis:'provisional-chart'}).modules.reference.status,'restricted');
 assert.throws(()=>analyzeChartService({...input,referencePositions:['hour','hour']}));
 assert.throws(()=>analyzeChartService({...input,referenceDetail:'unknown'}));
 const partial=analyzeChartService({...input,birth:{y:2000,m:2,d:9}}).modules.reference;assert.equal(partial.status,'partial');assert.equal(partial.views[3].available,false);
});
test('hypothetical handoff forwards reference selection and marks provenance',()=>{
 const birth={y:2000,m:2,d:9},q=analyzeHourThemeExploration({birth,policy:HOUR_THEME_EXPLORATION_VERSION});
 const a=analyzeHypotheticalChart({birth,candidateId:q.candidates[0].candidateId,policy:HYPOTHETICAL_CHART_VERSION,include:['reference'],referencePositions:['hour'],kinshipConvention:'classical-female-chart'});
 const r=a.modules.reference;assert.equal(r.provenance.birthTimeVerified,false);assert.equal(r.views.length,1);assert.equal(r.views[0].position,'hour');assert.ok(r.kinship);
});
