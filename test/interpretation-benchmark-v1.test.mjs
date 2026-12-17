import test from 'node:test';
import assert from 'node:assert/strict';
import {prepare,cases,reviewRows,score,ARMS} from '../scripts/lib/interpretation-benchmark-v1.mjs';
const data=prepare({caseRows:[cases()[0],cases()[11]],seed:'test'});
const {manifest,jobs,references,sources}=data;
const syntheticOutputs=manifest.runs.map(r=>({runId:r.runId,status:'ok',model:'fixture-only',settingsId:'fixed',text:'근거 예문. 다른 예문. 근거 예문.'}));
const rows=reviewRows(manifest,references,syntheticOutputs);
const annotate=(r)=>({reviewId:r.reviewId,reviewer:'fixture-reviewer',facts:r.facts.map(x=>({factId:x.id,state:'supported',quote:'근거 예문.'})),unsupported:[],duplicates:[]});
test('same source and prompt; three arms; separate blinded review source',()=>{
 assert.equal(jobs.length,6);assert.equal(new Set(jobs.map(x=>x.prompt)).size,1);assert.equal(Object.keys(sources).length,2);
 for(const id of manifest.caseIds){
  const runs=manifest.runs.filter(x=>x.caseId===id),payload=a=>jobs.find(j=>j.runId===runs.find(r=>r.arm===a).runId).payload;
  assert.deepEqual(payload('brief'),payload('plan').brief);
  assert.equal(payload('full').modules.interpretationBrief,undefined);assert.equal(payload('full').modules.interpretationPlan,undefined);
  assert.ok(runs.find(r=>r.arm==='full').inputBytes>runs.find(r=>r.arm==='brief').inputBytes);
 }
 for(const r of rows){assert.equal(r.arm,undefined);assert.equal(r.runId,undefined);assert.ok(sources[r.sourceId]);assert.ok(r.facts.length);}
});
test('no generation or no review never becomes a quality pass',()=>{
 const a=score(manifest,references,[],[]);assert.equal(a.matchedCaseIds.length,0);
 assert.ok(ARMS.every(x=>a.byArm[x].pairedMetrics.supportedRate===null&&a.byArm[x].missing===2));
 const b=score(manifest,references,syntheticOutputs,[]);assert.equal(b.matchedCaseIds.length,0);assert.equal(b.byArm.plan.awaitingReview,2);
});
test('matched scoring, omissions and contradictions stay distinct; failures and different settings excluded',()=>{
 const ann=rows.map(annotate);const a=score(manifest,references,syntheticOutputs,ann);
 assert.equal(a.matchedCaseIds.length,2);assert.equal(a.byArm.plan.pairedMetrics.supportedRate,1);assert.equal(a.semanticReviewAutomated,false);
 ann[0].facts[0]={...ann[0].facts[0],state:'omitted',quote:null};
 ann[0].facts[1]={...ann[0].facts[1],state:'contradicted',quote:'다른 예문.'};
 const b=score(manifest,references,syntheticOutputs,ann);assert.ok(Object.values(b.byArm).some(x=>x.pairedMetrics.supportedRate<1&&x.pairedMetrics.contradictedRate>0));
 const mixed=structuredClone(syntheticOutputs);mixed[0].settingsId='different';
 assert.equal(score(manifest,references,mixed,ann).matchedCaseIds.length,1);
 const fail=structuredClone(syntheticOutputs);fail[0].status='failed';fail[0].reason='context-limit';delete fail[0].text;
 const kept=reviewRows(manifest,references,fail).map(annotate);
 const c=score(manifest,references,fail,kept);assert.equal(c.matchedCaseIds.length,1);assert.equal(c.byArm[manifest.runs[0].arm].failed,1);
});
test('invalid or incomplete excerpts and annotation IDs rejected',()=>{
 const ann=rows.map(annotate);
 const missing=structuredClone(ann);missing[0].facts.pop();assert.throws(()=>score(manifest,references,syntheticOutputs,missing),/incomplete/);
 const invented=structuredClone(ann);invented[0].facts[0].quote='invented';assert.throws(()=>score(manifest,references,syntheticOutputs,invented),/invalid fact/);
 const duplicate=structuredClone(ann);duplicate[0].duplicates=[{quote:'근거 예문.',otherQuote:'근거 예문.',reason:'same sentence appears twice'}];assert.doesNotThrow(()=>score(manifest,references,syntheticOutputs,duplicate));
 duplicate[0].duplicates[0].quote='다른 예문.';duplicate[0].duplicates[0].otherQuote='다른 예문.';assert.throws(()=>score(manifest,references,syntheticOutputs,duplicate),/duplicate must/);
 assert.throws(()=>score(manifest,references,[...syntheticOutputs,syntheticOutputs[0]],[]),/duplicate output/);
});
