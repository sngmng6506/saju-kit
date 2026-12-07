import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretation,INTERPRETATION_VERSION} from './interpretation-v1.mjs';
import {compactInterpretation} from './interpretation-packet-v1.mjs';
import {summarizeInterpretation} from './interpretation-summary-v1.mjs';
const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:INTERPRETATION_VERSION};
const target={y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
test('facade scopes and output levels preserve the same judgment',()=>{
 const metrics=[];
 for(const req of [input,{...input,target,gender:'남'}]){
  const before=JSON.stringify(req);
  const full=analyzeInterpretation({...req,detail:'full'});
  const compact=analyzeInterpretation({...req,detail:'compact'});
  const summary=analyzeInterpretation(req);
  assert.equal(summary.detail,'summary');
  assert.equal(summary.scope,req.target?'temporal':'natal');
  assert.equal(summary.status,full.status);
  assert.deepEqual(compact.result,compactInterpretation(full.result));
  assert.deepEqual(summary.result,summarizeInterpretation(compact.result));
  assert.deepEqual(summary.result.judgment.pattern,compact.result.judgment.pattern);
  assert.deepEqual(summary.result.judgment.useful,compact.result.judgment.useful);
  assert.equal(summary.result.empiricallyValidated,false);
  assert.equal(JSON.stringify(req),before);
  metrics.push({scope:summary.scope,full:Buffer.byteLength(JSON.stringify(full)),compact:Buffer.byteLength(JSON.stringify(compact)),summary:Buffer.byteLength(JSON.stringify(summary))});
 }
 console.log('SUMMARY_METRICS '+JSON.stringify(metrics));
});
test('invalid facade options are rejected and uncertain birth is preserved',()=>{
 for(const patch of [{policy:'wrong'},{detail:'wrong'},{birthBasis:'unknown'},{target:null},{gender:'wrong'}])assert.throws(()=>analyzeInterpretation({...input,...patch}));
 for(const req of [{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){
  const r=analyzeInterpretation(req);
  assert.ok(['partial','unavailable'].includes(r.status));
  assert.deepEqual(r.result.domains,{});
 }
});
