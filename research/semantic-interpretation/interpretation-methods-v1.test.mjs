import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretationMethods,INTERPRETATION_METHODS_VERSION} from '../../src/features/interpretation/interpretation-methods-v1.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'};
test('optional method capture preserves all default V12 outputs',()=>{
 const args={...input,policy:CHART_KNOWLEDGE_VERSION},a=buildChartKnowledge(args),b=buildChartKnowledge(args,{captureMethods:true});
 assert.deepEqual(a.knowledge,b.knowledge);assert.deepEqual(a.saju,b.saju);assert.equal(Object.hasOwn(a,'methodEvidence'),false);assert.ok(b.methodEvidence);
 const r=analyzeInterpretationMethods({...input,policy:INTERPRETATION_METHODS_VERSION});assert.deepEqual(r.judgment,a.knowledge.judgment);assert.ok(r.methodReview);assert.equal(r.methodReview.selectionGate.selectedElement,null);assert.equal(r.methodReview.methodOrder,null);
});
test('five method inventory retains exact climate stems and all native scenarios',()=>{
 const b=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true}),v=b.methodEvidence.selectionReview.conditionalInterpretation;
 const r=analyzeInterpretationMethods({...input,policy:INTERPRETATION_METHODS_VERSION}).methodReview;
 assert.deepEqual(r.methods,v.methods);assert.deepEqual(r.strengthComparison,v.strengthComparison);assert.equal(r.inventory.length,5);assert.equal(r.scenarios.length,v.scenarios.length);
 for(let i=0;i<r.scenarios.length;i++){const q=r.scenarios[i],n=v.scenarios[i];assert.equal(q.candidateId,n.candidateId);assert.deepEqual(q.reviewDependencies,n.reviewDependencies);assert.deepEqual(q.elements.map(e=>e.contexts),n.elements.map(e=>e.contexts));assert.ok(q.elements.every(e=>e.actualInterference===null));}
 assert.deepEqual(r.nativePreference,b.knowledge.judgment.useful);
});
test('partial and provisional charts do not promote method priorities',()=>{
 for(const extra of [{birth:{y:2000,m:2,d:9}},{birthBasis:'provisional-chart'}]){const a=analyzeInterpretationMethods({...input,...extra,policy:INTERPRETATION_METHODS_VERSION});assert.equal(a.status,'restricted');assert.equal(a.methodReview,null);}
});
