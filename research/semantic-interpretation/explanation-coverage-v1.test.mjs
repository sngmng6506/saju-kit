import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,createExplanationContract,EXPLANATION_CONTRACT_VERSION,buildExplanationCoverage,reviewExplanationCoverage} from 'saju-kit/service';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION,topics:['wealth','useful']};
const make=(i=input)=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation(i)});
const answer=(c,ids)=>({claims:ids.map(id=>({kind:c.references.find(r=>r.id===id).kind,text:'illustrative citation',evidenceIds:[id]})),limitationsAcknowledged:true});
test('required topic groups and detached deterministic checklist',()=>{
 const c=make(),before=structuredClone(c),p=buildExplanationCoverage(c);
 assert.ok(p.groups.some(g=>g.id==='domain:wealth'&&g.level==='required'));
 assert.ok(p.groups.some(g=>g.id==='native-judgment'&&g.level==='required'));
 assert.ok(p.groups.some(g=>g.id==='method-review'&&g.level==='required'));
 for(const g of p.groups)for(const id of g.evidenceIds)assert.ok(c.references.some(r=>r.id===id));
 p.groups[0].evidenceIds.length=0;assert.deepEqual(c,before);assert.ok(buildExplanationCoverage(c).groups[0].evidenceIds.length);
});
test('valid but incomplete answer reports missing groups; references are not meaning',()=>{
 const c=make(),p=buildExplanationCoverage(c),ids=p.groups.filter(g=>g.level==='required').map(g=>g.evidenceIds[0]);
 const incomplete=reviewExplanationCoverage(c,answer(c,ids.slice(0,2)));
 assert.equal(incomplete.structural.valid,true);assert.equal(incomplete.requiredGroupsReferenced,false);assert.ok(incomplete.missingRequired.includes('native-judgment'));
 const full=reviewExplanationCoverage(c,answer(c,[...new Set(ids)]));
 assert.equal(full.requiredGroupsReferenced,true);assert.equal(full.semanticValidation,false);assert.equal(full.requiresSemanticReview,true);
});
test('restricted chart only requires available pillars and limitations',()=>{
 const c=make({...input,birth:{y:2000,m:2,d:9}}),p=buildExplanationCoverage(c);
 assert.deepEqual(p.groups.map(g=>g.id),['scope','limitations','available-pillars']);
 assert.equal(reviewExplanationCoverage(c,answer(c,p.groups.map(g=>g.evidenceIds[0]))).requiredGroupsReferenced,true);
});
test('invalid answer gets no credit; wrong-kind citation does not cover group',()=>{
 const c=make(),p=buildExplanationCoverage(c),ids=p.groups.filter(g=>g.level==='required').map(g=>g.evidenceIds[0]);
 const a=answer(c,ids);a.claims[0].evidenceIds.push('unknown');
 assert.equal(reviewExplanationCoverage(c,a).requiredGroupsReferenced,false);
 const b=answer(c,ids.slice(0,2));b.claims[0].evidenceIds.push(p.groups.find(g=>g.id==='native-judgment').evidenceIds[0]);
 const v=reviewExplanationCoverage(c,b);assert.equal(v.structural.valid,true);assert.ok(v.missingRequired.includes('native-judgment'));
});
