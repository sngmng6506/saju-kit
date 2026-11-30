import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewSourceObservationBindings as review} from './source-observation-binding.mjs';
const sourceId='ditiansui-chanwei-original-note-literal-v2';
const kind='shared-participant-competition-observed';
const fixture=(state='supported',value=false,status='diagnostic')=>{
 const candidateId='year:day',decisionAuthority=false;
 const clause={id:JSON.stringify([candidateId,sourceId,'literal-quality']),candidateId,sourceId,kind:'literal-quality',observations:{solitaryPair:value,seasonMatch:true},decisionAuthority};
 const fact={id:JSON.stringify([candidateId,kind,candidateId]),candidateId,kind,subject:candidateId,state,owner:'competition',ref:candidateId,evidenceKind:'natal-structural-observation',decisionAuthority,effective:null};
 return {contract:{status,decisionAuthority,reviews:[{candidateId,clauses:[clause],decisionAuthority}]},natalEvidence:{status,decisionAuthority,reviews:[{candidateId,facts:[fact],decisionAuthority}]}};
};
for(const [state,value,status] of [['supported',false,'diagnostic'],['opposed',true,'diagnostic'],['unresolved',null,'partial'],['supported',false,'partial']])test('consistent '+state+' '+status,()=>{
 const r=review(fixture(state,value,status));
 assert.equal(r.status,status);
 assert.equal(r.reviews[0].bindings[0].status,'consistent');
 assert.equal(r.reviews[0].bindings[0].independentEvidence,false);
 assert.equal(r.reviews[0].bindings[0].actualEffect,null);
 assert.deepEqual(r.reviews[0].unbound.map(x=>x.predicate),['seasonMatch']);
});
test('mismatch blocks',()=>assert.equal(review(fixture('supported',true)).reason,'source-observation-mismatch'));
test('partial cannot prove absence',()=>assert.equal(review(fixture('opposed',true,'partial')).reason,'observation-contract'));
test('missing source clause is not fabricated',()=>{const f=fixture();f.contract.reviews[0].clauses=[];assert.deepEqual(review(f).reviews[0].bindings,[]);});
test('duplicate fact blocked',()=>{const f=fixture();f.natalEvidence.reviews[0].facts.push(f.natalEvidence.reviews[0].facts[0]);assert.equal(review(f).status,'invalid-evidence');});
test('foreign observation blocked',()=>{const f=fixture();f.natalEvidence.reviews[0].facts[0].candidateId='other';assert.equal(review(f).status,'invalid-evidence');});
test('effect promotion blocked',()=>{const f=fixture();f.natalEvidence.reviews[0].facts[0].effective=true;assert.equal(review(f).status,'invalid-evidence');});
test('scope mismatch blocked',()=>{const f=fixture();f.natalEvidence.status='partial';assert.equal(review(f).status,'invalid-evidence');});
test('candidate inventory mismatch blocked',()=>{const f=fixture();f.natalEvidence.reviews=[];assert.equal(review(f).status,'invalid-evidence');});
