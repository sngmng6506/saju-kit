import test from 'node:test';
import assert from 'node:assert/strict';
import {createExplanationSession,EXPLANATION_SESSION_VERSION} from 'saju-kit/service';
import {explainQuestion} from './v25-service-example.mjs';
const make=()=>createExplanationSession({birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:EXPLANATION_SESSION_VERSION});
const complete=({contract,coverage})=>({claims:coverage.groups.filter(g=>g.level==='required').map(g=>({kind:contract.references.find(r=>r.id===g.evidenceIds[0]).kind,text:'synthetic reference-only claim',evidenceIds:[g.evidenceIds[0]]})),limitationsAcknowledged:true});
test('complete first response calls model once and still needs semantic review',async()=>{
 const s=make();try{const a=await explainQuestion(s,'재물과 용신',complete);assert.equal(a.status,'ready-for-semantic-review');assert.equal(a.calls,1);assert.equal(a.requiresSemanticReview,true);}finally{s.dispose();}
});
test('repair is bounded and uses unchanged contract',async()=>{
 const s=make();let first;try{const a=await explainQuestion(s,'재물과 용신',input=>{if(!input.repair){first=structuredClone(input.contract);input.contract.references.length=0;return null;}assert.deepEqual(input.contract,first);assert.equal(input.repair.mode,'regenerate');return complete(input);});assert.equal(a.status,'ready-for-semantic-review');assert.equal(a.calls,2);const b=await explainQuestion(s,'재물',()=>null);assert.equal(b.status,'incomplete');assert.equal(b.calls,2);assert.equal(Object.hasOwn(b,'response'),false);}finally{s.dispose();}
});
test('ambiguous route makes no model call',async()=>{
 const s=make();try{const a=await explainQuestion(s,'그건 어때?',()=>assert.fail('unexpected call'));assert.equal(a.status,'needs-review');assert.equal(a.calls,0);}finally{s.dispose();}
});
test('superseded asynchronous response is discarded and newer turn survives',async()=>{
 const s=make();try{let newer;const a=await explainQuestion(s,'재물',input=>{newer=s.ask('직업');return complete(input);});assert.equal(a.status,'superseded');assert.equal(a.calls,1);assert.equal(s.finish(newer.turn),true);}finally{s.dispose();}
});
test('transport failure propagates and subsequent questions work',async()=>{
 const s=make();try{await assert.rejects(explainQuestion(s,'재물',()=>{throw Error('transport');}),/transport/);assert.equal((await explainQuestion(s,'직업',complete)).status,'ready-for-semantic-review');}finally{s.dispose();}
});
