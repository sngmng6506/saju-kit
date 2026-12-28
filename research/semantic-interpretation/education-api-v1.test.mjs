import test from 'node:test';
import assert from 'node:assert/strict';
import {getLearningPath,analyzeEducation,CHART_CONCEPTS_VERSION} from 'saju-kit/education';
test('learning path orders all prerequisites before each concept',()=>{
 const path=getLearningPath('useful-god');
 assert.equal(path.at(-1).id,'useful-god');
 const seen=new Set();
 for(const c of path){assert.ok(c.prerequisites.every(id=>seen.has(id)));assert.ok(!seen.has(c.id));seen.add(c.id);}
 assert.throws(()=>getLearningPath('bad'));
});
test('selected education concepts retain request order and actual examples',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_CONCEPTS_VERSION};
 const a=analyzeEducation({...input,conceptIds:['month-command','day-master','rooting']});
 assert.deepEqual(a.concepts.map(c=>c.id),['month-command','day-master','rooting']);
 assert.ok(a.concepts[0].examples.length);assert.equal(a.empiricallyValidated,false);
 assert.throws(()=>analyzeEducation({...input,conceptIds:['bad']}));
});

import {analyzeKnowledge,CHART_KNOWLEDGE_VERSION} from 'saju-kit/knowledge';
import {analyzeChartService,CHART_SERVICE_VERSION} from 'saju-kit/service';
test('sparse selection arrays are rejected rather than projecting null concepts or domains',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'};
 assert.throws(()=>analyzeEducation({...input,policy:CHART_CONCEPTS_VERSION,conceptIds:Array(1)}),{name:'SajuError',code:'concept-id'});
 assert.throws(()=>analyzeKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION,domains:Array(1)}),{name:'SajuError',code:'knowledge-domains'});
 assert.throws(()=>analyzeChartService({...input,policy:CHART_SERVICE_VERSION,include:['detailEducation'],detailConceptIds:Array(1)}),{name:'SajuError',code:'detail-concept-id'});
});
