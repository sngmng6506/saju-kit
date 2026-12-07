import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,focusedExplanationTopics,analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from 'saju-kit/service';
const birth={y:2000,m:2,d:9,hh:12,mm:0},input={birth,birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION};
const original=i=>analyzeInterpretationSynthesisService({...i,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
test('every topic preserves all core evidence',()=>{
 const p=original(input);
 for(const topic of focusedExplanationTopics.filter(t=>t!=='temporal')){
  const a=analyzeFocusedExplanation({...input,topics:[topic]});
  for(const [k,v] of Object.entries(a.core))assert.deepEqual(v,p[k],topic+':'+k);
  assert.equal(a.selectionAuthority,false);assert.equal(a.actualOutcome,null);
  if(p.methodReview){assert.deepEqual(a.methods.selectionGate,p.methodReview.selectionGate);assert.equal(a.methods.scenarios.length,p.methodReview.scenarios.length);
   for(let i=0;i<a.methods.scenarios.length;i++){const x=a.methods.scenarios[i],y=p.methodReview.scenarios[i];assert.deepEqual(x.reviewDependencies,y.reviewDependencies);assert.deepEqual(x.possibleSupplyContacts,y.possibleSupplyContacts);for(const row of y.elements.filter(e=>e.contexts.length||e.patternAdverseRouteIds.length||e.patternSupportRouteIds.length||e.reviewRequired||e.nativePreferenceMatch))assert.ok(x.elements.some(r=>r.element===row.element));}}
 }
});
test('domain and auxiliary opt-in, summary reduction and detached output',()=>{
 const p=original(input),a=analyzeFocusedExplanation({...input,topics:['wealth']});
 assert.deepEqual(a.domains.selected.wealth,p.domains.domains.wealth);
 assert.deepEqual(Object.keys(a.domains.selected),['wealth']);assert.equal(a.auxiliary,null);
 const b=analyzeFocusedExplanation({...input,topics:['shinsal','lifeStages','kinship','methods']});
 assert.deepEqual(b.auxiliary.shinsal,p.auxiliary.shinsal);assert.deepEqual(b.auxiliary.lifeStages,p.auxiliary.lifeStages);assert.deepEqual(b.auxiliary.kinship,p.auxiliary.kinship);assert.deepEqual(b.methods.inventory,p.methodReview.inventory);
 assert.ok(JSON.stringify(a).length<JSON.stringify(p).length);
});
test('temporal core and requested dictionaries retained',()=>{
 const i={...input,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남',topics:['temporal','shinsal','lifeStages']};
 const p=original(i),a=analyzeFocusedExplanation(i);
 assert.deepEqual(a.temporal.knowledge,p.temporal.knowledge);assert.deepEqual(a.temporal.arrivalRoles,p.temporal.arrivalRoles);
 assert.deepEqual(a.temporal.starGroups,p.temporal.starGroups);assert.deepEqual(a.temporal.stageCells,p.temporal.stageCells);
 const keys=new Set(a.auxiliary.shinsal.rules.map(r=>r.key));assert.ok(a.temporal.starGroups.every(g=>g.ruleKeys.every(k=>keys.has(k))));
});
test('restricted charts and invalid topics',()=>{
 for(const i of [{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){const a=analyzeFocusedExplanation({...i,topics:['overview','wealth','shinsal']});assert.equal(a.status,'restricted');assert.equal(a.domains,null);assert.equal(a.auxiliary,null);assert.equal(a.methods,null);}
 for(const topics of [[],['unknown'],['wealth','wealth'],['temporal']])assert.throws(()=>analyzeFocusedExplanation({...input,topics}));
});
