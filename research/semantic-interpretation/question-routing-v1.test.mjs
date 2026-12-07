import test from 'node:test';
import assert from 'node:assert/strict';
import {routeExplanationQuestion,QUESTION_ROUTING_VERSION,focusedExplanationTopics} from 'saju-kit/service';
const route=(question,extra={})=>routeExplanationQuestion({question,policy:QUESTION_ROUTING_VERSION,...extra});
test('explicit multilingual and compound questions route deterministically',()=>{
 for(const [question,expected] of [
 ['재물과 직업에 대해 설명해줘',['wealth','career']],
 ['내 용신과 격국이 궁금해',['pattern','useful']],
 ['仕事と恋愛について知りたい',['career','relationships']],
 ['Explain my wealth and career',['wealth','career']],
 ['十二運星と神殺',['shinsal','lifeStages']],
 ['성격과 파격을 설명해줘',['pattern']],
 ['Explain my temperament and learning',['disposition','learning']]
 ]){const x=route(question);assert.equal(x.status,'suggested',question);assert.deepEqual(x.topics,expected,question);assert.equal(x.selectionAuthority,false);assert.ok(x.topics.every(t=>focusedExplanationTopics.includes(t)));assert.deepEqual(route(question),x);}
});
test('ambiguous, negated, pair and unsupported requests abstain',()=>{
 for(const [question,status] of [['어때?','clarification-required'],['재물 말고 직업','clarification-required'],['둘의 궁합','requires-pair'],['今年の金運ではなく仕事','clarification-required'],['Give me a stock pick','outside-scope'],['What about that one?','clarification-required'],['workshop','clarification-required']]){
 const x=route(question);assert.equal(x.status,status,question);assert.deepEqual(x.topics,[]);}
});
test('temporal requests require explicit caller confirmation even with snapshot',()=>{
 for(const question of ['내년 재물운','今年の仕事運','next year career','2027년 직업']){
 const a=route(question),b=route(question,{hasTarget:true});assert.equal(a.status,'target-confirmation-required');assert.equal(b.status,a.status);assert.equal(a.requiresTarget,true);assert.equal(b.requiresTarget,false);assert.deepEqual(a.topics,[]);assert.deepEqual(b.topics,[]);}
});
test('reject malformed inputs, constrain language and avoid raw question echo',()=>{
 for(const input of [{question:''},{question:'x'.repeat(2001)},{question:7},{question:'career',language:'xx'},{question:'career',hasTarget:'yes'}])assert.throws(()=>routeExplanationQuestion({...input,policy:QUESTION_ROUTING_VERSION}));
 assert.equal(route('career',{language:'ko'}).status,'clarification-required');
 const q='Explain wealth please';assert.ok(!JSON.stringify(route(q)).includes(q));
});
