import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartConcepts,CHART_CONCEPTS_VERSION} from '../../src/features/education/chart-concepts-v1.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_CONCEPTS_VERSION};
test('all concepts link real chart examples without promoting observation to effect',()=>{
 const a=analyzeChartConcepts(input),m=new Map(a.concepts.map(c=>[c.id,c]));
 assert.equal(m.size,25);
 assert.equal(m.get('day-master').examples[0].data.stem,m.get('pillars').examples[0].data.day[0]);
 assert.ok(m.get('hidden-stems').examples.length>=4);
 assert.ok(m.get('projection').examples.every(e=>e.data.visible.match==='exact-stem'));
 assert.ok(m.get('rooting').examples.every(e=>e.data.effectiveStrength===null));
 assert.ok(m.get('mechanism').examples.every(e=>e.kind==='conditional-judgment'));
});
test('partial and provisional charts retain only descriptive examples',()=>{
 for(const req of [{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){
  const a=analyzeChartConcepts(req);
  assert.ok(a.concepts.flatMap(c=>c.examples).every(e=>e.kind==='observation'));
  assert.equal(a.concepts.find(c=>c.id==='pattern').exampleStatus,'restricted');
 }
});
