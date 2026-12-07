import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeReferenceKinship,REFERENCE_KINSHIP_VERSION} from '../../src/features/reference/reference-kinship-v1.js';
import {analyzeKinshipSourceContrasts} from '../../src/features/kinship/kinship-source-contrasts-v1.js';
const saju=getSaju({y:2000,m:2,d:9,hh:12,mm:0});
const run=(extra={})=>analyzeReferenceKinship({saju,policy:REFERENCE_KINSHIP_VERSION,birthBasis:'verified-chart',convention:'classical-male-chart',...extra});
test('source-local role identities and exact graph references resolve',()=>{
 const a=run(),ids=new Set(a.actors.map(x=>x.id)),edges=new Set(a.graph.edges.map(x=>x.id)),paths=new Set(a.graph.paths.map(x=>x.id));
 assert.equal(a.views.length,2);
 for(const v of a.views){
  for(const row of [...v.primary,...v.alternatives]){
   assert.ok((row.actorIds??[]).every(id=>ids.has(id)));assert.equal(row.selected,null);
  }
  for(const pair of v.pairs)for(const p of pair.relations){
   assert.ok(p.graphEdgeIds.every(id=>edges.has(id)));assert.ok(p.pathIds.every(id=>paths.has(id)));
   assert.equal(p.effective,null);if(p.sameOccurrence)assert.deepEqual(p.graphEdgeIds,[]);
  }
  for(const a of v.anchors)assert.equal(a.roles.length,v.primary.length);
 }
});
test('female source rows retain original targets and conditional alternatives',()=>{
 const a=run({convention:'classical-female-chart'}),b=analyzeKinshipSourceContrasts({saju,birthBasis:'verified-chart',convention:'classical-female-chart'});
 assert.equal(a.views.length,1);
 assert.deepEqual(a.views[0].primary.map(r=>r.targetStems),b.primary.map(r=>r.targetStems));
 assert.deepEqual(a.views[0].alternatives.map(r=>r.condition),b.alternatives.map(r=>r.condition));
});
test('no implicit convention or fabricated missing-hour role',()=>{
 assert.equal(run({convention:undefined}).status,'convention-required');
 assert.deepEqual(run({convention:undefined}).views,[]);
 assert.equal(run({birthBasis:'provisional-chart'}).status,'restricted');
 const a=run({saju:getSaju({y:2000,m:2,d:9})});assert.equal(a.status,'partial');assert.ok(a.actors.every(x=>x.position!=='hour'));
 assert.ok(a.views.every(v=>v.anchors.length===3));
});
