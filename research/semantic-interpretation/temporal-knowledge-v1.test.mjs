import test from 'node:test';
import assert from 'node:assert/strict';
import {projectTemporalKnowledge} from '../../src/features/interpretation/temporal-knowledge-v1.js';
import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const route=(layers)=>({candidateId:'a',ruleId:'food-wealth',witnessId:layers.join(':'),kind:'support',requiredTransitLayers:layers,novelty:'additional-binding',effective:null});
const result={status:'diagnostic',temporal:{status:'diagnostic',daeun:{status:'unavailable',reason:'gender-required'},arrivals:[{layer:'seun',pillar:'丙午',arrivals:[{stem:'병',tenGod:'식신',stance:'favorable-element-match',effective:null}]}],mechanismChanges:[{layer:'seun',changes:[{ruleId:'food-wealth',status:'mixed-review',signals:[{direction:'injury-candidate',effective:null}]}]}],newRoutes:[route(['seun']),route(['seun','wolun'])],specialFormation:[],domains:{wealth:{layers:[{layer:'seun',status:'mixed-review'}],jointRoutes:[],actualOutcome:null}}}};
test('temporal knowledge distinguishes single and joint routes and preserves mixed changes',()=>{
 const a=projectTemporalKnowledge(result);
 assert.equal(a.layers.length,1);
 assert.equal(a.layers[0].newRoutes.length,1);
 assert.equal(a.jointRoutes.length,1);
 assert.equal(a.layers[0].newRoutes[0].knowledge.label,'식신생재');
 assert.equal(a.layers[0].existingChanges[0].meaning,'지원과 방해가 동시에 검토됨');
 assert.equal(a.layers[0].arrivals[0].knowledge.tenGod,'식신');
 assert.equal(a.actualImpact,null);
 assert.equal(a.daeun.status,'unavailable');
});
test('partial and unavailable time scope cannot expose directions',()=>{
 for(const status of ['partial','unavailable']){
  const a=projectTemporalKnowledge({...result,status});
  assert.deepEqual(a.layers,[]);assert.deepEqual(a.jointRoutes,[]);assert.deepEqual(a.domains,{});
 }
});
test('calendar request supports optional temporal knowledge',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_KNOWLEDGE_VERSION};
 const natal=analyzeChartKnowledge(input);
 assert.equal(natal.temporalKnowledge,null);
 const temporal=analyzeChartKnowledge({...input,target:{y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'});
 assert.deepEqual(temporal.judgment,natal.judgment);
 assert.equal(temporal.temporalKnowledge.actualImpact,null);
 assert.ok(temporal.temporalKnowledge.layers.some(l=>l.layer==='seun'));
});
