import test from 'node:test';
import assert from 'node:assert/strict';
import {transformationObservation} from './request-observation.mjs';
import {reviewSharedThreatContext} from './shared-threat-context.mjs';
import {analyzeElementStructure} from '../../src/core/element-structure.js';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

const chart=(missing=false)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,missing&&i===3?null:{stem:['병','기','갑','병'][i],branch:['진','축','오','인'][i],text:['병진','기축','갑오','병인'][i]}]))});
const methods=['structure','formation','stemForce','relativeForce'];
function assertFrozen(x,seen=new WeakSet()){
 if(x===null||typeof x!=='object'||seen.has(x))return;
 seen.add(x);assert.ok(Object.isFrozen(x));
 for(const v of Object.values(x))assertFrozen(v,seen);
}
for(const missing of [false,true]){
 test('shared observations equal direct core observations; missing hour='+missing,()=>{
  const saju=chart(missing),request=transformationObservation(saju);
  const force=analyzeStemForceEvidence({saju});
  const direct=[analyzeElementStructure({saju}),analyzeFormationEvidence({saju}),force,observeRelativeForce(force)];
  for(const [i,k] of methods.entries()){
   assert.deepEqual(request[k](),direct[i]);
   assert.equal(request[k](),request[k]());
   assertFrozen(request[k]());
  }
  assert.equal(transformationObservation(saju,request),request);
  assert.equal(Object.isFrozen(saju.pillars),false);
 });
 test('shared pipeline preserves input and request ownership; missing hour='+missing,()=>{
  const saju=chart(missing),request=transformationObservation(saju),before=structuredClone(saju);
  const r=reviewSharedThreatContext({saju,request});
  assert.equal(r.status,missing?'partial':'diagnostic',r.reason);
  assert.deepEqual(saju,before);
  assert.equal(r.legacy.base.force,request.stemForce());
  assert.equal(r.decisionAuthority,false);
 });
}
test('reject unrelated and forged request objects',()=>{
 const saju=chart(),request=transformationObservation(saju);
 assert.throws(()=>transformationObservation(chart(),request),/foreign observation request/);
 assert.throws(()=>transformationObservation(saju,{...request}),/foreign observation request/);
});
test('changed input rejected, lazy snapshot remains original',()=>{
 const saju=chart(),request=transformationObservation(saju),before=structuredClone(saju);
 saju.pillars.year={stem:'갑',branch:'자',text:'갑자'};
 assert.throws(()=>transformationObservation(saju,request),/changed natal input/);
 assert.deepEqual(request.structure(),analyzeElementStructure({saju:before}));
 assert.deepEqual(request.formation(),analyzeFormationEvidence({saju:before}));
});
test('nested observation cannot be modified',()=>{
 const request=transformationObservation(chart());
 assert.throws(()=>request.structure().profiles.push({}),TypeError);
 assert.throws(()=>{request.stemForce().occurrences[0].element='foreign';},TypeError);
});
