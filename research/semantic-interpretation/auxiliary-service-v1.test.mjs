import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeAuxiliaryService,AUXILIARY_SERVICE_VERSION} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:AUXILIARY_SERVICE_VERSION};
test('public summary retains selected stage references and exact star evidence closure',()=>{
 const a=analyzeAuxiliaryService({...input,referencePositions:['day']}),b=analyzeAuxiliaryService({...input,referencePositions:['day'],detail:'full'});
 assert.equal(a.full,null);assert.ok(b.full);assert.deepEqual(a.judgment,b.full.judgment);
 assert.deepEqual(a.lifeStages.references.map(r=>r.position),['day']);
 const cells=new Set(a.lifeStages.references.flatMap(r=>r.relations.map(c=>c.id))),rules=new Set(a.shinsal.rules.map(r=>r.key)),observations=new Set(a.shinsal.observations.map(o=>o.observationId));
 for(const x of [...a.palaces,...a.shinsal.links])assert.ok(x.stageCellIds.every(id=>cells.has(id)));
 for(const o of a.shinsal.observations)assert.ok(rules.has(o.ruleKey));
 for(const g of a.shinsal.targetGroups)assert.ok(g.observationIds.every(id=>observations.has(id)));
 assert.ok(JSON.stringify(a).length<JSON.stringify(b).length);
 console.log('V20_SERVICE_BYTES',Buffer.byteLength(JSON.stringify(a)),Buffer.byteLength(JSON.stringify(b)));
});
test('temporal reference selection and provenance gates',()=>{
 const a=analyzeAuxiliaryService({...input,gender:'남',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},referencePositions:['day']});
 assert.equal(a.temporal.stageCells.length,4);assert.ok(a.temporal.stageCells.every(c=>c.anchorId==='visible:day'));
 const rules=new Set(a.shinsal.rules.map(r=>r.key));for(const g of a.temporal.starGroups)assert.ok(g.ruleKeys.every(id=>rules.has(id)));
 const b=analyzeAuxiliaryService({...input,birthBasis:'provisional-chart'});assert.equal(b.status,'restricted');assert.deepEqual(b.actors,[]);assert.deepEqual(b.roles,[]);
 assert.throws(()=>analyzeAuxiliaryService({...input,referencePositions:[]}));
});
