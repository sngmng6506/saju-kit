import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartService,CHART_SERVICE_VERSION} from '../../src/features/service/chart-service-v1.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:['explanation','knowledge'],detail:'full'};
test('domain explanation retains common judgment and exact native witness references',()=>{
 const a=analyzeChartService({...input,topic:'wealth'}).modules;
 assert.equal(a.explanation.topic,'wealth');
 assert.deepEqual(a.explanation.common.structure,a.knowledge.result.profile.structure);
 assert.equal(a.explanation.topicData.domain?.label,'재물·자원');
 for(const w of a.explanation.topicData.witnesses)assert.ok(a.knowledge.result.mechanismKnowledge.witnesses.some(x=>x.candidateId===w.candidateId&&x.ruleId===w.ruleId&&x.witnessId===w.witnessId));
 assert.equal(a.explanation.actualOutcome,null);
});
test('temporal filtering and restricted scope do not invent judgments',()=>{
 const a=analyzeChartService({...input,topic:'career',target:{y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'}).modules.explanation;
 assert.ok(a.temporal);assert.ok(Object.keys(a.temporal.domains).every(id=>id==='career'));
 const b=analyzeChartService({...input,birth:{y:2000,m:2,d:9},topic:'wealth'}).modules.explanation;
 assert.equal(b.scope,'restricted');assert.equal(b.common,null);assert.equal(b.topicData,null);
 assert.throws(()=>analyzeChartService({...input,topic:'unknown'}));
});
