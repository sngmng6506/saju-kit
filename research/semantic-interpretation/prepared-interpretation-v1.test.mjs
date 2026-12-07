import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareInterpretation,PREPARED_INTERPRETATION_VERSION,analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,focusedExplanationTopics} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:PREPARED_INTERPRETATION_VERSION};
const direct=(i,topics)=>analyzeFocusedExplanation({...i,topics,policy:FOCUSED_EXPLANATION_VERSION});
test('prepared results equal direct API for each natal topic and combinations',()=>{
 const h=prepareInterpretation(input);
 for(const topics of [...focusedExplanationTopics.filter(x=>x!=='temporal').map(x=>[x]),['wealth','career'],['overview','methods','shinsal']]){
  assert.deepEqual(h.explain(topics),direct(input,topics));
 }
 assert.deepEqual(h.explain(),direct(input,['overview']));
 h.dispose();
});
test('caller input and result mutations cannot change later replies',()=>{
 const i=structuredClone(input),h=prepareInterpretation(i),first=h.explain(['wealth']);
 i.birth.y=1999;first.core.judgment={};first.pillars.day=null;first.topics.push('career');
 assert.deepEqual(h.explain(['wealth']),direct(input,['wealth']));
 const other=prepareInterpretation({...input,birth:{y:2001,m:4,d:15,hh:14,mm:0}});
 assert.notDeepEqual(other.explain().pillars,h.explain().pillars);
 other.dispose();assert.equal(h.disposed,false);h.dispose();
});
test('disposal, policy and topic validation',()=>{
 const h=prepareInterpretation(input);
 assert.throws(()=>JSON.stringify(h));assert.throws(()=>h.explain(['temporal']));
 for(const topics of [[],['wealth','wealth'],['unknown'],null])assert.throws(()=>h.explain(topics));
 h.dispose();h.dispose();assert.equal(h.disposed,true);assert.throws(()=>h.explain());
 assert.throws(()=>prepareInterpretation({...input,policy:'wrong'}));
 assert.throws(()=>prepareInterpretation({...input,topics:['wealth']}));
});
test('fixed temporal snapshot and restricted inputs preserve direct results',()=>{
 for(const i of [{...input,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'},{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){
  const h=prepareInterpretation(i),topics=i.target?['temporal','shinsal','lifeStages']:['overview','wealth'];
  assert.deepEqual(h.explain(topics),direct(i,topics));assert.equal(h.hasTarget,!!i.target);h.dispose();
 }
});
