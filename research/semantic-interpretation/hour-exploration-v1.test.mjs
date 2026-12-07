import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeHourExploration,HOUR_EXPLORATION_VERSION} from 'saju-kit/hour-exploration';
const input={birth:{y:2000,m:2,d:9},policy:HOUR_EXPLORATION_VERSION,maxQuestions:4};
test('public exploration preserves hypothetical scope and deterministic questions',()=>{
 const a=analyzeHourExploration(input);
 assert.equal(a.candidates.length,12);
 assert.equal(a.calendarCoverage.excludedMinutes,60);
 assert.equal(a.fit.selectedCandidateId,null);
 assert.ok(a.candidates.every(c=>c.hypothetical&&!c.birthTimeVerified&&c.comparisonStatus==='not-evaluated'));
 const answers=a.questionnaire.questions.map(q=>({questionId:q.id,answerId:'ease'}));
 const b=analyzeHourExploration({...input,answers});
 assert.deepEqual(a.questionnaire,b.questionnaire);
 assert.equal(b.fit.selectedCandidateId,null);
 assert.deepEqual(b.nextQuestionIds,[]);
 assert.ok(b.candidates.every(c=>c.fit.evidence.length===answers.length));
});
test('unavailable clock retains exclusions without a candidate',()=>{
 const a=analyzeHourExploration({...input,birth:{y:1955,m:7,d:1}});
 assert.equal(a.status,'unavailable');assert.deepEqual(a.candidates,[]);assert.equal(a.calendarCoverage.excludedMinutes,1440);
});
