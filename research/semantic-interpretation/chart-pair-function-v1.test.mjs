import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartPairFunction,CHART_PAIR_FUNCTION_VERSION} from '../../src/features/compatibility/chart-pair-function-v1.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const left={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'},right={birth:{y:1995,m:11,d:17,hh:16,mm:0},birthBasis:'verified-chart'};
const run=(l=left,r=right)=>analyzeChartPairFunction({left:l,right:r,policy:CHART_PAIR_FUNCTION_VERSION});
test('own profiles and element directions remain identical to independent judgments',()=>{
 const a=run(),edges=new Set(a.network.crossEdges.map(e=>e.id));
 for(const [side,input] of Object.entries({left,right})){
  const k=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION}).knowledge,f=a.functional[side];
  assert.deepEqual(f.profile,k.profile);
  assert.deepEqual(f.elementMatches.map(e=>({element:e.element,directions:e.directions})),k.usefulRoleKnowledge.elements.map(e=>({element:e.element,directions:e.directions})));
  for(const e of f.elementMatches)assert.deepEqual(e.otherActorIds,a.actors.filter(x=>x.side!==side&&x.element===e.element).map(x=>x.id));
  assert.deepEqual(f.unresolvedRoleIds,[]);
  for(const r of f.roleInteractions){assert.ok(a.actors.some(x=>x.id===r.actorId&&x.side===side));assert.ok(r.relations.every(z=>z.edgeIds.every(id=>edges.has(id))&&z.effective===null));}
 }
});
test('swapping preserves own profile and other chart element matching',()=>{
 const a=run(),b=run(right,left);assert.deepEqual(a.functional.left.profile,b.functional.right.profile);
 assert.deepEqual(a.functional.left.elementMatches.map(e=>e.otherActorIds.length),b.functional.right.elementMatches.map(e=>e.otherActorIds.length));
});
test('partial judgment withheld independently and provisional pair restricted',()=>{
 const a=run({...left,birth:{y:2000,m:2,d:9}});assert.equal(a.functional.left.scope,'restricted');assert.deepEqual(a.functional.left.elementMatches,[]);
 assert.ok(a.functional.right.elementMatches.length);assert.equal(run({...left,birthBasis:'provisional-chart'}).functional,null);
});
