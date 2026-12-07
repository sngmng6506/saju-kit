import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,createExplanationContract,validateExplanationResponse,EXPLANATION_CONTRACT_VERSION} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION,topics:['wealth','shinsal']};
const make=(i=input)=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation(i)});
const claim=(c,kind,text='test claim')=>({kind,text,evidenceIds:[c.references.find(r=>r.kind===kind).id]});
const response=(c,kind)=>({claims:[claim(c,kind),claim(c,'limitation')],limitationsAcknowledged:true});
test('references resolve to supplied packet and do not alter input',()=>{
 const p=analyzeFocusedExplanation(input),c=createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:p});
 assert.deepEqual(c.packet,p);assert.equal(new Set(c.references.map(r=>r.id)).size,c.references.length);
 for(const r of c.references){const value=r.path.reduce((x,k)=>x[k],c.packet);assert.notEqual(value,undefined);assert.notEqual(value,null);}
 c.packet.core.judgment={};assert.notDeepEqual(c.packet.core.judgment,p.core.judgment);
});
test('shape and reference category checks, not semantic validation',()=>{
 const c=make(),a=response(c,'judgment');assert.equal(validateExplanationResponse(c,a).valid,true);
 a.claims[0].text='An unsupported claim can still pass structural checks';const v=validateExplanationResponse(c,a);assert.equal(v.valid,true);assert.equal(v.semanticValidation,false);assert.equal(v.requiresSemanticReview,true);
 a.claims[0].evidenceIds=['unknown'];assert.equal(validateExplanationResponse(c,a).valid,false);
 a.claims[0].evidenceIds=[c.references.find(r=>r.kind==='symbolic').id];assert.equal(validateExplanationResponse(c,a).valid,false);
});
test('restricted packets have no judgment or symbolic reference categories',()=>{
 const c=make({...input,birth:{y:2000,m:2,d:9}});assert.equal(c.status,'restricted');assert.ok(c.references.every(r=>['structural','limitation'].includes(r.kind)));
 assert.equal(validateExplanationResponse(c,response(c,'structural')).valid,true);
 const a=response(c,'structural');a.claims[0].kind='judgment';assert.equal(validateExplanationResponse(c,a).valid,false);
});
test('malformed output, missing limitation, extra fields and invalid language',()=>{
 const c=make();for(const a of [null,{}, {claims:[],limitationsAcknowledged:true},{claims:[claim(c,'judgment')],limitationsAcknowledged:true},{...response(c,'judgment'),extra:'unreviewed'}])assert.equal(validateExplanationResponse(c,a).valid,false);
 assert.throws(()=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:c.packet,language:'xx'}));
});
