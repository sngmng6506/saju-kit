import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeAuxiliaryFunction,AUXILIARY_FUNCTION_VERSION} from '../../src/features/auxiliary/auxiliary-function-v1.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const birth={y:2000,m:1,d:3,hh:14,mm:0};
const input={birth,birthBasis:'verified-chart'};
const run=(extra={})=>analyzeAuxiliaryFunction({...input,...extra,policy:AUXILIARY_FUNCTION_VERSION});
test('native judgment and candidate evidence remain unchanged',()=>{
 const a=run(),k=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 assert.deepEqual(a.judgment,k.judgment);
 assert.equal(a.selectionAuthority,false);
 const native=k.tenGodKnowledge.tenGods.flatMap(t=>t.occurrences);
 assert.equal(a.roles.length+a.unresolvedRoleIds.length,native.length);
 for(const r of a.roles){const n=native.find(x=>x.actorId===r.actorId);assert.deepEqual(r.evidence,n.evidence);assert.equal(r.stance,n.stance);assert.equal(r.effective,null);}
});
test('star links preserve exact occurrence IDs and unique groups',()=>{
 const a=run();assert.ok(a.links.length);assert.equal(a.links.length,a.context.links.length);
 assert.equal(new Set(a.links.map(l=>l.groupId)).size,a.links.length);
 const ids=new Set(a.roles.map(r=>r.actorId));
 for(const l of a.links){const n=a.context.links.find(x=>x.groupId===l.groupId);assert.deepEqual(l.matchedRoleIds,n.actorIds.filter(id=>ids.has(id)));assert.deepEqual(l.coLocatedRoleIds,n.coLocatedActorIds.filter(id=>ids.has(id)));assert.equal(l.effective,null);}
});
test('partial and provisional charts restrict functional links',()=>{
 for(const extra of [{birth:{y:2000,m:1,d:3}},{birthBasis:'provisional-chart'}]){
  const a=run(extra);assert.equal(a.scope,'restricted');assert.deepEqual(a.roles,[]);assert.deepEqual(a.links,[]);
 }
});
