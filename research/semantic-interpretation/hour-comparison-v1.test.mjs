import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeHourComparison,compareCandidateFeatures,HOUR_COMPARISON_VERSION} from '../../src/features/hour-exploration/hour-comparison-v1.js';
const row=(id,a,b,c)=>({id,features:{same:{value:a,kind:'literal',basis:'fixture'},topic:{value:b,kind:'symbolic-topic',basis:'fixture'},unknown:{value:c,kind:'conditional',basis:'fixture'}}});
test('common, contrast and unresolved features are separated; pair count exact',()=>{
 const r=compareCandidateFeatures([row('a','x','support',null),row('b','x','pressure','wood'),row('c','x','support',null)]);
 assert.equal(r.common[0].id,'same');
 assert.equal(r.contrasts[0].id,'topic');
 assert.equal(r.contrasts[0].distinguishablePairs,2);
 assert.equal(r.contrasts[0].questionnaireTopicEligible,true);
 assert.equal(r.insufficient[0].id,'unknown');
 assert.deepEqual(r.insufficient[0].unknownCandidateIds,['a','c']);
});
test('ordinary day compares all 12 hypothetical charts with explicit coverage',()=>{
 const a=analyzeHourComparison({birth:{y:2000,m:2,d:9},policy:HOUR_COMPARISON_VERSION});
 assert.equal(a.candidates.length,12);
 assert.equal(a.excludedMinutes,60);
 assert.ok(a.candidates.every(c=>c.hypothetical&&!c.birthTimeVerified&&c.features['hour.tenGod'].value));
 assert.ok(a.contrasts.some(r=>r.id==='hour.tenGod'));
 assert.ok(a.questionnaireTopics.every(id=>id.startsWith('topic.')));
 for(const r of [...a.common,...a.contrasts,...a.insufficient]){
  const ids=[...r.values.flatMap(g=>g.candidateIds),...r.unknownCandidateIds];
  assert.equal(ids.length,12);assert.equal(new Set(ids).size,12);
 }
});
test('unavailable clock yields no candidate or survey ranking',()=>{
 const a=analyzeHourComparison({birth:{y:1955,m:7,d:1},policy:HOUR_COMPARISON_VERSION});
 assert.deepEqual(a.candidates,[]);assert.deepEqual(a.contrasts,[]);assert.deepEqual(a.questionnaireTopics,[]);
});
