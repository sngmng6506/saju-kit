import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout,validateTextualHoldout,replayTextualHoldout} from './classical-holdout-replay.mjs';
import {evaluateOperationalCorpus} from './operational-policy.mjs';
import {predictOperationalTransformationV2 as v2} from './operational-policy-v2.mjs';

const snapshot=JSON.parse(readFileSync(new URL('./frozen-policy-replay-snapshot.json',import.meta.url),'utf8'));
const dev=loadClassicalDevelopment(),holdout=loadTextualHoldout();
const pick=x=>({formation:x.formation,quality:x.quality,rows:x.rows.map(({id,eligible,reference,prediction,sourceIds})=>({id,eligible,reference,prediction,sourceIds}))});
test('v1 development replay exactly matches the archived predictions, references, provenance and metrics',()=>{
 assert.deepEqual(pick(evaluateOperationalCorpus(dev,chartFromReference)),snapshot.v1Development);
});
test('v1 textual holdout replay exactly matches archived predictions, references, provenance and metrics',()=>{
 assert.deepEqual(pick(replayTextualHoldout(holdout)),snapshot.v1Holdout);
});
test('v2 exposed replay matches archived predictions, active source IDs, conflict flags and metrics',()=>{
 const rows=[];
 const eligibleHoldout=validateTextualHoldout(holdout).eligible;
 for(const c of [...dev.cases,...eligibleHoldout]){
  const r=v2({saju:chartFromReference(c.pillars)});
  assert.equal(r.status,'diagnostic');assert.equal(r.decisionAuthority,false);assert.equal(r.actualTransformation,null);
  const eligible=c.sourceReading.certainty==='explicit'&&c.sourceReading.scope==='candidate'&&c.candidateIds.length===1;
  const p=eligible?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  if(eligible){assert.ok(p);assert.equal(p.target,c.target);}
  rows.push({id:c.id,eligible,reference:c.sourceReading.formation,qualityReference:c.sourceReading.quality,prediction:p?.prediction??null,conflict:p?.formationConflict??null,active:p?.readings.filter(x=>x.formation!==null).map(x=>x.sourceId)??[]});
 }
 const summary=xs=>{
  const es=xs.filter(x=>x.eligible&&x.reference!==null),ps=es.filter(x=>x.prediction?.formation!=null);
  const agreed=ps.filter(x=>x.reference===x.prediction.formation).length;
  return {eligible:es.length,predicted:ps.length,agreed,abstained:es.length-ps.length,disagreed:ps.length-agreed};
 };
 assert.deepEqual({development:summary(rows.slice(0,dev.cases.length)),retiredEvaluation:summary(rows.slice(dev.cases.length)),rows},snapshot.v2Exposed);
});
