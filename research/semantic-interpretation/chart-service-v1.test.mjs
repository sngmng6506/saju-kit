import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartService,CHART_SERVICE_VERSION} from '../../src/features/service/chart-service-v1.js';
import {analyzeKnowledge,CHART_KNOWLEDGE_VERSION} from 'saju-kit/knowledge';
import {analyzeEducation,CHART_CONCEPTS_VERSION} from 'saju-kit/education';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION};
test('structure only does not produce judgment and does not echo birth data',()=>{
 const r=analyzeChartService({...input,include:['structure']});
 assert.equal(r.judgmentStatus,null);assert.deepEqual(Object.keys(r.modules),['structure']);
 assert.equal('birth' in r,false);assert.equal(r.completeHour,true);
});
test('shared service outputs match existing APIs and filtering does not mutate profile',()=>{
 const r=analyzeChartService({...input,include:['structure','profile','knowledge','education'],detail:'full',domains:['career'],conceptIds:['pattern']});
 const k=analyzeKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION,detail:'full',domains:['career']});
 const e=analyzeEducation({...input,policy:CHART_CONCEPTS_VERSION,conceptIds:['pattern']});
 assert.deepEqual(r.modules.knowledge,k);assert.deepEqual(r.modules.education,e);
 assert.ok(r.modules.profile.domains.length>=r.modules.knowledge.result.profile.domains.length);
});
test('invalid modules fail and unknown hour remains partial',()=>{
 assert.throws(()=>analyzeChartService({...input,include:['unknown']}));
 assert.throws(()=>analyzeChartService({...input,include:['profile','profile']}));
 const r=analyzeChartService({...input,birth:{y:2000,m:2,d:9},include:['structure','profile']});
 assert.equal(r.completeHour,false);assert.equal(r.modules.profile.status,'restricted');
});
