import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,createExplanationContract,EXPLANATION_CONTRACT_VERSION,buildExplanationCoverage,planExplanationRepair} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION,topics:['wealth','useful']};
const make=(i=input)=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation(i)});
const answer=(c,ids)=>({claims:ids.map(id=>({kind:c.references.find(r=>r.id===id).kind,text:'illustrative citation',evidenceIds:[id]})),limitationsAcknowledged:true});
const required=c=>buildExplanationCoverage(c).groups.filter(g=>g.level==='required').map(g=>g.evidenceIds[0]);
test('valid incomplete response yields same-contract missing groups without copying text',()=>{
 const c=make(),ids=required(c),a=answer(c,ids.slice(0,2));a.claims[0].text='UNTRUSTED_SENTINEL';
 const before=structuredClone(c),p=planExplanationRepair(c,a);
 assert.equal(p.status,'repair-requested');assert.equal(p.request.mode,'complete-missing-groups');assert.equal(p.request.nextAttempt,1);
 assert.ok(p.request.missingGroups.some(g=>g.id==='native-judgment'));
 assert.ok(!JSON.stringify(p).includes('UNTRUSTED_SENTINEL'));assert.deepEqual(c,before);
 for(const g of p.request.missingGroups)for(const id of g.evidenceIds)assert.ok(c.references.some(r=>r.id===id));
});
test('malformed response requests replacement rather than accepting claims',()=>{
 const c=make(),p=planExplanationRepair(c,{claims:[{text:'UNTRUSTED_SENTINEL'}]});
 assert.equal(p.status,'repair-requested');assert.equal(p.request.mode,'regenerate');assert.ok(p.request.structuralIssues.length);assert.ok(!JSON.stringify(p).includes('UNTRUSTED_SENTINEL'));
});
test('one retry budget and semantic review remains mandatory',()=>{
 const c=make(),ids=required(c);
 assert.equal(planExplanationRepair(c,answer(c,ids.slice(0,2)),{attempt:1}).status,'incomplete');
 assert.equal(planExplanationRepair(c,null,{attempt:1}).request,null);
 for(const attempt of [0,1]){const p=planExplanationRepair(c,answer(c,ids),{attempt});assert.equal(p.status,'ready-for-semantic-review');assert.equal(p.request,null);assert.equal(p.semanticValidation,false);assert.equal(p.requiresSemanticReview,true);}
 for(const attempt of [-1,2,.5,'1'])assert.throws(()=>planExplanationRepair(c,null,{attempt}));
});
test('restricted repair cannot introduce judgment groups',()=>{
 const c=make({...input,birth:{y:2000,m:2,d:9}}),p=planExplanationRepair(c,answer(c,required(c).slice(0,1)));
 assert.equal(p.status,'repair-requested');assert.deepEqual(p.request.missingGroups.map(g=>g.id),['limitations','available-pillars']);
});
