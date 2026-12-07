import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from 'saju-kit/service';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
import {analyzeAuxiliaryTemporal,AUXILIARY_TEMPORAL_VERSION} from '../../src/features/auxiliary/auxiliary-temporal-v1.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION};
test('public packet preserves complete route and condition evidence',()=>{
 const a=analyzeInterpretationSynthesisService(input),b=analyzeInterpretationSynthesisService({...input,detail:'full'});
 const k=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 assert.deepEqual(a.judgment,k.judgment);assert.deepEqual(a.routes,b.full.interpretation.routes);assert.deepEqual(a.conditions,b.full.interpretation.conditions);assert.deepEqual(a.objectives,b.full.interpretation.objectives);
 assert.equal(a.full,null);assert.ok(JSON.stringify(a).length<JSON.stringify(b).length);
 const ids=new Set(a.routes.map(r=>r.id)),rules=new Set(a.auxiliary.shinsal.rules.map(r=>r.key));
 assert.ok(a.conditions.every(c=>ids.has(c.routeId)));assert.ok(a.auxiliary.shinsal.observations.every(o=>rules.has(o.ruleKey)));
 assert.deepEqual(a.priority,b.priority);assert.equal(a.temporal,null);
});
test('temporal packet preserves native judgment and projected star rule closure',()=>{
 const args={...input,gender:'남',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}};
 const a=analyzeInterpretationSynthesisService(args),t=analyzeAuxiliaryTemporal({...args,policy:AUXILIARY_TEMPORAL_VERSION});
 assert.deepEqual(a.judgment,t.natal.judgment);assert.deepEqual(a.temporal.starGroups,t.starGroups);assert.deepEqual(a.temporal.arrivalRoles,t.arrivalRoles);
 const keys=new Set(a.auxiliary.shinsal.rules.map(r=>r.key));assert.ok(a.temporal.starGroups.every(g=>g.ruleKeys.every(k=>keys.has(k))));
 assert.equal(a.temporal.actualImpact,null);
});
test('partial/provisional inputs and invalid detail remain gated',()=>{
 for(const extra of [{birth:{y:2000,m:2,d:9}},{birthBasis:'provisional-chart'}]){const a=analyzeInterpretationSynthesisService({...input,...extra,detail:'full'});assert.equal(a.status,'restricted');assert.equal(a.full,null);assert.equal(a.domains,null);assert.equal(a.auxiliary,null);}
 assert.throws(()=>analyzeInterpretationSynthesisService({...input,detail:'unknown'}));
});
