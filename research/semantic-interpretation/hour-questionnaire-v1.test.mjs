import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHourQuestionnaire,HOUR_QUESTIONNAIRE_VERSION} from '../../src/features/hour-exploration/hour-questionnaire-v1.js';
const contrast=(id,groups)=>({id,questionnaireTopicEligible:true,knownCandidates:4,values:groups.map((candidateIds,i)=>({value:i,candidateIds}))});
const c={candidates:['a','b','c','d'].map(id=>({id})),contrasts:[
 contrast('topic.disposition.expression',[['a','b'],['c','d']]),
 contrast('topic.disposition.autonomy-and-coordination',[['a','b'],['c','d']]),
 contrast('topic.learning.knowledge-and-support',[['a','c'],['b','d']]),
 contrast('hour.tenGod',[['a'],['b'],['c'],['d']])
]};
test('greedy questions cover new pairs rather than repeating identical partitions',()=>{
 const a=projectHourQuestionnaire(c);
 assert.equal(a.version,HOUR_QUESTIONNAIRE_VERSION);
 assert.equal(a.questions.length,2);
 assert.equal(a.coverage.separatedPairs,6);
 assert.equal(a.coverage.totalPairs,6);
 assert.deepEqual(a.questions.map(q=>q.structuralCoverage.marginalPairs),[4,2]);
 assert.ok(a.questions.every(q=>q.options.some(o=>o.id==='unknown')));
 assert.equal(a.birthTimeVerified,false);
});
test('limit, no contrasts and invalid limits are explicit',()=>{
 assert.equal(projectHourQuestionnaire(c,{maxQuestions:1}).questions.length,1);
 assert.equal(projectHourQuestionnaire({...c,contrasts:[]}).status,'insufficient-contrasts');
 assert.throws(()=>projectHourQuestionnaire(c,{maxQuestions:0}));
});
