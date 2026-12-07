import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeHourThemeExploration,HOUR_THEME_EXPLORATION_VERSION} from 'saju-kit/hour-exploration';
const input={birth:{y:2000,m:2,d:9},policy:HOUR_THEME_EXPLORATION_VERSION};
test('zero-functional-question smoke date has separate theme questions',()=>{
 const a=analyzeHourThemeExploration(input);
 assert.equal(a.candidates.length,12);
 assert.ok(a.questions.length>0);
 assert.equal(a.selectedCandidateId,null);
 assert.ok(a.questions.every(q=>q.structuralCoverage.present>0&&q.structuralCoverage.notPresent>0));
 const q=a.questions[0];
 const b=analyzeHourThemeExploration({...input,answers:[{questionId:q.id,answerId:'interested'}]});
 assert.ok(b.candidates.some(c=>c.interestedThemeMatches.includes(q.themeId)));
 assert.ok(b.candidates.some(c=>!c.interestedThemeMatches.includes(q.themeId)));
 assert.equal(b.birthTimeVerified,false);
});
test('unsupported clock does not generate questions or candidates',()=>{
 const a=analyzeHourThemeExploration({...input,birth:{y:1955,m:7,d:1}});
 assert.deepEqual(a.questions,[]);assert.deepEqual(a.candidates,[]);
});
