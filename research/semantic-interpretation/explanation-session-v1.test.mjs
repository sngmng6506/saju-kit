import test from 'node:test';
import assert from 'node:assert/strict';
import {createExplanationSession,EXPLANATION_SESSION_VERSION} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:EXPLANATION_SESSION_VERSION};
const response=c=>({claims:[{kind:'limitation',text:'조건부 해석입니다.',evidenceIds:[c.references.find(r=>r.kind==='limitation').id]}],limitationsAcknowledged:true});
test('multiple topics preserve native core and invalidate previous turn',()=>{
 const s=createExplanationSession(input),a=s.ask('재물'),b=s.ask('직업');
 assert.equal(a.status,'ready');assert.equal(b.status,'ready');assert.deepEqual(a.contract.packet.core,b.contract.packet.core);
 assert.deepEqual(a.contract.packet.topics,['wealth']);assert.deepEqual(b.contract.packet.topics,['career']);
 assert.equal(s.validate(a.turn,response(a.contract)).valid,false);assert.equal(s.validate(b.turn,response(b.contract)).valid,true);
 assert.equal(s.finish(a.turn),false);assert.equal(s.finish(b.turn),true);assert.equal(s.validate(b.turn,response(b.contract)).valid,false);s.dispose();
});
test('foreign turn and mutated returned contract cannot change trusted validation',()=>{
 const s=createExplanationSession(input),t=createExplanationSession({...input,birth:{y:2001,m:4,d:15,hh:14,mm:0}}),a=s.ask('재물'),b=t.ask('재물');
 assert.equal(s.validate(b.turn,response(b.contract)).valid,false);assert.equal(s.validate({...a.turn},response(a.contract)).valid,false);
 a.contract.references.push({id:'forged',kind:'limitation',path:['status']});
 assert.equal(s.validate(a.turn,{claims:[{kind:'limitation',text:'x',evidenceIds:['forged']}],limitationsAcknowledged:true}).valid,false);
 s.dispose();t.dispose();
});
test('ambiguous questions do not inherit topics; target must be explicitly selected',()=>{
 const s=createExplanationSession(input),a=s.ask('재물'),b=s.ask('그건 어때?');
 assert.equal(b.status,'needs-review');assert.equal(b.contract,null);assert.equal(s.validate(a.turn,response(a.contract)).valid,false);
 assert.equal(s.ask('내년 직업운').status,'needs-review');assert.throws(()=>s.select(['temporal']));
 assert.deepEqual(s.select(['career']).contract.packet.topics,['career']);s.dispose();
});
test('fixed target and disposal boundaries',()=>{
 const s=createExplanationSession({...input,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'});
 assert.equal(s.ask('올해 직업운').status,'needs-review');const a=s.select(['career','temporal']);assert.equal(a.status,'ready');assert.ok(a.contract.packet.temporal);
 assert.throws(()=>JSON.stringify(s));s.dispose();s.dispose();assert.equal(s.disposed,true);assert.throws(()=>s.ask('재물'));assert.throws(()=>s.validate(a.turn,response(a.contract)));assert.throws(()=>s.selectStemReading(),{code:'explanation-session-disposed'});
});
