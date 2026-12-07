import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTemporalJudgment,TEMPORAL_JUDGMENT_VERSION} from './traditional-judgment-v11-6.mjs';
import {analyzeTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../../src/features/transit/temporal-context.js';
import {projectTemporalDomains} from './temporal-domain-summary-v1.mjs';

const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남',target:{y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},policy:TEMPORAL_JUDGMENT_VERSION};
test('full temporal judgment preserves native calendar, pairs and layer identity',()=>{
 const before=JSON.stringify(input);
 const r=analyzeTemporalJudgment(input), native=analyzeTemporalContext({...input,policy:TEMPORAL_CONTEXT_VERSION});
 assert.equal(JSON.stringify(input),before);
 assert.equal(r.status,'diagnostic');
 assert.deepEqual(r.temporal.calendar,native.calendar);
 assert.deepEqual(r.temporal.pairs,native.observations.pairs);
 assert.deepEqual(r.temporal.groups,native.observations.groups);
 assert.deepEqual(r.temporal.arrivals.map(x=>x.layer),native.observations.layers.map(x=>x.id));
 assert.equal(r.temporal.actualImpact,null);
 assert.equal(r.empiricallyValidated,false);
 assert.deepEqual(analyzeTemporalJudgment(input),r);
});
test('partial and provisional charts withhold temporal interpretations',()=>{
 for(const req of [{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){
  const r=analyzeTemporalJudgment(req);
  assert.ok(['partial','unavailable'].includes(r.status));
  for(const key of ['arrivals','interactions','mechanismChanges','newRoutes','specialFormation'])assert.deepEqual(r.temporal[key],[]);
  assert.deepEqual(r.temporal.domains,{});
 }
 assert.throws(()=>analyzeTemporalJudgment({...input,policy:'wrong'}));
});
test('domain summary separates joint routes, opposing evidence and unmapped rules',()=>{
 const natal={domains:{wealth:{scope:'ordinary-pattern-hypothesis',themes:[{role:'wealth'}]}}};
 const route=(id,kind,layers,ruleId='food-wealth')=>({candidateId:'p',witnessId:id,ruleId,kind,novelty:'new-rule-type',requiredTransitLayers:layers});
 const req={arrivals:[{layer:'daeun'},{layer:'seun'}],mechanismChanges:[{layer:'seun',changes:[{candidateId:'p',ruleId:'wealth-peer',witnessId:'d',domains:['wealth'],status:'pressure-review'}]}],newRoutes:[route('s','support',['seun']),route('j','rescue',['daeun','seun']),route('u','support',['daeun'],'unknown')],specialFormation:[]};
 const before=JSON.stringify(req),d=projectTemporalDomains(natal,req).wealth;
 assert.equal(d.layers[0].status,'context-review');
 assert.equal(d.layers[1].status,'mixed-review');
 assert.deepEqual(d.layers[1].newRoutes.map(r=>r.witnessId),['s']);
 assert.deepEqual(d.jointRoutes.map(r=>r.witnessId),['j']);
 assert.equal(d.actualOutcome,null);
 assert.equal(JSON.stringify(req),before);
});
